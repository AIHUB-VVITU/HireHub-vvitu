"""
CDC Dashboard Routes
Provides dashboard statistics, recent data, and activity feeds.
Consumed by the frontend's dashboardService.js
"""

from fastapi import APIRouter
from datetime import datetime, timedelta
from core.database import db

router = APIRouter(tags=["CDC Dashboard"])

# Collections
cdc_notifications = db.cdc_notifications
cdc_applicants = db.cdc_applicants


@router.get("/dashboard/stats")
def get_dashboard_stats():
    """Get aggregate statistics for the CDC dashboard"""
    total = cdc_notifications.count_documents({})
    active = cdc_notifications.count_documents({"status": "Active"})
    closed = cdc_notifications.count_documents({"status": "Closed"})
    total_applications = cdc_applicants.count_documents({})

    return {
        "totalNotifications": total,
        "activeNotifications": active,
        "closedNotifications": closed,
        "totalApplications": total_applications,
    }


@router.get("/dashboard/recent-notifications")
def get_recent_notifications(limit: int = 3):
    """Get the most recent job notifications"""
    results = cdc_notifications.find().sort("createdAt", -1).limit(limit)
    notifications = []
    for n in results:
        notifications.append({
            "id": str(n["_id"]),
            "jobRole": n.get("jobRole", ""),
            "company": n.get("company", ""),
            "location": n.get("location", ""),
            "salaryRange": n.get("salaryRange", ""),
            "status": n.get("status", "Active"),
            "applicants": n.get("applicantCount", 0),
            "createdAt": n.get("createdAt"),
        })
    return notifications


@router.get("/dashboard/upcoming-deadlines")
def get_upcoming_deadlines(limit: int = 5):
    """Get notifications with upcoming deadlines"""
    now = datetime.utcnow()
    results = cdc_notifications.find({
        "status": "Active",
        "applicationDeadline": {"$gte": now.isoformat()}
    }).sort("applicationDeadline", 1).limit(limit)

    deadlines = []
    for n in results:
        deadlines.append({
            "id": str(n["_id"]),
            "jobRole": n.get("jobRole", ""),
            "company": n.get("company", ""),
            "applicationDeadline": n.get("applicationDeadline"),
            "status": n.get("status", "Active"),
        })
    return deadlines


@router.get("/dashboard/recent-activity")
def get_recent_activity(limit: int = 8):
    """Get recent activity feed across all notifications"""
    # Aggregate recent updates from all notifications
    pipeline = [
        {"$unwind": {"path": "$updates", "preserveNullAndEmptyArrays": False}},
        {"$sort": {"updates.timestamp": -1}},
        {"$limit": limit},
        {"$project": {
            "notificationId": {"$toString": "$_id"},
            "jobRole": 1,
            "company": 1,
            "title": "$updates.title",
            "type": "$updates.type",
            "timestamp": "$updates.timestamp",
        }}
    ]

    try:
        results = list(cdc_notifications.aggregate(pipeline))
    except Exception:
        results = []

    activities = []
    for r in results:
        activities.append({
            "id": str(r.get("_id", "")),
            "notificationId": r.get("notificationId", ""),
            "jobRole": r.get("jobRole", ""),
            "company": r.get("company", ""),
            "title": r.get("title", ""),
            "type": r.get("type", "info"),
            "timestamp": r.get("timestamp"),
        })
    return activities


@router.get("/dashboard/recent-applications")
def get_recent_applications(limit: int = 8):
    """Get recent applications across all notifications"""
    results = cdc_applicants.find().sort("appliedAt", -1).limit(limit)

    applications = []
    for a in results:
        applications.append({
            "id": str(a["_id"]),
            "studentName": a.get("studentName", ""),
            "rollNo": a.get("rollNo", ""),
            "jobRole": a.get("jobRole", ""),
            "company": a.get("company", ""),
            "status": a.get("status", "applied"),
            "appliedAt": a.get("appliedAt"),
        })
    return applications
