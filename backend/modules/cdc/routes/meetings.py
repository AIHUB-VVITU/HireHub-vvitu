from datetime import datetime

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from shared.core.database import meeting_reads, meetings, notifications, users
from shared.middleware.auth import get_current_user, require_cdc_director, require_cdc_member

from ..models.meeting import MeetingCreate, MeetingDecision, MeetingUpdate

router = APIRouter(prefix="/api/meetings", tags=["Meetings"])


def _now():
    return datetime.now()


def _to_id(value):
    try:
        return ObjectId(value)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid meeting ID format")


def _normalize_meeting(doc):
    if not doc:
        return None
    normalized = dict(doc)
    normalized["id"] = str(normalized.pop("_id", ""))
    if isinstance(normalized.get("createdAt"), datetime):
        normalized["createdAt"] = normalized["createdAt"].isoformat()
    if isinstance(normalized.get("updatedAt"), datetime):
        normalized["updatedAt"] = normalized["updatedAt"].isoformat()
    if isinstance(normalized.get("approvedAt"), datetime):
        normalized["approvedAt"] = normalized["approvedAt"].isoformat()
    if isinstance(normalized.get("rejectedAt"), datetime):
        normalized["rejectedAt"] = normalized["rejectedAt"].isoformat()
    if isinstance(normalized.get("archivedAt"), datetime):
        normalized["archivedAt"] = normalized["archivedAt"].isoformat()
    return normalized


def _build_snapshot(doc):
    return {
        "title": doc.get("title"),
        "date": doc.get("date"),
        "time": doc.get("time"),
        "platform": doc.get("platform"),
        "meetingLink": doc.get("meetingLink"),
        "meetingId": doc.get("meetingId"),
        "passcode": doc.get("passcode"),
        "instructions": doc.get("instructions"),
        "importantNote": doc.get("importantNote"),
        "contact": doc.get("contact"),
        "eligibleBranches": doc.get("eligibleBranches", []),
        "eligibleYears": doc.get("eligibleYears", []),
        "minimumCgpa": doc.get("minimumCgpa", 0),
        "allowedBacklogs": doc.get("allowedBacklogs", -1),
        "visibilityScope": doc.get("visibilityScope", "all"),
        "status": doc.get("status"),
    }


def _upsert_pending_state(existing, payload, current_user, action):
    base = dict(existing)
    base.update(payload)
    base["status"] = "Pending Approval"
    base["pendingAction"] = action
    base["approvalRequest"] = {
        "action": action,
        "submittedBy": current_user["email"],
        "submittedAt": _now().isoformat(),
        "beforeSnapshot": _build_snapshot(existing),
        "afterSnapshot": _build_snapshot(base),
    }
    base["updatedBy"] = current_user["email"]
    base["updatedAt"] = _now()
    base["approvedBy"] = None
    base["approvedAt"] = None
    base["rejectedBy"] = None
    base["rejectedAt"] = None
    base["rejectionReason"] = None
    return base


def _create_notification(email: str, title: str, message: str, notification_type: str = "info", meta: dict | None = None):
    notifications.insert_one({
        "email": email,
        "title": title,
        "message": message,
        "type": notification_type,
        "isRead": False,
        "createdAt": _now(),
        "meta": meta or {},
    })


def _notify_cdc_directors(title: str, message: str, notification_type: str = "info", meta: dict | None = None):
    _create_notification("cdc_directors", title, message, notification_type=notification_type, meta=meta)


def _notify_meeting_creator(meeting_doc: dict, title: str, message: str, notification_type: str = "info", meta: dict | None = None):
    creator_email = meeting_doc.get("createdBy")
    if creator_email:
      _create_notification(creator_email, title, message, notification_type=notification_type, meta=meta)


@router.get("/me")
def get_my_meetings(current_user: dict = Depends(require_cdc_member)):
    query = {"createdBy": current_user["email"]}
    docs = list(meetings.find(query).sort("updatedAt", -1))
    return {"success": True, "data": {"meetings": [_normalize_meeting(doc) for doc in docs]}}


@router.get("/approved")
def get_approved_meetings(current_user: dict = Depends(get_current_user)):
    docs = list(meetings.find({"status": "Approved"}).sort("approvedAt", -1))
    return {"success": True, "data": {"meetings": [_normalize_meeting(doc) for doc in docs]}}


