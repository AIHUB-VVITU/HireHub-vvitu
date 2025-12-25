from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from auth.auth_middleware import student_auth
from core.database import notifications

router = APIRouter(prefix="/notifications", tags=["Notifications"])


# -------------------------
# SERIALIZER
# -------------------------
def serialize_notification(n):
    return {
        "id": str(n["_id"]),
        "title": n["title"],
        "message": n["message"],
        "type": n.get("type", "info"),
        "isRead": n.get("isRead", False),
        "createdAt": n["createdAt"],
        "relatedId": n.get("relatedId")
    }


# -------------------------
# GET MY NOTIFICATIONS
# -------------------------
@router.get("")
def get_my_notifications(user=Depends(student_auth)):
    email = user.get("email")

    docs = notifications.find(
        {"email": email}
    ).sort("createdAt", -1)

    return [serialize_notification(n) for n in docs]



# -------------------------
# MARK AS READ
# -------------------------
@router.post("/{notification_id}/read")
def mark_notification_as_read(notification_id: str, user=Depends(student_auth)):
    email = user.get("email")

    result = notifications.update_one(
        {"_id": ObjectId(notification_id), "email": email},
        {"$set": {"isRead": True}}
    )

    if result.matched_count == 0:
        raise HTTPException(404, "Notification not found")

    return {"message": "Notification marked as read"}
