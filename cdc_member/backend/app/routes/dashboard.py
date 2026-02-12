from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.models.dashboard import (
    DashboardStats,
    NotificationSummary,
    DeadlineItem,
    ActivityItem,
    ApplicationSummary
)
from app.middleware.auth_middleware import get_current_user
from app.database import get_db
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/cdc/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=dict)
async def get_dashboard_stats(
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get dashboard statistics
    Protected route - requires authentication
    """
    # Count notifications by status
    total_notifications = await db.job_notifications.count_documents({})
    active_notifications = await db.job_notifications.count_documents({"status": "Active"})
    closed_notifications = await db.job_notifications.count_documents({"status": "Closed"})
    draft_notifications = await db.job_notifications.count_documents({"status": "Draft"})
    
    # Count applications by status
    total_applications = await db.applications.count_documents({})
    pending_applications = await db.applications.count_documents({"status": "pending"})
    shortlisted_applications = await db.applications.count_documents({"status": "shortlisted"})
    selected_applications = await db.applications.count_documents({"status": "selected"})
    
    stats = DashboardStats(
        totalNotifications=total_notifications,
        activeNotifications=active_notifications,
        closedNotifications=closed_notifications,
        draftNotifications=draft_notifications,
        totalApplications=total_applications,
        pendingApplications=pending_applications,
        shortlistedApplications=shortlisted_applications,
        selectedApplications=selected_applications
    )
    
    return {
        "success": True,
        "data": stats.model_dump()
    }


@router.get("/recent-notifications", response_model=dict)
async def get_recent_notifications(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get recent job notifications
    Protected route - requires authentication
    """
    notifications = await db.job_notifications.find()\
        .sort("createdAt", -1)\
        .limit(limit)\
        .to_list(length=limit)
    
    # Convert to response format
    result = []
    for n in notifications:
        result.append(NotificationSummary(
            id=str(n["_id"]),
            company=n["company"],
            jobRole=n["jobRole"],
            location=n.get("location"),
            salaryRange=n.get("salaryRange"),
            status=n["status"],
            applicants=n.get("applicants", 0),
            applicationDeadline=n["applicationDeadline"],
            postedDate=n.get("postedDate", n["createdAt"])
        ))
    
    return {
        "success": True,
        "data": result
    }


@router.get("/upcoming-deadlines", response_model=dict)
async def get_upcoming_deadlines(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get upcoming application deadlines
    Protected route - requires authentication
    """
    now = datetime.now()
    
    # Get notifications with future deadlines, sorted by deadline
    notifications = await db.job_notifications.find({
        "applicationDeadline": {"$gte": now},
        "status": "Active"
    })\
        .sort("applicationDeadline", 1)\
        .limit(limit)\
        .to_list(length=limit)
    
    # Convert to response format
    result = []
    for n in notifications:
        deadline = n["applicationDeadline"]
        days_remaining = (deadline - now).days
        
        result.append(DeadlineItem(
            id=str(n["_id"]),
            company=n["company"],
            jobRole=n["jobRole"],
            applicationDeadline=deadline,
            status=n["status"],
            applicants=n.get("applicants", 0),
            daysRemaining=days_remaining
        ))
    
    return {
        "success": True,
        "data": result
    }


@router.get("/recent-activity", response_model=dict)
async def get_recent_activity(
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get recent activity timeline
    Protected route - requires authentication
    """
    activities = []
    
    # Get recent notifications (last 7 days)
    seven_days_ago = datetime.now() - timedelta(days=7)
    recent_notifications = await db.job_notifications.find({
        "createdAt": {"$gte": seven_days_ago}
    }).sort("createdAt", -1).limit(limit).to_list(length=limit)
    
    for n in recent_notifications:
        activities.append(ActivityItem(
            id=str(n["_id"]),
            type="notification_created",
            title=f"New Placement Drive: {n['jobRole']}",
            description=f"{n['company']} - Posted by {n.get('cdcMember', 'CDC Team')}",
            timestamp=n["createdAt"],
            metadata={
                "company": n["company"],
                "jobRole": n["jobRole"]
            }
        ))
    
    # Get recent applications (last 7 days)
    recent_applications = await db.applications.find({
        "appliedDate": {"$gte": seven_days_ago}
    }).sort("appliedDate", -1).limit(limit).to_list(length=limit)
    
    for app in recent_applications:
        activities.append(ActivityItem(
            id=str(app["_id"]),
            type="application_received",
            title=f"New Application from {app['studentName']}",
            description=f"Roll No: {app['rollNo']} - Status: {app['status']}",
            timestamp=app["appliedDate"],
            metadata={
                "studentName": app["studentName"],
                "rollNo": app["rollNo"],
                "status": app["status"]
            }
        ))
    
    # Sort all activities by timestamp
    activities.sort(key=lambda x: x.timestamp, reverse=True)
    activities = activities[:limit]
    
    return {
        "success": True,
        "data": [act.model_dump() for act in activities]
    }


@router.get("/recent-applications", response_model=dict)
async def get_recent_applications(
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Get recent student applications
    Protected route - requires authentication
    """
    applications = await db.applications.find()\
        .sort("appliedDate", -1)\
        .limit(limit)\
        .to_list(length=limit)
    
    # Get notification details for each application
    result = []
    for app in applications:
        # Get notification details
        notification = await db.job_notifications.find_one({"_id": app["notificationId"]})
        
        if notification:
            result.append(ApplicationSummary(
                id=str(app["_id"]),
                studentName=app["studentName"],
                rollNo=app["rollNo"],
                jobRole=notification["jobRole"],
                company=notification["company"],
                status=app["status"],
                appliedDate=app["appliedDate"]
            ))
    
    return {
        "success": True,
        "data": [app.model_dump() for app in result]
    }
