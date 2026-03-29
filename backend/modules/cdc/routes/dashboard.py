from fastapi import APIRouter, Depends, Query, HTTPException
from typing import Optional
from ..models.dashboard import (
    DashboardStats,
    NotificationSummary,
    DeadlineItem,
    ActivityItem,
    ApplicationSummary
)
from shared.middleware.auth import require_cdc_member
from shared.core.database import drives, applications, users, profiles
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/cdc/dashboard", tags=["CDC Dashboard"])

ACTIVE_STATUSES = ["active", "Active"]
CLOSED_STATUSES = ["closed", "Closed"]
DRAFT_STATUSES = ["draft", "Draft"]


@router.get("/stats", response_model=dict)
def get_dashboard_stats(current_user: dict = Depends(require_cdc_member)):
    """
    Get dashboard statistics
    Protected route - requires authentication
    """
    # Count drives by status (using lowercase as per drives schema)
    total_notifications = drives.count_documents({})
    active_notifications = drives.count_documents({"status": {"$in": ACTIVE_STATUSES}})
    closed_notifications = drives.count_documents({"status": {"$in": CLOSED_STATUSES}})
    draft_notifications = drives.count_documents({"status": {"$in": DRAFT_STATUSES}})
    
    # Count applications by status
    total_applications = applications.count_documents({})
    pending_applications = applications.count_documents({"status": "pending"})
    shortlisted_applications = applications.count_documents({"status": "shortlisted"})
    selected_applications = applications.count_documents({"status": "selected"})
    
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
def get_recent_notifications(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(require_cdc_member)
):
    """
    Get recent job notifications
    Protected route - requires authentication
    """
    notifications_list = list(drives.find()\
        .sort("postedDate", -1)\
        .limit(limit))
    
    # Convert to response format
    result = []
    for n in notifications_list:
        # Use applicantCount from drives schema
        applicants_count = n.get("applicantCount", 0)
            
        result.append(NotificationSummary(
            id=str(n["_id"]),
            company=n["company"],
            jobRole=n.get("role", ""),
            location=n.get("location", [""])[0] if isinstance(n.get("location"), list) and n.get("location") else "",
            salaryRange=f"{n.get('ctc', 0)} LPA" if n.get("ctc") else "",
            status=n.get("status", "Active").capitalize(),
            applicants=applicants_count,
            applicationDeadline=n.get("deadline"),
            postedDate=n.get("postedDate") or n.get("createdAt") or datetime.utcnow()
        ))
    
    return {
        "success": True,
        "data": result
    }


@router.get("/upcoming-deadlines", response_model=dict)
def get_upcoming_deadlines(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(require_cdc_member)
):
    """
    Get upcoming application deadlines
    Protected route - requires authentication
    """
    # Make timezone-aware datetime for comparison
    from datetime import timezone
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    
    # Get drives with future deadlines, sorted by deadline
    notifications_list = list(drives.find({
        "deadline": {"$gte": now},
        "status": {"$in": ACTIVE_STATUSES}
    })\
        .sort("deadline", 1)\
        .limit(limit))
    
    # Convert to response format
    result = []
    for n in notifications_list:
        deadline = n["deadline"]
        # Remove timezone info from deadline if present
        if hasattr(deadline, 'tzinfo') and deadline.tzinfo is not None:
            deadline = deadline.replace(tzinfo=None)
        days_remaining = (deadline - datetime.now()).days
        
        # Use applicantCount from drives schema
        applicants_count = n.get("applicantCount", 0)
        
        result.append(DeadlineItem(
            id=str(n["_id"]),
            company=n["company"],
            jobRole=n.get("role", ""),
            applicationDeadline=deadline,
            status=n.get("status", "Active").capitalize(),
            applicants=applicants_count,
            daysRemaining=days_remaining
        ))
    
    return {
        "success": True,
        "data": result
    }


