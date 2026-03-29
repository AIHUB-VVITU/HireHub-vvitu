from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from auth.auth_middleware import student_auth
from shared.middleware.auth import require_cdc_member
from shared.core.database import notifications

router = APIRouter(prefix="/notifications", tags=["Notifications"])


# -------------------------
# SERIALIZER
# -------------------------
def serialize_notification(n):
    return {
        "id": str(n["_id"]),
        "title": n["title"],
        "message": n["message"],
        "type": n.get("type", "info"),  # info, success, warning, error
        "category": n.get("category", "general"),  # announcement, drive, application, document, general
        "isRead": n.get("isRead", False),
        "createdAt": n["createdAt"],
        "relatedId": n.get("relatedId"),
        "actionUrl": n.get("actionUrl"),
        "priority": n.get("priority"),  # For announcements: Critical, High, Medium, Low
        "isOutdated": n.get("isOutdated", False),  # For announcements
        "disabledFor": n.get("disabledFor", [])  # Users who dismissed this
    }


# -------------------------
# HELPER: CREATE NOTIFICATION
# -------------------------
def create_notification(email, title, message, notification_type="info", category="general", related_id=None, action_url=None):
    """Helper function to create a notification"""
    notification = {
        "email": email,
        "title": title,
        "message": message,
        "type": notification_type,
        "category": category,
        "isRead": False,
        "createdAt": datetime.utcnow(),
        "relatedId": related_id,
        "actionUrl": action_url
    }
    result = notifications.insert_one(notification)
    return str(result.inserted_id)


# -------------------------
# GET MY NOTIFICATIONS
# -------------------------
@router.get("")
def get_my_notifications(user=Depends(student_auth), category: str = None):
    """Get notifications for current user, optionally filtered by category"""
    email = user.get("email")

    # Build query: include personal notifications (email match) + broadcast announcements (email="all")
    query = {
        "$or": [
            {"email": email},  # Personal notifications
            {
                "email": "all",  # Broadcast announcements
                "category": "announcement",
                "$or": [
                    {"disabledFor": {"$exists": False}},
                    {"disabledFor": {"$nin": [email]}}  # Not dismissed by this user
                ]
            }
        ]
    }
    
    # Apply category filter if provided
    if category:
        query["category"] = category

    docs = notifications.find(query).sort("createdAt", -1).limit(100)  # Increased limit

    return [serialize_notification(n) for n in docs]


# -------------------------
# GET UNREAD COUNT
# -------------------------
@router.get("/unread/count")
def get_unread_count(user=Depends(student_auth)):
    """Get count of unread notifications (personal + broadcast announcements)"""
    email = user.get("email")
    
    # Count personal unread + broadcast announcements not dismissed
    query = {
        "isRead": False,
        "$or": [
            {"email": email},
            {
                "email": "all",
                "category": "announcement",
                "$or": [
                    {"disabledFor": {"$exists": False}},
                    {"disabledFor": {"$nin": [email]}}
                ]
            }
        ]
    }
    
    count = notifications.count_documents(query)
    return {"count": count}


# -------------------------
# MARK AS READ
# -------------------------
@router.post("/{notification_id}/read")
def mark_notification_as_read(notification_id: str, user=Depends(student_auth)):
    """Mark notification as read (for personal) or add to disabledFor (for broadcasts)"""
    email = user.get("email")

    # Check if it's a broadcast announcement
    notification = notifications.find_one({"_id": ObjectId(notification_id)})
    if not notification:
        raise HTTPException(404, "Notification not found")
    
    if notification.get("email") == "all":
        # For broadcast, add user to disabledFor array (dismiss)
        result = notifications.update_one(
            {"_id": ObjectId(notification_id)},
            {"$addToSet": {"disabledFor": email}}
        )
    else:
        # For personal notifications, mark as read
        result = notifications.update_one(
            {"_id": ObjectId(notification_id), "email": email},
            {"$set": {"isRead": True}}
        )

    if result.matched_count == 0:
        raise HTTPException(404, "Notification not found")

    return {"message": "Notification marked as read"}


# -------------------------
# MARK ALL AS READ
# -------------------------
@router.post("/read-all")
def mark_all_as_read(user=Depends(student_auth)):
    email = user.get("email")
    
    notifications.update_many(
        {"email": email, "isRead": False},
        {"$set": {"isRead": True}}
    )
    
    return {"message": "All notifications marked as read"}


# -------------------------
# DELETE NOTIFICATION
# -------------------------
@router.delete("/{notification_id}")
def delete_notification(notification_id: str, user=Depends(student_auth)):
    email = user.get("email")
    
    result = notifications.delete_one(
        {"_id": ObjectId(notification_id), "email": email}
    )
    
    if result.deleted_count == 0:
        raise HTTPException(404, "Notification not found")
    
    return {"message": "Notification deleted"}


# -------------------------
# CDC MEMBER: SEND BULK NOTIFICATION
# -------------------------
@router.post("/broadcast")
def broadcast_notification(data: dict, cdc_member=Depends(require_cdc_member)):
    """Send notification to multiple users based on criteria"""
    from shared.core.database import profiles
    
    title = data.get("title")
    message = data.get("message")
    notification_type = data.get("type", "info")
    target = data.get("target", "all")  # all, branch, year
    
    # Get target emails
    query = {}
    if target != "all":
        if "branch" in data:
            query["branch"] = data["branch"]
        if "year" in data:
            query["year"] = data["year"]
    
    target_profiles = profiles.find(query)
    emails = [p.get("email") for p in target_profiles if p.get("email")]
    
    # Create notifications
    notification_docs = [
        {
            "email": email,
            "title": title,
            "message": message,
            "type": notification_type,
            "category": "announcement",
            "isRead": False,
            "createdAt": datetime.utcnow(),
            "relatedId": None,
            "actionUrl": None
        }
        for email in emails
    ]
    
    if notification_docs:
        notifications.insert_many(notification_docs)
    
    return {"message": f"Notification sent to {len(emails)} students"}