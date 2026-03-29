from fastapi import APIRouter, Depends, Query, HTTPException
from typing import Optional
from ..models.director import (
    DashboardStats,
    NotificationSummary,
    DeadlineItem,
    ActivityItem,
    ApplicationSummary
)
from shared.middleware.auth import require_cdc_director
from shared.core.database import drives, applications, users, profiles
from datetime import datetime, timedelta
from bson import ObjectId

router = APIRouter(prefix="/api/director/dashboard", tags=["Director Dashboard"])

ACTIVE_STATUSES = ["active", "Active"]
CLOSED_STATUSES = ["closed", "Closed"]
DRAFT_STATUSES = ["draft", "Draft"]


@router.get("/stats", response_model=dict)
def get_dashboard_stats(current_user: dict = Depends(require_cdc_director)):
    """
    Get comprehensive dashboard statistics for CDC Director
    Protected route - requires director authentication
    """
    # ========================
    # DRIVE STATISTICS
    # ========================
    total_notifications = drives.count_documents({})
    active_notifications = drives.count_documents({"status": {"$in": ACTIVE_STATUSES}})
    closed_notifications = drives.count_documents({"status": {"$in": CLOSED_STATUSES}})
    draft_notifications = drives.count_documents({"status": {"$in": DRAFT_STATUSES}})
    
    # ========================
    # APPLICATION STATISTICS
    # ========================
    total_applications = applications.count_documents({})
    pending_applications = applications.count_documents({"status": "pending"})
    shortlisted_applications = applications.count_documents({"status": "shortlisted"})
    selected_applications = applications.count_documents({"status": "selected"})
    
    # ========================
    # STUDENT STATISTICS
    # ========================
    total_students = users.count_documents({"role": "student"})
    placed_students = applications.count_documents({"status": "selected"})
    active_students = users.count_documents({"role": "student", "isActive": True})
    
    # ========================
    # STAFF STATISTICS
    # ========================
    total_staff = users.count_documents({"role": "cdc_member"})
    active_staff = users.count_documents({"role": "cdc_member", "isActive": True})
    
    # ========================
    # PLACEMENT RATE
    # ========================
    placement_rate = (placed_students / total_students * 100) if total_students > 0 else 0.0
    
    stats = DashboardStats(
        # Drive stats
        totalNotifications=total_notifications,
        activeNotifications=active_notifications,
        closedNotifications=closed_notifications,
        draftNotifications=draft_notifications,
        
        # Application stats
        totalApplications=total_applications,
        pendingApplications=pending_applications,
        shortlistedApplications=shortlisted_applications,
        selectedApplications=selected_applications,
        
        # Student stats
        totalStudents=total_students,
        placedStudents=placed_students,
        activeStudents=active_students,
        
        # Staff stats
        totalStaff=total_staff,
        activeStaff=active_staff,
        
        # Placement rate
        placementRate=round(placement_rate, 2)
    )
    
    return {
        "success": True,
        "data": stats.model_dump()
    }


@router.get("/recent-notifications", response_model=dict)
def get_recent_notifications(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(require_cdc_director)
):
    """
    Get recent job notifications
    Protected route - requires director authentication
    """
    notifications_list = list(drives.find()\
        .sort("postedDate", -1)\
        .limit(limit))
    
    # Convert to response format
    result = []
    for n in notifications_list:
        # Count applicants for this drive
        applicants_count = applications.count_documents({"driveId": str(n["_id"])})
        
        # Convert datetime to string if needed
        deadline = n.get("deadline", "")
        if isinstance(deadline, datetime):
            deadline = deadline.isoformat()
        
        posted_date = n.get("postedDate", n.get("createdAt", ""))
        if isinstance(posted_date, datetime):
            posted_date = posted_date.isoformat()
            
        result.append(NotificationSummary(
            id=str(n["_id"]),
            company=n.get("company", "N/A"),
            jobRole=n.get("role", ""),
            location=n.get("location", [""])[0] if isinstance(n.get("location"), list) and n.get("location") else "",
            salaryRange=f"{n.get('ctc', 0)} LPA" if n.get("ctc") else "Not specified",
            status=n.get("status", "Active").capitalize(),
            applicants=applicants_count,
            applicationDeadline=deadline,
            postedDate=posted_date
        ).model_dump())
    
    return {
        "success": True,
        "data": result
    }


