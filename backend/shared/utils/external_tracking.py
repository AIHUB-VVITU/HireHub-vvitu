"""
External application tracking helpers (V1).

Signals: LINK_CLICK → SELF_REPORT → PROOF → COMPANY_CSV
Never treat a link click alone as a completed application.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

from bson import ObjectId

from shared.core.database import applications, drives, external_application_tracks, notifications, profiles
from shared.utils.application_status import initial_round_progress_on_apply
from shared.utils.eligibility import check_eligibility, is_drive_open_for_applications

EXTERNAL_STATUSES = (
    "ELIGIBLE_NOT_VISITED",
    "LINK_CLICKED_PENDING",
    "SELF_REPORTED_APPLIED",
    "PROOF_SUBMITTED",
    "COMPANY_CONFIRMED",
    "DISMISSED",
    "UNKNOWN_UNCONFIRMED",
)

STATUS_RANK = {
    "ELIGIBLE_NOT_VISITED": 0,
    "UNKNOWN_UNCONFIRMED": 0,
    "LINK_CLICKED_PENDING": 1,
    "DISMISSED": 1,
    "SELF_REPORTED_APPLIED": 2,
    "PROOF_SUBMITTED": 3,
    "COMPANY_CONFIRMED": 4,
}


def is_external_drive(drive: dict) -> bool:
    apply_type = str(drive.get("applyType") or "INTERNAL").strip().upper()
    return apply_type == "EXTERNAL"


def _now() -> datetime:
    return datetime.utcnow()


def _student_snapshot(email: str) -> Dict[str, Any]:
    profile = profiles.find_one({"email": email}) or {}
    first = (profile.get("firstName") or "").strip()
    last = (profile.get("lastName") or "").strip()
    name = f"{first} {last}".strip() or "Unknown Student"
    return {
        "profile": profile,
        "studentName": name,
        "rollNo": profile.get("rollNo") or profile.get("rollNumber") or profile.get("rollno") or "N/A",
        "branch": profile.get("branch", "N/A"),
        "cgpa": profile.get("cgpa", 0.0),
        "phone": profile.get("phone") or profile.get("phoneNumber") or "N/A",
        "personalEmail": profile.get("personalEmail") or profile.get("alternateEmail") or "",
    }


def get_or_create_track(drive_id: str, email: str, drive: dict) -> dict:
    existing = external_application_tracks.find_one({"driveId": drive_id, "email": email})
    if existing:
        return existing

    snap = _student_snapshot(email)
    doc = {
        "driveId": drive_id,
        "email": email,
        "studentName": snap["studentName"],
        "rollNo": snap["rollNo"],
        "branch": snap["branch"],
        "phone": snap["phone"],
        "personalEmail": snap["personalEmail"],
        "company": drive.get("company"),
        "role": drive.get("role"),
        "currentStatus": "ELIGIBLE_NOT_VISITED",
        "redirectClickedAt": None,
        "selfReportedAt": None,
        "selfReportedChoice": None,
        "applicationRefId": None,
        "proofNote": None,
        "applicationId": None,
        "companyConfirmedAt": None,
        "lastSignalSource": None,
        "signals": [],
        "createdAt": _now(),
        "updatedAt": _now(),
    }
    result = external_application_tracks.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


def append_signal(track_id, source: str, payload: Optional[dict] = None, confidence: float = 0.1):
    external_application_tracks.update_one(
        {"_id": track_id},
        {
            "$push": {
                "signals": {
                    "source": source,
                    "payload": payload or {},
                    "confidence": confidence,
                    "loggedAt": _now(),
                }
            },
            "$set": {"lastSignalSource": source, "updatedAt": _now()},
        },
    )


def elevate_status(current: str, proposed: str) -> str:
    if STATUS_RANK.get(proposed, 0) >= STATUS_RANK.get(current or "", 0):
        return proposed
    return current or proposed


def resolve_drive(drive_id: str) -> dict:
    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        drive = drives.find_one({"driveCode": drive_id})
    if not drive:
        raise ValueError("Drive not found")
    return drive


def log_external_redirect(drive_id: str, email: str) -> dict:
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    drive_db_id = str(drive["_id"])
    open_ok, open_error = is_drive_open_for_applications(drive)
    if not open_ok:
        raise ValueError(open_error)

    snap = _student_snapshot(email)
    if not snap["profile"]:
        raise ValueError("Complete your profile before applying")

    eligibility = check_eligibility(snap["profile"], drive.get("eligibilityCriteria") or {})
    if not eligibility.get("isEligible"):
        reasons = eligibility.get("reasons") or ["Not eligible for this drive"]
        raise ValueError("; ".join(reasons))

    track = get_or_create_track(drive_db_id, email, drive)
    new_status = elevate_status(track.get("currentStatus"), "LINK_CLICKED_PENDING")
    external_application_tracks.update_one(
        {"_id": track["_id"]},
        {
            "$set": {
                "currentStatus": new_status,
                "redirectClickedAt": track.get("redirectClickedAt") or _now(),
                "updatedAt": _now(),
            }
        },
    )
    append_signal(track["_id"], "LINK_CLICK", {"url": drive.get("externalApplyUrl")}, 0.10)
    refreshed = external_application_tracks.find_one({"_id": track["_id"]})
    return serialize_track(refreshed, drive)


def confirm_external_application(
    drive_id: str,
    email: str,
    choice: str,
    application_ref_id: Optional[str] = None,
    proof_note: Optional[str] = None,
    proof_image: Optional[str] = None,
    proof_file_name: Optional[str] = None,
) -> dict:
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    drive_db_id = str(drive["_id"])
    choice_norm = str(choice or "").strip().lower()
    if choice_norm not in {"applied", "not_yet", "wont_apply"}:
        raise ValueError("choice must be applied | not_yet | wont_apply")

    track = get_or_create_track(drive_db_id, email, drive)

    if choice_norm == "not_yet":
        external_application_tracks.update_one(
            {"_id": track["_id"]},
            {
                "$set": {
                    "currentStatus": elevate_status(track.get("currentStatus"), "LINK_CLICKED_PENDING"),
                    "selfReportedChoice": "not_yet",
                    "updatedAt": _now(),
                }
            },
        )
        append_signal(track["_id"], "STUDENT_MODAL", {"choice": "not_yet"}, 0.10)
        return serialize_track(external_application_tracks.find_one({"_id": track["_id"]}), drive)

    if choice_norm == "wont_apply":
        external_application_tracks.update_one(
            {"_id": track["_id"]},
            {
                "$set": {
                    "currentStatus": "DISMISSED",
                    "selfReportedChoice": "wont_apply",
                    "selfReportedAt": _now(),
                    "updatedAt": _now(),
                }
            },
        )
        append_signal(track["_id"], "STUDENT_MODAL", {"choice": "wont_apply"}, 0.20)
        return serialize_track(external_application_tracks.find_one({"_id": track["_id"]}), drive)

    # choice == applied
    requires_proof = bool(drive.get("requiresProof"))
    proof_image_clean = (proof_image or "").strip()
    if requires_proof and not proof_image_clean:
        raise ValueError("Email confirmation screenshot is required for this external drive")

    saved_proof = _save_external_proof_image(drive_db_id, email, proof_image_clean, proof_file_name) if proof_image_clean else None
    has_proof = bool(saved_proof) or bool(application_ref_id) or bool(proof_note)
    proposed = "PROOF_SUBMITTED" if has_proof else "SELF_REPORTED_APPLIED"
    application_id = track.get("applicationId")
    if not application_id:
        application_id = _ensure_external_application(drive, email, proposed)

    set_fields = {
        "currentStatus": elevate_status(track.get("currentStatus"), proposed),
        "selfReportedChoice": "applied",
        "selfReportedAt": _now(),
        "applicationId": application_id,
        "updatedAt": _now(),
    }
    if application_ref_id:
        set_fields["applicationRefId"] = application_ref_id.strip()
    if proof_note:
        set_fields["proofNote"] = proof_note.strip()
    if saved_proof:
        set_fields["proofImagePath"] = saved_proof["path"]
        set_fields["proofImageContentType"] = saved_proof["contentType"]
        set_fields["proofFileName"] = saved_proof["fileName"]
        set_fields["proofImageUrl"] = f"/api/cdc/notifications/{drive_db_id}/external-proof/{str(track['_id'])}"

    external_application_tracks.update_one({"_id": track["_id"]}, {"$set": set_fields})
    append_signal(
        track["_id"],
        "PROOF_UPLOAD" if proposed == "PROOF_SUBMITTED" else "STUDENT_MODAL",
        {
            "choice": "applied",
            "applicationRefId": application_ref_id,
            "hasProofImage": bool(saved_proof),
        },
        0.75 if proposed == "PROOF_SUBMITTED" else 0.40,
    )

    try:
        notifications.insert_one(
            {
                "email": email,
                "title": f"External application recorded — {drive.get('company')}",
                "message": (
                    f"You confirmed applying to {drive.get('company')} — {drive.get('role')} "
                    "on the company website. Status: self-reported (awaiting company confirmation)."
                ),
                "type": "success",
                "category": "application",
                "isRead": False,
                "createdAt": _now(),
                "relatedId": drive_db_id,
                "actionUrl": f"/student/applications?openDrive={drive_db_id}",
            }
        )
    except Exception:
        pass

    # Mirror proof fields onto application for CDS list convenience
    if application_id and saved_proof:
        try:
            applications.update_one(
                {"_id": ObjectId(application_id)},
                {
                    "$set": {
                        "externalTrackStatus": proposed,
                        "proofNote": (proof_note or "").strip() or None,
                        "applicationRefId": (application_ref_id or "").strip() or None,
                        "proofImageUrl": set_fields.get("proofImageUrl"),
                        "hasProofImage": True,
                        "updatedAt": _now(),
                    }
                },
            )
        except Exception:
            pass
    elif application_id:
        try:
            applications.update_one(
                {"_id": ObjectId(application_id)},
                {"$set": {"externalTrackStatus": proposed, "updatedAt": _now()}},
            )
        except Exception:
            pass

    return serialize_track(external_application_tracks.find_one({"_id": track["_id"]}), drive)


def _save_external_proof_image(
    drive_id: str,
    email: str,
    proof_image: str,
    proof_file_name: Optional[str] = None,
) -> Optional[dict]:
    """Persist a data-URL image from student email-confirmation screenshot."""
    import base64
    import os
    import re

    raw = (proof_image or "").strip()
    if not raw:
        return None

    match = re.match(r"^data:(image/(?:png|jpeg|jpg|webp|gif));base64,(.+)$", raw, re.IGNORECASE | re.DOTALL)
    if not match:
        raise ValueError("proofImage must be an image data URL (PNG/JPG/WEBP/GIF)")

    content_type = match.group(1).lower().replace("image/jpg", "image/jpeg")
    try:
        binary = base64.b64decode(match.group(2), validate=False)
    except Exception as exc:
        raise ValueError("Invalid proof image encoding") from exc

    if not binary:
        raise ValueError("Empty proof image")
    if len(binary) > 4 * 1024 * 1024:
        raise ValueError("Proof image must be under 4 MB")

    ext = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/webp": "webp",
        "image/gif": "gif",
    }.get(content_type, "png")

    upload_dir = os.path.join("uploads", "external_proofs", str(drive_id))
    os.makedirs(upload_dir, exist_ok=True)
    safe_email = re.sub(r"[^a-zA-Z0-9._-]+", "_", email)[:80]
    stored_name = f"{safe_email}_{int(_now().timestamp())}.{ext}"
    path = os.path.join(upload_dir, stored_name)
    with open(path, "wb") as handle:
        handle.write(binary)

    return {
        "path": path,
        "contentType": content_type,
        "fileName": (proof_file_name or f"external-proof.{ext}")[:180],
    }


def _ensure_external_application(drive: dict, email: str, external_status: str) -> str:
    drive_db_id = str(drive["_id"])
    existing = applications.find_one({"email": email, "driveId": drive_db_id})
    if existing:
        applications.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "applyMode": "external",
                    "externalTrackStatus": external_status,
                    "updatedAt": _now(),
                }
            },
        )
        return str(existing["_id"])

    snap = _student_snapshot(email)
    profile = snap["profile"]
    app_doc = {
        "email": email,
        "studentName": snap["studentName"],
        "rollNo": snap["rollNo"],
        "branch": snap["branch"],
        "cgpa": snap["cgpa"],
        "phone": snap["phone"],
        "driveId": drive_db_id,
        "driveCode": drive.get("driveCode"),
        "status": "applied",
        "currentRound": "Applied",
        "appliedAt": _now().isoformat(),
        "appliedDate": _now(),
        "applyMode": "external",
        "externalTrackStatus": external_status,
        "applicationSource": "external_confirm",
        "agreedToTerms": True,
        "documents": [],
        "roundProgress": initial_round_progress_on_apply(
            drive.get("selectionProcess"),
            updated_by=email,
        ),
        "studentEmail": email,
        "profileId": str(profile.get("_id")) if profile.get("_id") else None,
        "createdAt": _now(),
        "updatedAt": _now(),
    }
    result = applications.insert_one(app_doc)
    drives.update_one({"_id": drive["_id"]}, {"$inc": {"applicantCount": 1}})
    return str(result.inserted_id)


def serialize_track(track: dict, drive: Optional[dict] = None) -> dict:
    if not track:
        return {}
    return {
        "id": str(track.get("_id")),
        "driveId": track.get("driveId"),
        "email": track.get("email"),
        "studentName": track.get("studentName"),
        "rollNo": track.get("rollNo"),
        "currentStatus": track.get("currentStatus") or "UNKNOWN_UNCONFIRMED",
        "redirectClickedAt": track.get("redirectClickedAt"),
        "selfReportedAt": track.get("selfReportedAt"),
        "selfReportedChoice": track.get("selfReportedChoice"),
        "applicationRefId": track.get("applicationRefId"),
        "proofNote": track.get("proofNote"),
        "proofImageUrl": track.get("proofImageUrl"),
        "hasProofImage": bool(track.get("proofImagePath") or track.get("proofImageUrl")),
        "proofFileName": track.get("proofFileName"),
        "applicationId": track.get("applicationId"),
        "companyConfirmedAt": track.get("companyConfirmedAt"),
        "lastSignalSource": track.get("lastSignalSource"),
        "externalApplyUrl": (drive or {}).get("externalApplyUrl"),
        "externalInstructions": (drive or {}).get("externalInstructions"),
        "requiresProof": bool((drive or {}).get("requiresProof")),
        "company": (drive or {}).get("company") or track.get("company"),
        "role": (drive or {}).get("role") or track.get("role"),
        "applyType": "EXTERNAL",
    }


def get_student_track(drive_id: str, email: str) -> Optional[dict]:
    drive = resolve_drive(drive_id)
    track = external_application_tracks.find_one({"driveId": str(drive["_id"]), "email": email})
    if not track:
        return None
    return serialize_track(track, drive)


def compute_external_funnel(drive_id: str) -> dict:
    drive = resolve_drive(drive_id)
    drive_db_id = str(drive["_id"])
    criteria = drive.get("eligibilityCriteria") or {}

    eligible = 0
    for profile in profiles.find(
        {
            "$or": [
                {"rollNo": {"$exists": True, "$ne": ""}},
                {"rollNumber": {"$exists": True, "$ne": ""}},
                {"rollno": {"$exists": True, "$ne": ""}},
            ]
        }
    ):
        if check_eligibility(profile, criteria).get("isEligible"):
            eligible += 1

    tracks = list(external_application_tracks.find({"driveId": drive_db_id}))
    clicked = sum(1 for t in tracks if t.get("redirectClickedAt") or STATUS_RANK.get(t.get("currentStatus"), 0) >= 1)
    self_reported = sum(
        1
        for t in tracks
        if t.get("currentStatus") in ("SELF_REPORTED_APPLIED", "PROOF_SUBMITTED", "COMPANY_CONFIRMED")
    )
    proof = sum(1 for t in tracks if t.get("currentStatus") in ("PROOF_SUBMITTED", "COMPANY_CONFIRMED"))
    company_confirmed = sum(1 for t in tracks if t.get("currentStatus") == "COMPANY_CONFIRMED")
    dismissed = sum(1 for t in tracks if t.get("currentStatus") == "DISMISSED")
    gap = max(self_reported - company_confirmed, 0)

    apps = list(applications.find({"driveId": drive_db_id, "applyMode": "external"}))
    in_rounds = sum(
        1
        for a in apps
        if str(a.get("status") or "").lower() in ("shortlisted", "interview", "selected")
    )
    selected = sum(1 for a in apps if str(a.get("status") or "").lower() == "selected")

    return {
        "driveId": drive_db_id,
        "applyType": drive.get("applyType") or "INTERNAL",
        "externalApplyUrl": drive.get("externalApplyUrl"),
        "eligible": eligible,
        "clicked": clicked,
        "selfReported": self_reported,
        "proofSubmitted": proof,
        "companyConfirmed": company_confirmed,
        "gap": gap,
        "dismissed": dismissed,
        "inRounds": in_rounds,
        "selected": selected,
        "isExternal": is_external_drive(drive),
    }


def _norm(value: Any) -> str:
    return str(value or "").strip().lower()


def import_company_rows(drive_id: str, rows: List[dict], list_type: str, uploaded_by: str) -> dict:
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    drive_db_id = str(drive["_id"])
    list_type_norm = str(list_type or "applicants").strip().lower()
    matched = 0
    created = 0
    updated = 0
    unmatched: List[dict] = []
    conflicts: List[dict] = []

    target_status = "COMPANY_CONFIRMED"
    app_status = "applied"
    current_round = "Applied"
    if list_type_norm in ("shortlist", "shortlisted"):
        app_status = "shortlisted"
        current_round = "Shortlisted"
    elif list_type_norm in ("round", "round_update"):
        app_status = "interview"
        current_round = "Interview"
    elif list_type_norm in ("selected", "final_selected"):
        app_status = "selected"
        current_round = "Selected"
    elif list_type_norm in ("rejected", "final_rejected"):
        app_status = "rejected"
        current_round = "Rejected"

    for raw in rows or []:
        roll = _norm(raw.get("rollNo") or raw.get("roll") or raw.get("regNo") or raw.get("registrationNo"))
        email = _norm(raw.get("email") or raw.get("studentEmail") or raw.get("collegeEmail"))
        mobile = _norm(raw.get("mobile") or raw.get("phone") or raw.get("phoneNumber"))
        row_status = _norm(raw.get("status"))
        row_round = str(raw.get("round") or raw.get("currentRound") or "").strip()

        profile = None
        if roll and roll != "n/a":
            profile = profiles.find_one(
                {
                    "$or": [
                        {"rollNo": {"$regex": f"^{roll}$", "$options": "i"}},
                        {"rollNumber": {"$regex": f"^{roll}$", "$options": "i"}},
                        {"rollno": {"$regex": f"^{roll}$", "$options": "i"}},
                    ]
                }
            )
        if not profile and email:
            profile = profiles.find_one({"email": {"$regex": f"^{email}$", "$options": "i"}})
            if not profile:
                profile = profiles.find_one(
                    {
                        "$or": [
                            {"personalEmail": {"$regex": f"^{email}$", "$options": "i"}},
                            {"alternateEmail": {"$regex": f"^{email}$", "$options": "i"}},
                        ]
                    }
                )
        if not profile and mobile:
            digits = "".join(ch for ch in mobile if ch.isdigit())
            if len(digits) >= 10:
                profile = profiles.find_one(
                    {
                        "$or": [
                            {"phone": {"$regex": digits[-10:]}},
                            {"phoneNumber": {"$regex": digits[-10:]}},
                        ]
                    }
                )

        if not profile or not profile.get("email"):
            unmatched.append(raw)
            continue

        student_email = profile["email"]
        matched += 1
        track = get_or_create_track(drive_db_id, student_email, drive)
        previous = track.get("currentStatus")

        effective_app_status = app_status
        effective_round = row_round or current_round
        if row_status in ("selected", "offer", "offered"):
            effective_app_status = "selected"
            effective_round = row_round or "Selected"
        elif row_status in ("rejected", "reject"):
            effective_app_status = "rejected"
            effective_round = row_round or "Rejected"
        elif row_status in ("shortlisted", "shortlist"):
            effective_app_status = "shortlisted"
            effective_round = row_round or "Shortlisted"

        application_id = track.get("applicationId")
        if not application_id:
            application_id = _ensure_external_application(drive, student_email, target_status)
            created += 1
        else:
            updated += 1

        applications.update_one(
            {"_id": ObjectId(application_id)},
            {
                "$set": {
                    "status": effective_app_status,
                    "currentRound": effective_round,
                    "applyMode": "external",
                    "externalTrackStatus": target_status,
                    "companyConfirmedAt": _now(),
                    "updatedAt": _now(),
                }
            },
        )

        if previous in ("SELF_REPORTED_APPLIED", "PROOF_SUBMITTED") and effective_app_status == "rejected":
            conflicts.append(
                {
                    "email": student_email,
                    "rollNo": track.get("rollNo"),
                    "previousStatus": previous,
                    "importedStatus": effective_app_status,
                }
            )

        external_application_tracks.update_one(
            {"_id": track["_id"]},
            {
                "$set": {
                    "currentStatus": target_status,
                    "applicationId": application_id,
                    "companyConfirmedAt": _now(),
                    "updatedAt": _now(),
                }
            },
        )
        append_signal(
            track["_id"],
            "TPO_BULK_CSV",
            {"listType": list_type_norm, "uploadedBy": uploaded_by, "row": raw},
            1.0,
        )

    return {
        "driveId": drive_db_id,
        "listType": list_type_norm,
        "matched": matched,
        "created": created,
        "updated": updated,
        "unmatchedCount": len(unmatched),
        "unmatched": unmatched[:50],
        "conflicts": conflicts[:50],
        "funnel": compute_external_funnel(drive_db_id),
    }


# ---------------------------------------------------------------------------
# V1 polish + V2/V3 extensions
# ---------------------------------------------------------------------------
import secrets
import hashlib


def _new_token(nbytes: int = 24) -> str:
    return secrets.token_urlsafe(nbytes)


def ensure_employer_upload_token(drive_id: str, rotate: bool = False) -> dict:
    """V2 — magic-link token so company HR can upload lists without full login."""
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    token = drive.get("employerUploadToken")
    if rotate or not token:
        token = _new_token(24)
        drives.update_one(
            {"_id": drive["_id"]},
            {
                "$set": {
                    "employerUploadToken": token,
                    "employerUploadTokenCreatedAt": _now(),
                    "updatedAt": _now(),
                }
            },
        )
    refreshed = drives.find_one({"_id": drive["_id"]})
    return {
        "driveId": str(drive["_id"]),
        "company": drive.get("company"),
        "role": drive.get("role"),
        "token": token,
        "uploadPath": f"/api/public/external-upload/{token}",
        "createdAt": refreshed.get("employerUploadTokenCreatedAt"),
    }


def ensure_ats_webhook_secret(drive_id: str, rotate: bool = False) -> dict:
    """V3 — shared secret for optional ATS/partner webhooks."""
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    secret = drive.get("atsWebhookSecret")
    if rotate or not secret:
        secret = _new_token(32)
        drives.update_one(
            {"_id": drive["_id"]},
            {"$set": {"atsWebhookSecret": secret, "updatedAt": _now()}},
        )
    return {
        "driveId": str(drive["_id"]),
        "webhookPath": f"/api/public/external-ats/{drive['_id']}",
        "secret": secret,
    }


def resolve_drive_by_upload_token(token: str) -> dict:
    token = (token or "").strip()
    if not token:
        raise ValueError("Invalid upload token")
    drive = drives.find_one({"employerUploadToken": token, "applyType": "EXTERNAL"})
    if not drive:
        raise ValueError("Upload link invalid or expired")
    return drive


def build_tracked_external_url(drive: dict, email: str) -> str:
    """V2 — append per-student ref token to company URL for attribution."""
    base = (drive.get("externalApplyUrl") or "").strip()
    if not base:
        return ""
    drive_id = str(drive["_id"])
    track = get_or_create_track(drive_id, email, drive)
    ref = track.get("studentRefToken")
    if not ref:
        ref = _new_token(12)
        external_application_tracks.update_one(
            {"_id": track["_id"]},
            {"$set": {"studentRefToken": ref, "updatedAt": _now()}},
        )
    sep = "&" if "?" in base else "?"
    return f"{base}{sep}hh_ref={ref}&hh_drive={drive_id}"


def log_external_redirect_with_ref(drive_id: str, email: str) -> dict:
    """Redirect log that also returns a tracked company URL."""
    drive = resolve_drive(drive_id)
    track = log_external_redirect(drive_id, email)
    tracked_url = build_tracked_external_url(drive, email)
    external_application_tracks.update_one(
        {"driveId": str(drive["_id"]), "email": email},
        {"$set": {"lastTrackedUrl": tracked_url, "updatedAt": _now()}},
    )
    track["trackedExternalUrl"] = tracked_url
    track["externalApplyUrl"] = tracked_url or track.get("externalApplyUrl")
    return track


def send_confirm_reminders_for_drive(drive_id: str, hours: int = 24, force: bool = False) -> dict:
    """V1 — in-app nudge for students who clicked but never confirmed (default 24h)."""
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    drive_db_id = str(drive["_id"])
    cutoff = _now()
    from datetime import timedelta

    cutoff = _now() - timedelta(hours=max(1, int(hours or 24)))
    sent = 0
    skipped = 0
    candidates = list(
        external_application_tracks.find(
            {"driveId": drive_db_id, "currentStatus": "LINK_CLICKED_PENDING"}
        )
    )
    for track in candidates:
        clicked_at = track.get("redirectClickedAt")
        if not clicked_at:
            skipped += 1
            continue
        if isinstance(clicked_at, str):
            try:
                clicked_at = datetime.fromisoformat(clicked_at.replace("Z", ""))
            except Exception:
                skipped += 1
                continue
        if not force and clicked_at > cutoff:
            skipped += 1
            continue
        if not force and track.get("confirmReminderSentAt"):
            skipped += 1
            continue

        company = drive.get("company") or "the company"
        whatsapp_text = (
            f"Hi, please confirm your application for {company} — {drive.get('role')} "
            f"in HireHub (My Applications). You opened the company site but have not confirmed yet."
        )
        try:
            notifications.insert_one(
                {
                    "email": track.get("email"),
                    "title": f"Confirm your application — {company}",
                    "message": (
                        f"You opened the {company} career page but have not confirmed in HireHub yet. "
                        "Open My Applications and tap Confirm if you finished applying."
                    ),
                    "type": "warning",
                    "category": "application",
                    "isRead": False,
                    "createdAt": _now(),
                    "relatedId": drive_db_id,
                    "actionUrl": f"/student/applications?openDrive={drive_db_id}",
                    "whatsappReadyText": whatsapp_text,
                    "nudgeKind": "external_confirm_reminder",
                }
            )
            external_application_tracks.update_one(
                {"_id": track["_id"]},
                {
                    "$set": {
                        "confirmReminderSentAt": _now(),
                        "updatedAt": _now(),
                    },
                    "$push": {
                        "signals": {
                            "source": "CONFIRM_REMINDER",
                            "payload": {"hours": hours, "channel": "in_app"},
                            "confidence": 0.15,
                            "loggedAt": _now(),
                        }
                    },
                },
            )
            sent += 1
        except Exception:
            skipped += 1

    return {
        "driveId": drive_db_id,
        "sent": sent,
        "skipped": skipped,
        "hours": hours,
        "pendingClicked": len(candidates),
    }


def manual_mark_student_status(
    drive_id: str,
    *,
    email: Optional[str] = None,
    roll_no: Optional[str] = None,
    status: str,
    current_round: Optional[str] = None,
    note: Optional[str] = None,
    updated_by: str = "cdc",
    source: str = "TPO_MANUAL_ENTRY",
) -> dict:
    """V2 — CDS one-click / phone-WhatsApp status without waiting for company Excel."""
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")

    profile = None
    if email:
        profile = profiles.find_one({"email": {"$regex": f"^{_norm(email)}$", "$options": "i"}})
    if not profile and roll_no:
        rn = _norm(roll_no)
        profile = profiles.find_one(
            {
                "$or": [
                    {"rollNo": {"$regex": f"^{rn}$", "$options": "i"}},
                    {"rollNumber": {"$regex": f"^{rn}$", "$options": "i"}},
                    {"rollno": {"$regex": f"^{rn}$", "$options": "i"}},
                ]
            }
        )
    if not profile or not profile.get("email"):
        raise ValueError("Student not found for email/roll number")

    student_email = profile["email"]
    drive_db_id = str(drive["_id"])
    status_norm = _norm(status)
    app_status = "applied"
    track_status = "SELF_REPORTED_APPLIED"
    round_name = current_round or "Applied"

    if status_norm in ("clicked", "link_clicked", "link_clicked_pending"):
        track_status = "LINK_CLICKED_PENDING"
        app_status = "applied"
        round_name = current_round or "Link opened"
    elif status_norm in ("applied", "self_reported", "self_reported_applied"):
        track_status = "SELF_REPORTED_APPLIED"
        app_status = "applied"
    elif status_norm in ("shortlisted", "shortlist"):
        track_status = "COMPANY_CONFIRMED"
        app_status = "shortlisted"
        round_name = current_round or "Shortlisted"
    elif status_norm in ("interview", "round"):
        track_status = "COMPANY_CONFIRMED"
        app_status = "interview"
        round_name = current_round or "Interview"
    elif status_norm in ("selected", "offered", "offer"):
        track_status = "COMPANY_CONFIRMED"
        app_status = "selected"
        round_name = current_round or "Selected"
    elif status_norm in ("rejected", "reject"):
        track_status = "COMPANY_CONFIRMED"
        app_status = "rejected"
        round_name = current_round or "Rejected"
    elif status_norm in ("dismissed", "wont_apply"):
        track_status = "DISMISSED"
        app_status = "withdrawn"
        round_name = current_round or "Withdrawn"
    else:
        raise ValueError("Unsupported status")

    track = get_or_create_track(drive_db_id, student_email, drive)
    application_id = track.get("applicationId")
    if track_status != "DISMISSED" and track_status != "LINK_CLICKED_PENDING":
        if not application_id:
            application_id = _ensure_external_application(drive, student_email, track_status)
        applications.update_one(
            {"_id": ObjectId(application_id)},
            {
                "$set": {
                    "status": app_status,
                    "currentRound": round_name,
                    "applyMode": "external",
                    "externalTrackStatus": track_status,
                    "manualUpdateNote": note,
                    "updatedAt": _now(),
                }
            },
        )
    elif track_status == "LINK_CLICKED_PENDING":
        application_id = track.get("applicationId")

    external_application_tracks.update_one(
        {"_id": track["_id"]},
        {
            "$set": {
                "currentStatus": track_status,
                "applicationId": application_id,
                "updatedAt": _now(),
                "lastManualNote": note,
            }
        },
    )
    append_signal(
        track["_id"],
        source,
        {"status": app_status, "round": round_name, "note": note, "updatedBy": updated_by},
        0.85 if source.startswith("TPO") else 0.9,
    )
    return serialize_track(external_application_tracks.find_one({"_id": track["_id"]}), drive)


def process_ats_webhook(drive_id: str, secret: str, payload: dict) -> dict:
    """V3 — partner ATS posts applicant/round updates with shared secret."""
    drive = resolve_drive(drive_id)
    if not is_external_drive(drive):
        raise ValueError("Drive is not configured for external application")
    expected = drive.get("atsWebhookSecret")
    provided = str(secret or "")
    expected_s = str(expected or "")
    try:
        secret_ok = bool(expected_s) and secrets.compare_digest(provided, expected_s)
    except Exception:
        secret_ok = False
    if not secret_ok:
        raise PermissionError("Invalid webhook secret")

    rows = payload.get("rows") or payload.get("applicants") or []
    if isinstance(payload.get("email"), str) or payload.get("rollNo"):
        rows = [payload]
    list_type = payload.get("listType") or payload.get("event") or "applicants"
    result = import_company_rows(
        str(drive["_id"]),
        rows=rows,
        list_type=str(list_type),
        uploaded_by="ats_webhook",
    )
    # Retag last signals as webhook for audit
    for track in external_application_tracks.find({"driveId": str(drive["_id"])}):
        signals = track.get("signals") or []
        if signals and signals[-1].get("source") == "TPO_BULK_CSV":
            signals[-1]["source"] = "DIRECT_ATS_WEBHOOK"
            external_application_tracks.update_one({"_id": track["_id"]}, {"$set": {"signals": signals}})
    result["source"] = "DIRECT_ATS_WEBHOOK"
    return result


def enrich_funnel_analytics(funnel: dict, drive: Optional[dict] = None) -> dict:
    """V3 — rates + unverified tag for CDS dashboards/exports."""
    eligible = max(int(funnel.get("eligible") or 0), 0)
    clicked = int(funnel.get("clicked") or 0)
    self_reported = int(funnel.get("selfReported") or 0)
    company_confirmed = int(funnel.get("companyConfirmed") or 0)
    selected = int(funnel.get("selected") or 0)

    def _rate(num, den):
        return round((100.0 * num / den), 1) if den else 0.0

    unverified = self_reported > 0 and company_confirmed == 0
    funnel = dict(funnel)
    funnel.update(
        {
            "redirectRate": _rate(clicked, eligible),
            "selfReportRate": _rate(self_reported, clicked),
            "verificationGapRate": _rate(max(self_reported - company_confirmed, 0), self_reported),
            "verifiedConversionRate": _rate(company_confirmed, eligible),
            "selectedRate": _rate(selected, max(company_confirmed, self_reported, 1)),
            "unverifiedByEmployer": unverified,
            "confidenceLabel": (
                "high"
                if company_confirmed > 0
                else ("medium" if self_reported > 0 else ("low" if clicked > 0 else "none"))
            ),
        }
    )
    if drive is not None:
        funnel["employerUploadConfigured"] = bool(drive.get("employerUploadToken"))
        funnel["atsWebhookConfigured"] = bool(drive.get("atsWebhookSecret"))
    return funnel


# Patch compute_external_funnel to include analytics (wrap)
_compute_external_funnel_core = compute_external_funnel


def compute_external_funnel(drive_id: str) -> dict:  # noqa: F811
    drive = resolve_drive(drive_id)
    base = _compute_external_funnel_core(drive_id)
    # pending confirm reminders owed
    pending_reminders = external_application_tracks.count_documents(
        {
            "driveId": str(drive["_id"]),
            "currentStatus": "LINK_CLICKED_PENDING",
            "confirmReminderSentAt": {"$exists": False},
        }
    )
    base["pendingConfirmReminders"] = pending_reminders
    return enrich_funnel_analytics(base, drive)


def export_external_tracks(drive_id: str) -> List[dict]:
    """V3 — flat rows for CSV/Excel confidence export."""
    drive = resolve_drive(drive_id)
    drive_db_id = str(drive["_id"])
    rows = []
    for track in external_application_tracks.find({"driveId": drive_db_id}):
        conf = STATUS_RANK.get(track.get("currentStatus"), 0)
        confidence_pct = {0: 0, 1: 10, 2: 40, 3: 75, 4: 100}.get(conf, 0)
        rows.append(
            {
                "driveId": drive_db_id,
                "company": drive.get("company"),
                "role": drive.get("role"),
                "email": track.get("email"),
                "rollNo": track.get("rollNo"),
                "studentName": track.get("studentName"),
                "branch": track.get("branch"),
                "currentStatus": track.get("currentStatus"),
                "confidencePct": confidence_pct,
                "redirectClickedAt": track.get("redirectClickedAt"),
                "selfReportedAt": track.get("selfReportedAt"),
                "companyConfirmedAt": track.get("companyConfirmedAt"),
                "applicationRefId": track.get("applicationRefId"),
                "lastSignalSource": track.get("lastSignalSource"),
                "studentRefToken": track.get("studentRefToken"),
            }
        )
    return rows
