"""
Parent Notifications Routes
Handles parent notifications about child's placement activities
"""
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from typing import Optional
import re

from shared.middleware.auth import require_parent
from shared.core.database import db, users, profiles

router = APIRouter(prefix="/api/parent")


def build_email_match_query(email: str):
    normalized = str(email or "").strip().lower()
    if not normalized:
        return {"email": "__missing__"}
    return {
        "$or": [
            {"email": normalized},
            {"email": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}}
        ]
    }


def resolve_parent_context(current_user: dict):
    parent_user = None

    parent_id = current_user.get("sub")
    parent_email = str(current_user.get("email") or "").strip().lower()

    if parent_id:
        try:
            parent_user = users.find_one({"_id": ObjectId(parent_id), "role": "parent"})
        except Exception:
            parent_user = None

    if not parent_user and parent_email:
        parent_user = users.find_one({**build_email_match_query(parent_email), "role": "parent"})

    child_email = str(current_user.get("childEmail") or "").strip().lower()
    if not child_email and parent_user:
        child_email = str(parent_user.get("childEmail") or "").strip().lower()

    return parent_user, child_email


def resolve_counselor_user(counselor_ref):
    if not counselor_ref:
        return None

    if isinstance(counselor_ref, ObjectId):
        return users.find_one({"_id": counselor_ref, "role": "counselor"})

    if isinstance(counselor_ref, str):
        value = counselor_ref.strip()
        if not value:
            return None

        try:
            by_id = users.find_one({"_id": ObjectId(value), "role": "counselor"})
            if by_id:
                return by_id
        except Exception:
            pass

        return users.find_one({**build_email_match_query(value), "role": "counselor"})

    return None


def pick_best_counselor(student_profile: dict):
    student_branch = str(student_profile.get("branch") or student_profile.get("department") or "").strip()
    scoped_query = {"role": "counselor"}
    if student_branch:
        scoped_query["$or"] = [
            {"department": student_branch},
            {"branch": student_branch},
        ]

    counselors = list(users.find(scoped_query))
    active_counselors = [c for c in counselors if c.get("isActive", True)]
    if active_counselors:
        counselors = active_counselors
    if not counselors:
        counselors = list(users.find({"role": "counselor"}))
        active_fallback = [c for c in counselors if c.get("isActive", True)]
        if active_fallback:
            counselors = active_fallback
    if not counselors:
        return None

    def assigned_count(c):
        assigned = c.get("assignedStudents")
        return len(assigned) if isinstance(assigned, list) else 0

    counselors.sort(key=assigned_count)
    return counselors[0]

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
        parent_user, child_email = resolve_parent_context(current_user)
        if not parent_user:
            return {
                "success": False,
                "notifications": [],
                "unreadCount": 0,
                "total": 0,
                "message": "Parent not found"
            }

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
                build_email_match_query(child_email)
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
                **build_email_match_query(child_email),
                "isRead": False
            })
            total = db.notifications.count_documents(build_email_match_query(child_email))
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
        parent_user, child_email = resolve_parent_context(current_user)
        if not parent_user:
            return {
                "success": False,
                "counselor": None,
                "message": "Parent not found"
            }

        if not child_email:
            return {
                "success": True,
                "counselor": None,
                "message": "No child linked to this parent account"
            }

        # Get student profile to find counselor
        student_profile = profiles.find_one(build_email_match_query(child_email))
        if not student_profile:
            return {
                "success": True,
                "counselor": None,
                "message": "No student profile found for child"
            }

        counselor_user = resolve_counselor_user(student_profile.get("counselorId"))

        # Fallback support for legacy profile linkage by counselor email
        if not counselor_user:
            counselor_user = resolve_counselor_user(student_profile.get("counselorEmail"))

        # Auto-map a counselor if missing/invalid, so parent can contact one
        if not counselor_user:
            chosen = pick_best_counselor(student_profile)
            if chosen:
                counselor_user = chosen
                profiles.update_one(
                    {"_id": student_profile["_id"]},
                    {
                        "$set": {
                            "counselorId": str(chosen.get("_id")),
                            "counselorEmail": chosen.get("email", "")
                        }
                    }
                )
                users.update_one(
                    {"_id": chosen.get("_id")},
                    {"$addToSet": {"assignedStudents": child_email}}
                )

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
                "name": (
                    counselor_user.get("displayName")
                    or counselor_user.get("name")
                    or f"{counselor_user.get('firstName', '')} {counselor_user.get('lastName', '')}".strip()
                    or "Counselor"
                ),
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
        parent_user, child_email = resolve_parent_context(current_user)
        if not parent_user:
            raise HTTPException(status_code=404, detail="Parent not found")

        if not child_email:
            raise HTTPException(status_code=400, detail="No child linked to this parent account")

        # Update notification
        result = db.notifications.update_one(
            {
                "_id": ObjectId(notification_id),
                **build_email_match_query(child_email)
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
        parent_user, child_email = resolve_parent_context(current_user)
        if not parent_user:
            raise HTTPException(status_code=404, detail="Parent not found")

        if not child_email:
            raise HTTPException(status_code=400, detail="No child linked to this parent account")

        # Delete notification
        result = db.notifications.delete_one({
            "_id": ObjectId(notification_id),
            **build_email_match_query(child_email)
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
        parent_user, child_email = resolve_parent_context(current_user)
        if not parent_user:
            raise HTTPException(status_code=404, detail="Parent not found")

        if not child_email:
            raise HTTPException(status_code=400, detail="No child linked to this parent account")

        # Update all unread notifications
        result = db.notifications.update_many(
            {**build_email_match_query(child_email), "isRead": False},
            {"$set": {"isRead": True, "readAt": datetime.utcnow()}}
        )

        return {
            "success": True,
            "message": f"Marked {result.modified_count} notifications as read"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
