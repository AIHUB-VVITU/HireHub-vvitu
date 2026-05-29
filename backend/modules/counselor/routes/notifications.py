from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from shared.middleware.auth import require_counselor
from shared.core.database import notifications

router = APIRouter(prefix="/api/counselor/notifications", tags=["Counselor Notifications"])


def serialize(n):
    return {
        "id": str(n.get("_id")),
        "title": n.get("title"),
        "message": n.get("message"),
        "type": n.get("type", "info"),
        "isRead": n.get("isRead", False),
        "createdAt": n.get("createdAt"),
        "meta": n.get("meta"),
    }


@router.get("")
def list_notifications(current_user: dict = Depends(require_counselor)):
    email = current_user.get("email")
    # personal notifications for counselor or broadcasts to 'counselors'
    cursor = notifications.find({"$or": [{"email": email}, {"email": "counselors"}] }).sort("createdAt", -1).limit(200)
    return [serialize(n) for n in cursor]


@router.get("/unread/count")
def unread_count(current_user: dict = Depends(require_counselor)):
    email = current_user.get("email")
    query = {"isRead": False, "$or": [{"email": email}, {"email": "counselors"}]}
    count = notifications.count_documents(query)
    return {"count": count}


@router.post("/{notification_id}/read")
def mark_read(notification_id: str, current_user: dict = Depends(require_counselor)):
    email = current_user.get("email")
    n = notifications.find_one({"_id": ObjectId(notification_id)})
    if not n:
        raise HTTPException(404, "Notification not found")

    if n.get("email") == "counselors":
        notifications.update_one({"_id": ObjectId(notification_id)}, {"$addToSet": {"disabledFor": email}})
    else:
        notifications.update_one({"_id": ObjectId(notification_id), "email": email}, {"$set": {"isRead": True}})

    return {"message": "Marked"}


@router.post("/read-all")
def mark_all_read(current_user: dict = Depends(require_counselor)):
    email = current_user.get("email")
    notifications.update_many({"email": email, "isRead": False}, {"$set": {"isRead": True}})
    return {"message": "All marked"}
