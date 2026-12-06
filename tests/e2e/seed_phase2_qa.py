#!/usr/bin/env python3
"""Seed Mongo/API state for Playwright Phase 2 (idempotent by company name)."""
from __future__ import annotations

import json
import os
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

from bson import ObjectId

REPO = Path(__file__).resolve().parents[2]
BACKEND = REPO / "backend"
API = os.getenv("PLAYWRIGHT_API_URL", "http://localhost:8000").rstrip("/")

sys.path.insert(0, str(BACKEND))
from shared.core.database import drives, users  # noqa: E402
from modules.cdc.routes.notifications import transform_to_drive_format  # noqa: E402

COMPANY_PENDING = "QA P2 Pending Corp"
COMPANY_INTERNAL = "QA P2 Internal Corp"
COMPANY_EXTERNAL = "QA P2 External Corp"
COMPANY_FINAL = "QA P2 Final Results Corp"


def mint(role: str, email: str) -> str:
    script = Path(__file__).resolve().parent / "mint_qa_session.py"
    out = subprocess.check_output(
        [sys.executable, str(script), role, email],
        env={**os.environ, "PYTHONPATH": str(BACKEND)},
        stderr=subprocess.STDOUT,
        text=True,
    )
    line = [ln for ln in out.strip().split("\n") if ln.startswith("{")][-1]
    return json.loads(line)["access_token"]


def request_json(method: str, path: str, token: str, body=None, params=None):
    url = f"{API}{path}"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    data = None
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/json"}
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            payload = {"detail": raw}
        return e.code, payload


def drive_payload(company: str, role: str, apply_type: str = "INTERNAL", **extra):
    deadline = (datetime.utcnow() + timedelta(days=45)).strftime("%Y-%m-%d")
    base = {
        "company": company,
        "jobRole": role,
        "jobDescription": "QA Phase 2 placement drive for automated E2E testing at VVIT HireHub.",
        "jobType": "Full-time",
        "applicationDeadline": deadline,
        "location": ["Vijayawada"],
        "eligibilityCriteria": {
            "branches": ["CSE", "Computer Science", "All"],
            "minCGPA": 0,
            "maxBacklogs": 20,
            "genderEligibility": "All",
        },
        "requiredDocuments": [],
        "selectionProcess": "Aptitude → Technical → HR",
        "applyType": apply_type,
        "status": "Active",
    }
    base.update(extra)
    if apply_type == "EXTERNAL":
        base.setdefault("externalApplyUrl", "https://careers.example.com/qa-p2-apply")
        base.setdefault("externalInstructions", "Apply on the company site, then confirm in HireHub with email screenshot.")
        base.setdefault("requiresProof", True)
    return base


def _pending_approval_meta(payload: dict, status: str) -> dict:
    return {
        "pendingAction": "create",
        "pointOfContact": {},
        "approvalRequest": {
            "requestType": "create",
            "submittedBy": "cdc@vvit.net",
            "submittedAt": datetime.utcnow(),
            "beforeSnapshot": None,
            "afterSnapshot": {**payload, "status": status},
            "changedFields": [],
            "changedFieldCount": 0,
        },
    }


def mongo_upsert_drive(payload: dict, status: str) -> str:
    company = payload["company"]
    existing = drives.find_one({"company": company})
    if existing:
        if status.lower() == "active" and str(existing.get("status", "")).lower() != "active":
            drives.update_one(
                {"_id": existing["_id"]},
                {
                    "$set": {
                        "status": "Active",
                        "isExpired": False,
                        "pendingAction": None,
                        "approvalRequest": None,
                        "approvedBy": "director@vvit.net",
                        "approvedAt": datetime.utcnow(),
                    }
                },
            )
        return str(existing["_id"])
    body = {**payload, "status": status}
    doc = transform_to_drive_format(body, "cdc@vvit.net")
    doc["status"] = status
    doc["isExpired"] = False
    if status.lower() == "pending approval":
        doc.update(_pending_approval_meta(payload, status))
    elif status.lower() == "active":
        doc["approvedBy"] = "director@vvit.net"
        doc["approvedAt"] = datetime.utcnow()
        doc["pendingAction"] = None
        doc["approvalRequest"] = None
    result = drives.insert_one(doc)
    return str(result.inserted_id)


def approve_drive(director_token: str, drive_id: str) -> None:
    status, body = request_json(
        "POST",
        f"/api/cdc/notifications/{drive_id}/approval",
        director_token,
        {"action": "approve"},
    )
    if status == 200:
        return
    found = drives.find_one({"_id": ObjectId(drive_id)})
    if found and str(found.get("status", "")).lower() == "active":
        return
    if status != 200:
        raise RuntimeError(f"approve failed {status}: {body}")


def student_apply(student_token: str, drive_id: str) -> None:
    status, body = request_json(
        "POST",
        f"/api/student/drives/{drive_id}/apply",
        student_token,
        {},
    )
    if status == 400 and "Already applied" in json.dumps(body):
        return
    if status not in (200, 201):
        raise RuntimeError(f"student apply failed {status}: {body}")


def external_redirect(student_token: str, drive_id: str) -> None:
    status, body = request_json(
        "POST",
        f"/api/student/drives/{drive_id}/external/redirect",
        student_token,
        {},
    )
    if status not in (200, 201):
        raise RuntimeError(f"external redirect failed {status}: {body}")


