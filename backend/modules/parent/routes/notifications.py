"""
Parent Notifications Routes
Handles parent notifications about child's placement activities
"""
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from typing import Optional

from shared.middleware.auth import require_parent
from shared.core.database import db, users, profiles

router = APIRouter(prefix="/api/parent")

@router.get("/notifications")
async def get_parent_notifications(
    current_user: dict = Depends(require_parent),
    limit: int = 50,
    skip: int = 0
):
    """
    Get notifications for parent
    Shows placement updates related to their child
    """
    try:
        parent_email = current_user.get("sub")

        # Get parent's child email from user record
        parent_user = users.find_one({"email": parent_email})
        if not parent_user:
            return {
                "success": False,
                "notifications": [],
                "unreadCount": 0,
                "total": 0,
                "message": "Parent not found"
            }

        child_email = parent_user.get("childEmail")
        if not child_email:
            return {
                "success": False,
                "notifications": [],
                "unreadCount": 0,
                "total": 0,
                "message": "No child linked to this parent account"
            }

        # Get notifications for this child
        try:
            notifications = list(db.notifications.find(
                {"email": child_email}
            ).sort("createdAt", -1).skip(skip).limit(limit))
        except Exception as query_err:
            print(f"[NOTIFICATION QUERY ERROR] {query_err}")
            notifications = []

        notifications_list = []
        for notif in notifications:
            try:
                notifications_list.append({
                    "id": str(notif.get("_id")),
                    "title": notif.get("title", ""),
                    "message": notif.get("message", ""),
                    "type": notif.get("type", "info"),
                    "category": notif.get("category", ""),
                    "isRead": notif.get("isRead", False),
                    "driveName": notif.get("driveName", ""),
                    "driveId": notif.get("driveId", ""),
                    "createdAt": notif.get("createdAt"),
                    "action": notif.get("action", ""),
                    "actionUrl": notif.get("actionUrl", "")
                })
            except Exception as item_err:
                print(f"[NOTIFICATION ITEM ERROR] {item_err}")
                continue

        # Get unread count
        try:
            unread_count = db.notifications.count_documents({
                "email": child_email,
                "isRead": False
            })
            total = db.notifications.count_documents({"email": child_email})
        except Exception as count_err:
            print(f"[NOTIFICATION COUNT ERROR] {count_err}")
            unread_count = 0
            total = 0

        return {
            "success": True,
            "notifications": notifications_list,
            "unreadCount": unread_count,
            "total": total
        }
    except Exception as e:
        import traceback
        print(f"[PARENT NOTIFICATIONS ERROR] {str(e)}")
        traceback.print_exc()
        return {
            "success": False,
            "notifications": [],
            "unreadCount": 0,
            "total": 0,
            "message": "Failed to fetch notifications"
        }

@router.get("/counselor")
async def get_child_counselor(
    current_user: dict = Depends(require_parent)
):
    """
    Get counselor assigned to parent's child
    Returns counselor contact information
    """
    try:
        parent_email = current_user.get("sub")

        # Get parent's child email
        parent_user = users.find_one({"email": parent_email})
        if not parent_user:
            return {
                "success": False,
                "counselor": None,
                "message": "Parent not found"
            }

        child_email = parent_user.get("childEmail")
        if not child_email:
            return {
                "success": True,
                "counselor": None,
                "message": "No child linked to this parent account"
            }

        # Get student profile to find counselor
        student_profile = profiles.find_one({"email": child_email})
        if not student_profile:
            return {
                "success": True,
                "counselor": None,
                "message": "No student profile found for child"
            }

        counselor_id = student_profile.get("counselorId")
        if not counselor_id:
            return {
                "success": True,
                "counselor": None,
                "message": "No counselor assigned yet"
            }

        # Get counselor user record
        # Handle both string and ObjectId formats
        counselor_user = None
        try:
            if isinstance(counselor_id, str) and counselor_id.strip():
                counselor_user = users.find_one({"_id": ObjectId(counselor_id)})
            elif not isinstance(counselor_id, str):
                counselor_user = users.find_one({"_id": counselor_id})
        except Exception as lookup_error:
            # If ObjectId conversion fails, try to find by counselor id as string
            try:
                counselor_user = users.find_one({"email": counselor_id}) if isinstance(counselor_id, str) else None
            except:
                counselor_user = None

        if not counselor_user:
            return {
                "success": True,
                "counselor": None,
                "message": "Counselor not found"
            }

        return {
            "success": True,
            "counselor": {
                "id": str(counselor_user.get("_id")),
                "name": counselor_user.get("displayName") or counselor_user.get("name", ""),
                "email": counselor_user.get("email", ""),
                "phone": counselor_user.get("phone", ""),
                "role": counselor_user.get("role", ""),
                "department": counselor_user.get("department", ""),
                "designation": counselor_user.get("designation", ""),
                "isActive": counselor_user.get("isActive", True)
            }
        }
    except Exception as e:
        import traceback
        # Log the error for debugging
        print(f"[PARENT COUNSELOR ERROR] {str(e)}")
        traceback.print_exc()
        return {
            "success": False,
            "counselor": None,
            "message": "Failed to retrieve counselor information"
        }

@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(require_parent)
):
    """
    Mark a notification as read
    """
    try:
        parent_email = current_user.get("sub")

        # Verify parent's child owns this notification
        parent_user = users.find_one({"email": parent_email})
        if not parent_user:
            raise HTTPException(status_code=404, detail="Parent not found")

        child_email = parent_user.get("childEmail")

        # Update notification
        result = db.notifications.update_one(
            {
                "_id": ObjectId(notification_id),
                "email": child_email
            },
            {"$set": {"isRead": True, "readAt": datetime.utcnow()}}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Notification not found")

        return {"success": True, "message": "Notification marked as read"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/notifications/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: dict = Depends(require_parent)
):
    """
    Delete a notification
    """
    try:
        parent_email = current_user.get("sub")

        # Verify parent's child owns this notification
        parent_user = users.find_one({"email": parent_email})
        if not parent_user:
            raise HTTPException(status_code=404, detail="Parent not found")

        child_email = parent_user.get("childEmail")

        # Delete notification
        result = db.notifications.delete_one({
            "_id": ObjectId(notification_id),
            "email": child_email
        })

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Notification not found")

        return {"success": True, "message": "Notification deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/notifications/mark-all-read")
async def mark_all_notifications_read(
    current_user: dict = Depends(require_parent)
):
    """
    Mark all notifications as read for parent's child
    """
    try:
        parent_email = current_user.get("sub")

        # Get parent's child email
        parent_user = users.find_one({"email": parent_email})
        if not parent_user:
            raise HTTPException(status_code=404, detail="Parent not found")

        child_email = parent_user.get("childEmail")

        # Update all unread notifications
        result = db.notifications.update_many(
            {"email": child_email, "isRead": False},
            {"$set": {"isRead": True, "readAt": datetime.utcnow()}}
        )

        return {
            "success": True,
            "message": f"Marked {result.modified_count} notifications as read"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