@router.get("/rejected")
def get_rejected_meetings(current_user: dict = Depends(require_cdc_director)):
    docs = list(meetings.find({"status": "Rejected"}).sort("rejectedAt", -1))
    return {"success": True, "data": {"meetings": [_normalize_meeting(doc) for doc in docs]}}


@router.get("/pending")
def get_pending_meetings(current_user: dict = Depends(require_cdc_director)):
    docs = list(meetings.find({"status": "Pending Approval"}).sort("createdAt", -1))
    return {"success": True, "data": {"meetings": [_normalize_meeting(doc) for doc in docs]}}


@router.get("/unread-count")
def get_unread_meeting_count(current_user: dict = Depends(get_current_user)):
    # Allow students and counselors to get unread count
    if current_user.get("role") not in ["student", "counselor"]:
        return {"success": True, "count": 0}

    approved_ids = [doc["_id"] for doc in meetings.find({"status": "Approved"}, {"_id": 1})]
    if not approved_ids:
        return {"success": True, "count": 0}

    user_email = current_user["email"]
    # Check both old 'studentEmail' and new 'userEmail' fields for backward compatibility
    read_ids = {
        doc.get("meetingId")
        for doc in meeting_reads.find({
            "$or": [
                {"studentEmail": user_email},
                {"userEmail": user_email}
            ]
        }, {"meetingId": 1})
        if doc.get("meetingId")
    }
    unread_count = sum(1 for meeting_id in approved_ids if str(meeting_id) not in read_ids)
    return {"success": True, "count": unread_count}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_meeting(meeting_data: MeetingCreate, current_user: dict = Depends(require_cdc_member)):
    doc = meeting_data.model_dump()
    now = _now()
    doc.update(
        {
            "createdBy": current_user["email"],
            "updatedBy": current_user["email"],
            "createdAt": now,
            "updatedAt": now,
            "status": "Pending Approval",
            "pendingAction": "create",
            "approvalRequest": {
                "action": "create",
                "submittedBy": current_user["email"],
                "submittedAt": now.isoformat(),
                "beforeSnapshot": None,
                "afterSnapshot": _build_snapshot({**doc, "status": "Pending Approval"}),
            },
            "approvedBy": None,
            "approvedAt": None,
            "rejectedBy": None,
            "rejectedAt": None,
            "rejectionReason": None,
            "archivedAt": None,
        }
    )
    result = meetings.insert_one(doc)
    created = meetings.find_one({"_id": result.inserted_id})
    _notify_cdc_directors(
        "New meeting pending approval",
        f"{current_user['email']} created {created.get('title') or 'a meeting'} and submitted it for approval.",
        notification_type="warning",
        meta={"action": "meeting_created", "meetingId": str(result.inserted_id)}
    )
    return {"success": True, "message": "Meeting created and submitted for approval", "data": _normalize_meeting(created)}