def get_applicants(cdc_token: str, drive_id: str) -> list:
    status, body = request_json("GET", f"/api/cdc/notifications/{drive_id}/applicants", cdc_token)
    if status != 200:
        raise RuntimeError(f"applicants list failed {status}: {body}")
    payload = body.get("data") or body
    if isinstance(payload, dict):
        return payload.get("applicants") or []
    return payload if isinstance(payload, list) else []


def set_applicant_selected(cdc_token: str, drive_id: str, applicant_id: str) -> None:
    status, body = request_json(
        "PATCH",
        f"/api/cdc/notifications/{drive_id}/applicants/{applicant_id}",
        cdc_token,
        {"status": "selected", "currentRound": "Final", "remarks": "QA P2 seed"},
    )
    if status != 200:
        raise RuntimeError(f"applicant update failed {status}: {body}")


def list_notifications(token: str, status_filter: str | None = None) -> list:
    params = {"limit": 500}
    if status_filter:
        params["status"] = status_filter
    status, body = request_json("GET", "/api/cdc/notifications", token, params=params)
    if status != 200:
        return []
    data = body.get("data") or body
    if isinstance(data, dict):
        return data.get("notifications") or []
    return []


def find_drive_by_company(token: str, company: str, status_contains: str | None = None) -> str | None:
    for n in list_notifications(token):
        if (n.get("company") or "").strip() != company:
            continue
        if status_contains:
            st = str(n.get("status") or "").lower()
            if status_contains.lower() not in st:
                continue
        return str(n.get("id") or n.get("_id"))
    return None


def ensure_active_internal(_cdc_token: str, _director_token: str) -> str:
    return mongo_upsert_drive(drive_payload(COMPANY_INTERNAL, "Software Engineer"), "Active")


def ensure_pending(_cdc_token: str) -> str:
    payload = drive_payload(COMPANY_PENDING, "Business Analyst")
    meta = _pending_approval_meta(payload, "Pending Approval")
    existing = drives.find_one({"company": COMPANY_PENDING})
    if existing:
        drives.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    **meta,
                    "status": "Pending Approval",
                    "isExpired": False,
                    "approvedBy": None,
                    "approvedAt": None,
                    "rejectionReason": None,
                    "rejectedBy": None,
                    "rejectedAt": None,
                }
            },
        )
        return str(existing["_id"])
    return mongo_upsert_drive(payload, "Pending Approval")


def ensure_external(_cdc_token: str, _director_token: str) -> str:
    return mongo_upsert_drive(
        drive_payload(COMPANY_EXTERNAL, "Cloud Intern", apply_type="EXTERNAL", requiresProof=True),
        "Active",
    )


def ensure_final_results(_cdc_token: str, _director_token: str, student_token: str) -> str:
    existing = drives.find_one({"company": COMPANY_FINAL})
    if existing:
        drive_id = str(existing["_id"])
    else:
        drive_id = mongo_upsert_drive(drive_payload(COMPANY_FINAL, "Data Engineer"), "Active")
    student_apply(student_token, drive_id)
    applicants = get_applicants(_cdc_token, drive_id)
    if applicants:
        app_id = str(applicants[0].get("id") or applicants[0].get("_id"))
        set_applicant_selected(_cdc_token, drive_id, app_id)
    return drive_id


def main():
    for email, status in (
        ("student@vvit.net", "verified"),
        ("cdc@vvit.net", "active"),
        ("director@vvit.net", "active"),
    ):
        users.update_one(
            {"email": email},
            {"$set": {"onboardingStatus": status, "isOnboardingComplete": True, "isActive": True}},
        )

    try:
        cdc = mint("cdc_member", "cdc@vvit.net")
        director = mint("cdc_director", "director@vvit.net")
        student = mint("student", "student@vvit.net")
    except Exception as e:
        print(json.dumps({"ok": False, "error": f"mint failed: {e}"}))
        sys.exit(1)

    try:
        pending_id = ensure_pending(cdc)
        internal_id = ensure_active_internal(cdc, director)
        external_id = ensure_external(cdc, director)
        final_id = ensure_final_results(cdc, director, student)
        external_redirect(student, external_id)
        tiny_png = (
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
        )
        data_url = f"data:image/png;base64,{tiny_png}"
        request_json(
            "POST",
            f"/api/student/drives/{external_id}/external/confirm",
            student,
            {
                "choice": "applied",
                "proofImage": data_url,
                "proofFileName": "qa-email-proof.png",
                "proofNote": "QA Phase 2 seed",
            },
        )
    except Exception as e:
        print(json.dumps({"ok": False, "error": str(e)}))
        sys.exit(1)

    out = {
        "ok": True,
        "pendingDriveId": pending_id,
        "internalDriveId": internal_id,
        "externalDriveId": external_id,
        "finalResultsDriveId": final_id,
        "companies": {
            "pending": COMPANY_PENDING,
            "internal": COMPANY_INTERNAL,
            "external": COMPANY_EXTERNAL,
            "final": COMPANY_FINAL,
        },
    }
    print(json.dumps(out))


if __name__ == "__main__":
    main()