@router.get("/upcoming-deadlines", response_model=dict)
def get_upcoming_deadlines(
    limit: int = Query(5, ge=1, le=20),
    current_user: dict = Depends(require_cdc_director)
):
    """
    Get upcoming application deadlines
    Protected route - requires director authentication
    """
    # Find drives with future deadlines
    current_date = datetime.utcnow()
    
    drives_with_deadlines = list(drives.find({
        "deadline": {"$exists": True, "$ne": None},
        "status": {"$in": ACTIVE_STATUSES}
    }).sort("deadline", 1).limit(limit))
    
    result = []
    for drive in drives_with_deadlines:
        deadline_str = drive.get("deadline", "")
        try:
            # Parse deadline
            if isinstance(deadline_str, datetime):
                deadline_date = deadline_str
            else:
                deadline_date = datetime.fromisoformat(deadline_str.replace("Z", "+00:00"))
            
            # Calculate days left
            days_left = (deadline_date - current_date).days
            
            # Determine priority
            if days_left <= 2:
                priority = "high"
            elif days_left <= 5:
                priority = "medium"
            else:
                priority = "low"
            
            result.append(DeadlineItem(
                id=str(drive["_id"]),
                title=f"{drive.get('company', 'Company')} - {drive.get('role', 'Position')}",
                company=drive.get("company", "N/A"),
                deadline=deadline_str,
                daysLeft=days_left,
                priority=priority
            ).model_dump())
        except:
            # Skip if deadline parsing fails
            continue
    
    return {
        "success": True,
        "data": result
    }


