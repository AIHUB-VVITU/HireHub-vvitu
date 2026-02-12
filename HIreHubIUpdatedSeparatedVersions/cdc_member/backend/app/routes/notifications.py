from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from app.models.job_notification import (
    JobNotificationCreate,
    JobNotificationUpdate,
    JobNotificationResponse,
    PostUpdateRequest,
    SendNotificationRequest,
    UpdateItem
)
from app.models.application import ApplicationResponse
from app.middleware.auth_middleware import get_current_user
from app.database import get_db
from bson import ObjectId
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/cdc/notifications", tags=["Job Notifications"])


def notification_helper(notification: dict) -> dict:
    """Convert MongoDB notification document to response format"""
    notification["id"] = str(notification["_id"])
    del notification["_id"]
    return notification


@router.get("", response_model=dict)
async def get_all_notifications(
    status: Optional[str] = Query(None, description="Filter by status: Active, Closed, Draft"),
    search: Optional[str] = Query(None, description="Search in company or jobRole"),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get all job notifications with filtering and pagination
    Protected route - requires authentication
    """
    # Build query
    query = {}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"company": {"$regex": search, "$options": "i"}},
            {"jobRole": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}}
        ]
    
    # Get total count
    total = await db.job_notifications.count_documents(query)
    
    # Get paginated results
    skip = (page - 1) * limit
    notifications = await db.job_notifications.find(query)\
        .sort("createdAt", -1)\
        .skip(skip)\
        .limit(limit)\
        .to_list(length=limit)
    
    # Convert to response format
    notifications = [notification_helper(n) for n in notifications]
    
    return {
        "success": True,
        "data": {
            "notifications": notifications,
            "pagination": {
                "total": total,
                "page": page,
                "limit": limit,
                "pages": (total + limit - 1) // limit
            }
        }
    }


@router.get("/{notification_id}", response_model=dict)
async def get_notification_by_id(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get single job notification by ID
    Protected route - requires authentication
    """
    try:
        notification = await db.job_notifications.find_one({"_id": ObjectId(notification_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    
    if not notification:
        raise HTTPException(status_code=404, detail="Job notification not found")
    
    return {
        "success": True,
        "data": notification_helper(notification)
    }


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_notification(
    notification_data: JobNotificationCreate,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Create new job notification
    Protected route - requires authentication
    """
    # Create notification document
    notification_doc = notification_data.model_dump()
    notification_doc.update({
        "cdcMemberId": str(current_user["_id"]),
        "applicants": 0,
        "postedDate": datetime.now(),
        "createdAt": datetime.now(),
        "updatedAt": datetime.now(),
        "updates": []
    })
    
    # Insert into database
    result = await db.job_notifications.insert_one(notification_doc)
    
    # Get created notification
    created_notification = await db.job_notifications.find_one({"_id": result.inserted_id})
    
    return {
        "success": True,
        "data": notification_helper(created_notification),
        "message": "Job notification created successfully"
    }


@router.put("/{notification_id}", response_model=dict)
async def update_notification(
    notification_id: str,
    notification_data: JobNotificationUpdate,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Update existing job notification
    Protected route - requires authentication
    """
    try:
        obj_id = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    
    # Check if notification exists
    existing = await db.job_notifications.find_one({"_id": obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Job notification not found")
    
    # Prepare update data (exclude None values)
    update_data = {k: v for k, v in notification_data.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    update_data["updatedAt"] = datetime.now()
    
    # Update in database
    await db.job_notifications.update_one(
        {"_id": obj_id},
        {"$set": update_data}
    )
    
    # Get updated notification
    updated_notification = await db.job_notifications.find_one({"_id": obj_id})
    
    return {
        "success": True,
        "data": notification_helper(updated_notification),
        "message": "Job notification updated successfully"
    }


@router.delete("/{notification_id}", response_model=dict)
async def delete_notification(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Delete job notification
    Protected route - requires authentication
    """
    try:
        obj_id = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    
    # Check if notification exists
    existing = await db.job_notifications.find_one({"_id": obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Job notification not found")
    
    # Delete notification
    await db.job_notifications.delete_one({"_id": obj_id})
    
    # Also delete associated applications
    await db.applications.delete_many({"notificationId": notification_id})
    
    return {
        "success": True,
        "message": "Job notification deleted successfully"
    }


@router.post("/{notification_id}/updates", response_model=dict)
async def post_update(
    notification_id: str,
    update_data: PostUpdateRequest,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Post an update/announcement to a job notification
    Protected route - requires authentication
    """
    try:
        obj_id = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    
    # Check if notification exists
    existing = await db.job_notifications.find_one({"_id": obj_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Job notification not found")
    
    # Create update item
    update_item = {
        "_id": str(uuid.uuid4()),
        "title": update_data.title,
        "description": update_data.description,
        "postedBy": current_user["name"],
        "type": update_data.type,
        "timestamp": datetime.now()
    }
    
    # Add update to notification
    await db.job_notifications.update_one(
        {"_id": obj_id},
        {
            "$push": {"updates": update_item},
            "$set": {"updatedAt": datetime.now()}
        }
    )
    
    # Get updated notification
    updated_notification = await db.job_notifications.find_one({"_id": obj_id})
    
    return {
        "success": True,
        "data": notification_helper(updated_notification),
        "message": "Update posted successfully"
    }


@router.post("/{notification_id}/send", response_model=dict)
async def send_notification_to_students(
    notification_id: str,
    email_data: SendNotificationRequest,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Send email notification to students
    Protected route - requires authentication
    
    Note: This is a placeholder. Actual email sending would require SMTP configuration.
    """
    try:
        obj_id = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    
    # Check if notification exists
    notification = await db.job_notifications.find_one({"_id": obj_id})
    if not notification:
        raise HTTPException(status_code=404, detail="Job notification not found")
    
    # TODO: Implement actual email sending logic
    # For now, just return success
    
    recipient_count = 0
    if email_data.recipientType == "all":
        # Count all students
        recipient_count = await db.students.count_documents({})
    elif email_data.recipientType == "applied":
        # Count students who applied
        recipient_count = await db.applications.count_documents({"notificationId": notification_id})
    elif email_data.recipientType == "eligible":
        # Count eligible students (simplified - would need eligibility logic)
        recipient_count = await db.students.count_documents({})
    
    return {
        "success": True,
        "message": f"Notification sent to {recipient_count} students",
        "data": {
            "recipientType": email_data.recipientType,
            "recipientCount": recipient_count,
            "subject": email_data.subject
        }
    }


@router.get("/{notification_id}/applicants", response_model=dict)
async def get_notification_applicants(
    notification_id: str,
    status: Optional[str] = Query(None, description="Filter by status"),
    search: Optional[str] = Query(None, description="Search by name or roll number"),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get list of applicants for a job notification
    Protected route - requires authentication
    """
    try:
        obj_id = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID format")
    
    # Check if notification exists
    notification = await db.job_notifications.find_one({"_id": obj_id})
    if not notification:
        raise HTTPException(status_code=404, detail="Job notification not found")
    
    # Build query
    query = {"notificationId": notification_id}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"studentName": {"$regex": search, "$options": "i"}},
            {"rollNo": {"$regex": search, "$options": "i"}}
        ]
    
    # Get applicants
    applicants = await db.applications.find(query).sort("appliedDate", -1).to_list(length=None)
    
    # Convert to response format
    for app in applicants:
        app["id"] = str(app["_id"])
        del app["_id"]
    
    return {
        "success": True,
        "data": {
            "applicants": applicants,
            "total": len(applicants)
        }
    }