@router.get("/recent-activity", response_model=dict)
def get_recent_activity(
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(require_cdc_member)
):
    """
    Get recent activity timeline
    Protected route - requires authentication
    """
    activities = []
    
    # Get recent drives (last 7 days)
    seven_days_ago = datetime.now() - timedelta(days=7)
    recent_notifications = list(drives.find({
        "$or": [
            {"createdAt": {"$gte": seven_days_ago}},
            {"postedDate": {"$gte": seven_days_ago}}
        ]
    }).sort("postedDate", -1).limit(limit))
    
    for n in recent_notifications:
        activities.append(ActivityItem(
            id=str(n["_id"]),
            type="notification_created",
            title=f"New Placement Drive: {n.get('role', 'Position')}",
            description=f"{n['company']} - Posted by {n.get('createdBy', 'CDC Team')}",
            timestamp=n.get("createdAt") or n.get("postedDate") or datetime.utcnow(),
            jobRole=n.get("role"),
            company=n.get("company"),
            notificationId=str(n["_id"]),
            metadata={
                "company": n["company"],
                "jobRole": n.get("role", "")
            }
        ))
    
    # Get recent applications (last 7 days)
    recent_applications = list(applications.find({
        "appliedDate": {"$gte": seven_days_ago}
    }).sort("appliedDate", -1).limit(limit))
    
    for app in recent_applications:
        # Try to get drive details
        drive_id_str = app.get("driveId")
        drive = None
        if drive_id_str:
            try:
                from bson import ObjectId
                drive = drives.find_one({"_id": ObjectId(drive_id_str)})
            except:
                pass
        
        activities.append(ActivityItem(
            id=str(app["_id"]),
            type="application_received",
            title=f"New Application from {app.get('studentName', 'Unknown')}",
            description=f"Roll No: {app.get('rollNo', 'N/A')} - Status: {app.get('status', 'pending')}",
            timestamp=app["appliedDate"],
            jobRole=drive.get("role") if drive else app.get("jobRole", "N/A"),
            company=drive.get("company") if drive else app.get("company", "N/A"),
            notificationId=str(drive_id_str) if drive_id_str else None,
            metadata={
                "studentName": app.get("studentName"),
                "rollNo": app.get("rollNo"),
                "status": app.get("status")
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
def get_recent_applications(
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(require_cdc_member)
):
    """
    Get recent student applications
    Protected route - requires authentication
    """
    try:
        applications_list = list(applications.find()\
            .sort("appliedDate", -1)\
            .limit(limit))
        
        print(f"[DEBUG] Found {len(applications_list)} recent applications")
        
        # Get drive details for each application
        result = []
        for app in applications_list:
            try:
                # Applications have driveId (as string)
                drive_id_str = app.get("driveId")
                
                if not drive_id_str:
                    print(f"[DEBUG] Application {app.get('_id')} has no driveId")
                    continue
                
                print(f"[DEBUG] Looking for drive with ID: {drive_id_str}")
                    
                # Try to find the drive - driveId is stored as string
                from bson import ObjectId
                drive = None
                
                # Try as ObjectId first
                if ObjectId.is_valid(drive_id_str):
                    drive = drives.find_one({"_id": ObjectId(drive_id_str)})
                
                # If not found, try as string (in case it's stored differently)
                if not drive:
                    drive = drives.find_one({"_id": drive_id_str})
                
                if drive:
                    print(f"[DEBUG] Found drive: {drive.get('company')} - {drive.get('role')}")
                    result.append(ApplicationSummary(
                        id=str(app["_id"]),
                        studentName=app.get("studentName", "Unknown"),
                        rollNo=app.get("rollNo", "N/A"),
                        jobRole=drive.get("role", "N/A"),
                        company=drive.get("company", "N/A"),
                        status=app.get("status", "pending"),
                        appliedDate=app.get("appliedDate") or app.get("createdAt") or datetime.utcnow()
                    ))
                else:
                    print(f"[DEBUG] Drive not found for ID: {drive_id_str}")
            except Exception as e:
                print(f"[ERROR] Failed to process application {app.get('_id', 'Unknown')}: {str(e)}")
                import traceback
                traceback.print_exc()
                continue
        
        print(f"[DEBUG] Returning {len(result)} applications with drive details")
        
        return {
            "success": True,
            "data": [app.model_dump() for app in result]
        }
    except Exception as e:
        print(f"[ERROR] get_recent_applications failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch recent applications: {str(e)}")
