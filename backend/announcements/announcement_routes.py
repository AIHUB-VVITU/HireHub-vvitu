from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from auth.auth_middleware import student_auth, admin_auth
from core.database import announcements, notifications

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
        "updateStatus": a.get("updateStatus", "Initial"),  # NEW: Initial/Updated/Final
        "version": a.get("version", 1),  # NEW: Version tracking
        "supersedes": a.get("supersedes"),  # NEW: Links to previous version
        "isOutdated": a.get("isOutdated", False),  # NEW: Mark outdated announcements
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
            {"disabledFor": {"$nin": [email]}}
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


# ---------------------------
# CREATE UPDATED ANNOUNCEMENT (Admin)
# ---------------------------
@router.post("/{announcement_id}/update")
def create_updated_announcement(announcement_id: str, data: dict, payload=Depends(admin_auth)):
    """Create a new version of an announcement and mark original as outdated"""
    
    if not ObjectId.is_valid(announcement_id):
        raise HTTPException(status_code=400, detail="Invalid announcement ID")
    
    original = announcements.find_one({"_id": ObjectId(announcement_id)})
    
    if not original:
        raise HTTPException(status_code=404, detail="Original announcement not found")
    
    # Mark original as outdated
    announcements.update_one(
        {"_id": ObjectId(announcement_id)},
        {"$set": {"isOutdated": True}}
    )
    
    # Create new version
    new_announcement = {
        "title": data.get("title", original["title"]),
        "content": data["content"],
        "priority": data.get("priority", original["priority"]),
        "updateStatus": data.get("updateStatus", "Updated"),
        "version": original.get("version", 1) + 1,
        "supersedes": announcement_id,
        "isOutdated": False,
        "createdAt": datetime.utcnow(),
        "audience": original.get("audience"),
        "relatedDrive": original.get("relatedDrive"),
        "attachments": data.get("attachments", []),
        "isRead": False
    }
    
    result = announcements.insert_one(new_announcement)
    
    return {
        "message": "Updated announcement created",
        "id": str(result.inserted_id),
        "version": new_announcement["version"]
    }
