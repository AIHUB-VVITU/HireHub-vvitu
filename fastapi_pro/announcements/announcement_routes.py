from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from auth.auth_middleware import student_auth
from core.database import announcements

router = APIRouter(prefix="/announcements", tags=["Announcements"])


# ---------------------------
# SERIALIZER
# ---------------------------
def serialize_announcement(a):
    return {
        "id": str(a["_id"]),
        "title": a.get("title"),
        "content": a.get("content"),
        "priority": a.get("priority", "Medium"),
        "createdAt": a.get("createdAt"),
        "isRead": a.get("isRead", False),
        "isSample": a.get("isSample", False),
        "relatedDrive": a.get("relatedDrive"),
        "attachments": a.get("attachments", [])
    }


# ---------------------------
# GET ALL ANNOUNCEMENTS (FILTERED)
# ---------------------------
@router.get("")
def get_announcements(payload=Depends(student_auth)):
    email = payload["email"]

    query = {
        "audience": "students",
        "$or": [
            {"disabledFor": {"$exists": False}},
            {"disabledFor": {"$ne": email}}
        ]
    }

    data = announcements.find(query)
    return [serialize_announcement(a) for a in data]


# ---------------------------
# GET ANNOUNCEMENT BY ID (SAFE)
# ---------------------------
@router.get("/{announcement_id}")
def get_announcement(announcement_id: str, payload=Depends(student_auth)):

    if ObjectId.is_valid(announcement_id):
        a = announcements.find_one({"_id": ObjectId(announcement_id)})
        if a:
            return serialize_announcement(a)

    # Fallback preview
    return {
        "id": announcement_id,
        "title": "Sample Announcement",
        "content": "This is a sample announcement preview.",
        "priority": "Low",
        "createdAt": datetime.utcnow(),
        "isRead": True,
        "isSample": True,
        "relatedDrive": None,
        "attachments": []
    }


# ---------------------------
# MARK AS READ
# ---------------------------
@router.post("/{announcement_id}/read")
def mark_as_read(announcement_id: str, payload=Depends(student_auth)):

    if not ObjectId.is_valid(announcement_id):
        raise HTTPException(status_code=400, detail="Invalid announcement ID")

    result = announcements.update_one(
        {"_id": ObjectId(announcement_id)},
        {"$set": {"isRead": True}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Announcement not found")

    return {"message": "Marked as read"}
            