@router.get("/recent-activity", response_model=dict)
def get_recent_activity(
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(require_cdc_director)
):
    """
    Get recent activity across the platform
    Protected route - requires director authentication
    """
    activities = []
    
    # Get recent applications
    recent_applications = list(applications.find()\
        .sort("appliedAt", -1)\
        .limit(limit // 2))
    
    for app in recent_applications:
        # Get student and drive details
        student = users.find_one({"_id": ObjectId(app.get("studentId"))})
        drive = drives.find_one({"_id": ObjectId(app.get("driveId"))})
        
        if student and drive:
            activities.append(ActivityItem(
                id=str(app["_id"]),
                type="application",
                description=f"{student.get('name', 'Student')} applied to {drive.get('company', 'Company')}",
                timestamp=app.get("appliedAt", datetime.utcnow()).isoformat() if isinstance(app.get("appliedAt"), datetime) else str(app.get("appliedAt", "")),
                user=student.get("name", "Student")
            ).model_dump())
    
    # Get recent drives
    recent_drives = list(drives.find()\
        .sort("postedDate", -1)\
        .limit(limit // 2))
    
    for drive in recent_drives:
        activities.append(ActivityItem(
            id=str(drive["_id"]),
            type="notification",
            description=f"New job notification posted: {drive.get('company', 'Company')} - {drive.get('role', 'Position')}",
            timestamp=(drive.get("createdAt") or drive.get("postedDate") or datetime.utcnow()).isoformat() if isinstance((drive.get("createdAt") or drive.get("postedDate") or datetime.utcnow()), datetime) else str((drive.get("createdAt") or drive.get("postedDate") or "")),
            user="CDC Team"
        ).model_dump())
    
    # Sort by timestamp
    activities.sort(key=lambda x: x["timestamp"], reverse=True)
    
    return {
        "success": True,
        "data": activities[:limit]
    }


@router.get("/recent-applications", response_model=dict)
def get_recent_applications(
    limit: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(require_cdc_director)
):
    """
    Get recent applications with student and drive details
    Protected route - requires director authentication
    """
    recent_apps = list(applications.find()\
        .sort("appliedAt", -1)\
        .limit(limit))
    
    result = []
    for app in recent_apps:
        # Get student details
        student = users.find_one({"_id": ObjectId(app.get("studentId"))})
        drive = drives.find_one({"_id": ObjectId(app.get("driveId"))})
        
        if student and drive:
            result.append(ApplicationSummary(
                id=str(app["_id"]),
                studentName=student.get("name", "N/A"),
                company=drive.get("company", "N/A"),
                jobRole=drive.get("role", "N/A"),
                status=app.get("status", "pending").capitalize(),
                appliedDate=app.get("appliedAt", datetime.utcnow()).isoformat() if isinstance(app.get("appliedAt"), datetime) else str(app.get("appliedAt", "")),
                studentId=str(app.get("studentId", "")),
                driveId=str(app.get("driveId", ""))
            ).model_dump())
    
    return {
        "success": True,
        "data": result
    }


@router.get("/overview", response_model=dict)
def get_dashboard_overview(current_user: dict = Depends(require_cdc_director)):
    """
    Get complete dashboard overview (combines multiple endpoints)
    Protected route - requires director authentication
    """
    stats = get_dashboard_stats(current_user)
    notifications = get_recent_notifications(3, current_user)
    deadlines = get_upcoming_deadlines(5, current_user)
    activity = get_recent_activity(8, current_user)
    applications = get_recent_applications(8, current_user)
    
    return {
        "success": True,
        "data": {
            "stats": stats["data"],
            "recentNotifications": notifications["data"],
            "upcomingDeadlines": deadlines["data"],
            "recentActivity": activity["data"],
            "recentApplications": applications["data"]
        }
    }


@router.get("/students", response_model=dict)
def get_all_students(current_user: dict = Depends(require_cdc_director)):
    """
    Get all students with their placement status
    Protected route - requires director authentication
    """
    # Fetch all students from users collection
    students_cursor = users.find({"role": "student"})
    students_list = []
    
    for student in students_cursor:
        student_id = student["_id"]
        
        # Get student profile for additional details
        # Try both userId formats (ObjectId and string)
        profile = profiles.find_one({"$or": [
            {"userId": student_id},
            {"userId": str(student_id)}
        ]})
        
        # Get student's applications to determine placement status
        student_applications = list(applications.find({"$or": [
            {"studentId": student_id},
            {"studentId": str(student_id)}
        ]}))
        
        # Determine placement status
        placement_status = "active"
        company = None
        package = None
        
        for app in student_applications:
            if app.get("status") == "selected":
                placement_status = "placed"
                # Get the drive details
                drive_id = app.get("driveId")
                drive = drives.find_one({"$or": [
                    {"_id": drive_id},
                    {"_id": ObjectId(drive_id) if isinstance(drive_id, str) and len(drive_id) == 24 else drive_id}
                ]})
                if drive:
                    company = drive.get("companyName")
                    package = drive.get("ctc")
                break
        
        student_data = {
            "id": str(student_id),
            "rollNumber": student.get("rollNumber", "N/A"),
            "name": student.get("name", "Unknown"),
            "email": student.get("email", ""),
            "phone": profile.get("phone", "N/A") if profile else "N/A",
            "branch": profile.get("branch", "N/A") if profile else "N/A",
            "cgpa": profile.get("cgpa", 0.0) if profile else 0.0,
            "placementStatus": placement_status,
            "company": company,
            "package": package
        }
        students_list.append(student_data)
    
    return {
        "success": True,
        "students": students_list
    }


@router.get("/staff", response_model=dict)
def get_all_staff(current_user: dict = Depends(require_cdc_director)):
    """
    Get all CDC staff members
    Protected route - requires director authentication
    """
    # Fetch all CDC members from users collection
    staff_cursor = users.find({"role": "cdc_member"})
    staff_list = []
    
    for member in staff_cursor:
        member_id = member["_id"]
        
        # Count assigned companies/drives for this staff member
        # Try both assignedTo formats (ObjectId and string)
        assigned_companies = drives.count_documents({"$or": [
            {"assignedTo": member_id},
            {"assignedTo": str(member_id)}
        ]})
        
        # Handle date formatting
        joined_date = member.get("joinedDate") or member.get("createdAt")
        if isinstance(joined_date, datetime):
            joined_date_str = joined_date.isoformat()
        else:
            joined_date_str = str(joined_date) if joined_date else "2023-01-01"
        
        staff_data = {
            "id": str(member_id),
            "name": member.get("name", "Unknown"),
            "email": member.get("email", ""),
            "phone": member.get("phone", "N/A"),
            "role": member.get("role", "cdc_member"),
            "designation": member.get("designation", "CDC Member"),
            "department": member.get("department", "N/A"),
            "status": "active" if member.get("isActive", True) else "inactive",
            "joinedDate": joined_date_str,
            "companiesAssigned": assigned_companies
        }
        staff_list.append(staff_data)
    
    return {
        "success": True,
        "staff": staff_list
    }