@router.put("/{meeting_id}")
def update_meeting(meeting_id: str, meeting_data: MeetingUpdate, current_user: dict = Depends(require_cdc_member)):
    meeting_obj_id = _to_id(meeting_id)
    existing = meetings.find_one({"_id": meeting_obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Meeting not found")

    if existing.get("createdBy") != current_user["email"] and current_user.get("role") != "cdc_director":
        raise HTTPException(status_code=403, detail="Not authorized to edit this meeting")

    update_payload = {k: v for k, v in meeting_data.model_dump().items() if v is not None}
    if not update_payload:
        raise HTTPException(status_code=400, detail="No fields to update")

    pending_doc = _upsert_pending_state(existing, update_payload, current_user, "update")
    pending_doc.pop("_id", None)
    meetings.update_one({"_id": meeting_obj_id}, {"$set": pending_doc})
    updated = meetings.find_one({"_id": meeting_obj_id})
    return {"success": True, "message": "Meeting updated and submitted for approval", "data": _normalize_meeting(updated)}


@router.delete("/{meeting_id}")
def delete_meeting(meeting_id: str, current_user: dict = Depends(require_cdc_member)):
    meeting_obj_id = _to_id(meeting_id)
    existing = meetings.find_one({"_id": meeting_obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Meeting not found")

    if existing.get("createdBy") != current_user["email"] and current_user.get("role") != "cdc_director":
        raise HTTPException(status_code=403, detail="Not authorized to delete this meeting")

    meetings.update_one(
        {"_id": meeting_obj_id},
        {
            "$set": {
                "status": "Archived",
                "pendingAction": None,
                "approvalRequest": None,
                "updatedBy": current_user["email"],
                "updatedAt": _now(),
                "archivedAt": _now(),
            }
        },
    )
    updated = meetings.find_one({"_id": meeting_obj_id})
    return {"success": True, "message": "Meeting archived", "data": _normalize_meeting(updated)}


@router.post("/{meeting_id}/approve")
def approve_meeting(meeting_id: str, current_user: dict = Depends(require_cdc_director)):
    meeting_obj_id = _to_id(meeting_id)
    existing = meetings.find_one({"_id": meeting_obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if existing.get("status") != "Pending Approval":
        raise HTTPException(status_code=400, detail=f"Meeting is not pending approval. Current status: {existing.get('status')}")

    meetings.update_one(
        {"_id": meeting_obj_id},
        {
            "$set": {
                "status": "Approved",
                "approvedBy": current_user["email"],
                "approvedAt": _now(),
                "pendingAction": None,
                "approvalRequest": None,
                "rejectedBy": None,
                "rejectedAt": None,
                "rejectionReason": None,
                "updatedAt": _now(),
            }
        },
    )
    updated = meetings.find_one({"_id": meeting_obj_id})
    _notify_meeting_creator(
        updated,
        "Meeting approved",
        f"Your meeting {updated.get('title') or 'meeting'} was approved by {current_user['email']}.",
        notification_type="success",
        meta={"action": "meeting_approved", "meetingId": str(meeting_obj_id)}
    )
    _notify_cdc_directors(
        "Meeting approved",
        f"{updated.get('title') or 'Meeting'} was approved by {current_user['email']}.",
        notification_type="success",
        meta={"action": "meeting_approved", "meetingId": str(meeting_obj_id)}
    )
    return {"success": True, "message": "Meeting approved", "data": _normalize_meeting(updated)}


@router.post("/{meeting_id}/reject")
def reject_meeting(meeting_id: str, decision: MeetingDecision, current_user: dict = Depends(require_cdc_director)):
    meeting_obj_id = _to_id(meeting_id)
    existing = meetings.find_one({"_id": meeting_obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if existing.get("status") != "Pending Approval":
        raise HTTPException(status_code=400, detail=f"Meeting is not pending approval. Current status: {existing.get('status')}")
    if decision.action != "reject":
        raise HTTPException(status_code=400, detail="Reject endpoint only accepts reject actions")
    if not decision.reason:
        raise HTTPException(status_code=400, detail="Rejection reason is required")

    meetings.update_one(
        {"_id": meeting_obj_id},
        {
            "$set": {
                "status": "Rejected",
                "rejectedBy": current_user["email"],
                "rejectedAt": _now(),
                "rejectionReason": decision.reason,
                "pendingAction": None,
                "approvalRequest": None,
                "approvedBy": None,
                "approvedAt": None,
                "updatedAt": _now(),
            }
        },
    )
    updated = meetings.find_one({"_id": meeting_obj_id})
    _notify_meeting_creator(
        updated,
        "Meeting rejected",
        f"Your meeting {updated.get('title') or 'meeting'} was rejected: {decision.reason}",
        notification_type="error",
        meta={"action": "meeting_rejected", "meetingId": str(meeting_obj_id)}
    )
    return {"success": True, "message": "Meeting rejected", "data": _normalize_meeting(updated)}


@router.post("/{meeting_id}/read")
def mark_meeting_read(meeting_id: str, current_user: dict = Depends(get_current_user)):
    # Allow both students and counselors/other roles to mark meetings as read
    user_email = current_user.get("email")
    user_role = current_user.get("role")
    
    meeting_obj_id = _to_id(meeting_id)
    meeting = meetings.find_one({"_id": meeting_obj_id, "status": "Approved"})
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found or not approved")

    # Store with generic email field for any role
    meeting_reads.update_one(
        {"meetingId": str(meeting_obj_id), "userEmail": user_email},
        {"$set": {"meetingId": str(meeting_obj_id), "userEmail": user_email, "userRole": user_role, "readAt": _now()}},
        upsert=True,
    )
    return {"success": True, "message": "Meeting marked as read"}
