"""
Shared application status / round-progress helpers (Attempt 2 pipeline SSOT).

Keep FE status labels aligned via normalize_application_status.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

from shared.core.database import applications, notifications, profiles


# Canonical application statuses stored lowercase
APPLICATION_STATUS_MAP = {
    "pending": "applied",
    "in_review": "applied",
    "under_review": "applied",
    "applied": "applied",
    "shortlisted": "shortlisted",
    "interview_scheduled": "interview",
    "interviewed": "interview",
    "interview": "interview",
    "selected": "selected",
    "rejected": "rejected",
    "withdrawn": "withdrawn",
    "appeared": "applied",
    "cleared": "shortlisted",
    "failed": "rejected",
}

# Per-round result vocabulary (R3)
ROUND_RESULT_APPEARED = "appeared"
ROUND_RESULT_CLEARED = "cleared"
ROUND_RESULT_FAILED = "failed"
ROUND_RESULT_SELECTED = "selected"
ROUND_RESULT_WITHDRAWN = "withdrawn"


def normalize_application_status(status: Any) -> str:
    raw = str(status or "").strip().lower().replace("-", "_").replace(" ", "_")
    return APPLICATION_STATUS_MAP.get(raw, raw or "applied")


def normalize_placement_status(status: Any) -> str:
    """O3 — canonical lowercase placementStatus values."""
    raw = str(status or "").strip().lower()
    mapping = {
        "active": "active",
        "unplaced": "active",
        "not_placed": "active",
        "placed": "placed",
        "selected": "placed",
        "inactive": "inactive",
    }
    return mapping.get(raw, raw or "active")


def normalize_selection_process(value: Any) -> List[str]:
    """D6 — always return a clean string list of round names."""
    if value is None:
        return []

    if isinstance(value, list):
        rounds: List[str] = []
        for index, item in enumerate(value):
            if isinstance(item, str):
                cleaned = item.strip()
            elif isinstance(item, dict):
                cleaned = str(
                    item.get("round")
                    or item.get("name")
                    or item.get("title")
                    or f"Round {index + 1}"
                ).strip()
            else:
                cleaned = str(item or "").strip()
            if cleaned:
                # Strip leading "1. " numbering if present
                if "." in cleaned and cleaned.split(".", 1)[0].strip().isdigit():
                    cleaned = cleaned.split(".", 1)[1].strip() or cleaned
                rounds.append(cleaned)
        return rounds

    if isinstance(value, str):
        text = value.strip()
        if not text:
            return []
        for sep in ("→", "->", "\n"):
            if sep in text:
                parts = [p.strip() for p in text.split(sep) if p.strip()]
                return normalize_selection_process(parts)
        if "," in text and "→" not in text:
            return normalize_selection_process([p.strip() for p in text.split(",") if p.strip()])
        return [text]

    return []


def status_to_round_result(status: str, *, is_final_round: bool = False) -> str:
    """Map overall application status → per-round result (R3)."""
    normalized = normalize_application_status(status)
    if normalized == "selected":
        return ROUND_RESULT_SELECTED
    if normalized == "rejected":
        return ROUND_RESULT_FAILED
    if normalized == "withdrawn":
        return ROUND_RESULT_WITHDRAWN
    # Mid-pipeline: currently in this round
    if normalized in {"shortlisted", "interview", "applied"}:
        return ROUND_RESULT_APPEARED
    return ROUND_RESULT_APPEARED


def build_round_progress(
    *,
    selection_rounds: List[str],
    existing_progress: Optional[List[dict]],
    current_round_name: Optional[str],
    status: str,
    updated_by: Optional[str] = None,
) -> Tuple[List[dict], Optional[int]]:
    """
    Materialize / update roundProgress for a status+round change.

    Prior rounds become 'cleared'; current round gets status-derived result.
    """
    rounds = list(selection_rounds or [])
    if not rounds:
        return list(existing_progress or []), None

    round_index = None
    if current_round_name:
        target = str(current_round_name).strip().lower()
        round_index = next(
            (
                idx
                for idx, name in enumerate(rounds)
                if str(name).strip().lower() == target
            ),
            None,
        )

    if round_index is None:
        # Infer from status when round name missing
        normalized = normalize_application_status(status)
        if normalized in {"applied", "pending"}:
            round_index = 0
        elif normalized in {"selected", "rejected"}:
            round_index = len(rounds) - 1
        elif normalized == "interview":
            round_index = min(len(rounds) - 1, max(1, len(rounds) // 2))
        else:
            round_index = min(1, len(rounds) - 1) if len(rounds) > 1 else 0

    now_iso = datetime.utcnow().isoformat()
    result = status_to_round_result(
        status, is_final_round=(round_index == len(rounds) - 1)
    )

    by_index: Dict[int, dict] = {}
    for entry in existing_progress or []:
        try:
            idx = int(entry.get("roundIndex"))
        except (TypeError, ValueError):
            continue
        by_index[idx] = dict(entry)

    for prior in range(0, round_index):
        prior_entry = by_index.get(prior) or {}
        prior_result = prior_entry.get("result")
        # Don't overwrite terminal failures on prior rounds
        if prior_result in {ROUND_RESULT_FAILED, ROUND_RESULT_WITHDRAWN}:
            continue
        by_index[prior] = {
            "roundIndex": prior,
            "roundName": rounds[prior],
            "result": ROUND_RESULT_CLEARED,
            "updatedAt": now_iso,
            "updatedBy": updated_by,
        }

    by_index[round_index] = {
        "roundIndex": round_index,
        "roundName": rounds[round_index],
        "result": result,
        "updatedAt": now_iso,
        "updatedBy": updated_by,
    }

    progress = [by_index[i] for i in sorted(by_index.keys()) if 0 <= i < len(rounds)]
    return progress, round_index


def initial_round_progress_on_apply(
    selection_process: Any,
    *,
    updated_by: str = "system",
) -> List[dict]:
    """R6 — seed roundProgress when a student applies."""
    rounds = normalize_selection_process(selection_process)
    if not rounds:
        rounds = ["Application Submitted"]
    return [
        {
            "roundIndex": 0,
            "roundName": rounds[0],
            "result": ROUND_RESULT_APPEARED,
            "updatedAt": datetime.utcnow().isoformat(),
            "updatedBy": updated_by,
        }
    ]


def notify_student_application_update(
    *,
    email: str,
    company: str,
    status: str,
    application_id: str,
    current_round: Optional[str] = None,
    remarks: Optional[str] = None,
) -> Optional[str]:
    """R2 — always notify student on status/round change."""
    if not email:
        return None

    normalized = normalize_application_status(status)
    round_bit = f" ({current_round})" if current_round else ""
    messages = {
        "shortlisted": f"You've been shortlisted for {company}{round_bit}.",
        "interview": f"Interview update for {company}{round_bit}.",
        "selected": f"Congratulations! You've been selected at {company}!",
        "rejected": f"Your application for {company} was not successful. Keep improving!",
        "withdrawn": f"Your application for {company} was marked withdrawn.",
        "applied": f"Your application for {company} was updated{round_bit}.",
    }
    message = messages.get(normalized, f"Your application for {company} was updated to {normalized}{round_bit}.")
    if remarks:
        message = f"{message} Note: {remarks}"

    notification_type = (
        "success"
        if normalized in {"shortlisted", "selected"}
        else "warning"
        if normalized in {"rejected", "withdrawn"}
        else "info"
    )

    doc = {
        "email": email,
        "title": f"Application Status Update - {company}",
        "message": message,
        "type": notification_type,
        "category": "application",
        "isRead": False,
        "createdAt": datetime.utcnow(),
        "relatedId": str(application_id),
        "actionUrl": f"/student/applications/{application_id}",
    }
    result = notifications.insert_one(doc)
    return str(result.inserted_id)


def mark_student_placed(applicant: dict, drive: dict) -> None:
    """O1 helper — write placementStatus=placed (lowercase, O3)."""
    email = (applicant or {}).get("email")
    if not email:
        return

    package = drive.get("ctc")
    try:
        package_value = float(package) if package is not None else None
    except (TypeError, ValueError):
        package_value = None

    profiles.update_one(
        {"email": email},
        {
            "$set": {
                "placementStatus": normalize_placement_status("placed"),
                "placedCompany": drive.get("company"),
                "placedRole": drive.get("role"),
                "placedPackage": package_value,
                "placedDriveId": str(drive.get("_id")) if drive.get("_id") else None,
                "placedAt": datetime.utcnow(),
                "updatedAt": datetime.utcnow(),
            }
        },
    )


def apply_applicant_pipeline_update(
    *,
    applicant: dict,
    drive: dict,
    status: Optional[str] = None,
    current_round: Optional[str] = None,
    remarks: Optional[str] = None,
    updated_by: Optional[str] = None,
    notify: bool = True,
) -> dict:
    """
    Single path for CDS/student status updates:
    status + roundProgress + optional notify + placement write.
    """
    selection_rounds = normalize_selection_process(drive.get("selectionProcess"))
    normalized_status = normalize_application_status(
        status if status is not None else applicant.get("status") or "applied"
    )
    round_name = (current_round or applicant.get("currentRound") or "").strip() or None

    progress, round_index = build_round_progress(
        selection_rounds=selection_rounds,
        existing_progress=applicant.get("roundProgress") or [],
        current_round_name=round_name,
        status=normalized_status,
        updated_by=updated_by,
    )

    if round_name is None and round_index is not None and selection_rounds:
        round_name = selection_rounds[round_index]

    update_fields: Dict[str, Any] = {
        "status": normalized_status,
        "updatedAt": datetime.utcnow(),
        "statusUpdatedAt": datetime.utcnow(),
    }
    if round_name:
        update_fields["currentRound"] = round_name
    if remarks is not None:
        update_fields["remarks"] = str(remarks).strip()
    if progress:
        update_fields["roundProgress"] = progress

    if applicant.get("rollNo") and not applicant.get("rollno"):
        update_fields["rollno"] = applicant.get("rollNo")

    # Ensure email-keyed join fields for analytics (O2)
    if applicant.get("email") and not applicant.get("studentEmail"):
        update_fields["studentEmail"] = applicant.get("email")

    applications.update_one({"_id": applicant["_id"]}, {"$set": update_fields})

    if normalized_status == "selected":
        try:
            mark_student_placed(applicant, drive)
        except Exception as exc:
            print(f"[WARNING] Failed to update placementStatus: {exc}")

    if notify:
        try:
            notify_student_application_update(
                email=applicant.get("email"),
                company=(drive or {}).get("company") or "Company",
                status=normalized_status,
                application_id=str(applicant["_id"]),
                current_round=round_name,
                remarks=remarks,
            )
        except Exception as exc:
            print(f"[WARNING] Failed to notify student of status change: {exc}")

    updated = applications.find_one({"_id": applicant["_id"]})
    return updated or {**applicant, **update_fields}
