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
from collections import defaultdict

router = APIRouter(prefix="/api/director/dashboard", tags=["Director Dashboard"])

ACTIVE_STATUSES = ["active", "Active"]
CLOSED_STATUSES = ["closed", "Closed"]
DRAFT_STATUSES = ["draft", "Draft"]


def _object_id_or_none(value):
    """Convert a value to ObjectId when possible; return None otherwise."""
    if isinstance(value, ObjectId):
        return value
    if isinstance(value, str) and len(value) == 24:
        try:
            return ObjectId(value)
        except Exception:
            return None
    return None


def _find_user_by_ref(user_ref):
    """Find a user by either ObjectId or string representation."""
    oid = _object_id_or_none(user_ref)
    if oid:
        user = users.find_one({"_id": oid})
        if user:
            return user

    if user_ref is not None:
        return users.find_one({"_id": user_ref})
    return None


def _find_drive_by_ref(drive_ref):
    """Find a drive by either ObjectId or string representation."""
    oid = _object_id_or_none(drive_ref)
    if oid:
        drive = drives.find_one({"_id": oid})
        if drive:
            return drive

    if drive_ref is not None:
        return drives.find_one({"_id": drive_ref})
    return None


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
    pending_applications = applications.count_documents({"status": {"$regex": "^pending$", "$options": "i"}})
    shortlisted_applications = applications.count_documents({"status": {"$regex": "^shortlisted$", "$options": "i"}})
    selected_applications = applications.count_documents({"status": {"$regex": "^selected$", "$options": "i"}})
    
    # ========================
    # STUDENT STATISTICS
    # ========================
    total_students = users.count_documents({"role": "student"})
    placed_student_emails = applications.distinct(
        "email",
        {"status": {"$regex": "^selected$", "$options": "i"}, "email": {"$exists": True, "$ne": ""}},
    )
    placed_students = len([email for email in placed_student_emails if email])
    # Prefer profile placementStatus when available (O1/O2)
    placed_from_profiles = profiles.count_documents({
        "placementStatus": {"$regex": "^(placed|selected)$", "$options": "i"}
    })
    if placed_from_profiles > placed_students:
        placed_students = placed_from_profiles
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
        student = _find_user_by_ref(app.get("studentId"))
        drive = _find_drive_by_ref(app.get("driveId"))
        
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
        student = _find_user_by_ref(app.get("studentId"))
        drive = _find_drive_by_ref(app.get("driveId"))
        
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


@router.get("/analytics-overview", response_model=dict)
def get_director_analytics_overview(current_user: dict = Depends(require_cdc_director)):
    """
    Get CDC Director analytics overview with historical and conversion insights.
    Protected route - requires director authentication.
    """
    try:
        drives_projection = {
            "company": 1,
            "role": 1,
            "status": 1,
            "createdAt": 1,
            "postedDate": 1,
            "approvedAt": 1,
            "rejectedAt": 1
        }
        applications_projection = {
            "driveId": 1,
            "status": 1,
            "branch": 1,
            "appliedDate": 1,
            "appliedAt": 1,
            "studentId": 1
        }

        drives_list = list(drives.find({}, drives_projection))
        applications_list = list(applications.find({}, applications_projection))
        drive_lookup = {str(item["_id"]): item for item in drives_list}

        def normalize_drive_status(value):
            raw = str(value or "").strip().lower()
            if raw in ["active"]:
                return "Active"
            if raw in ["pending approval", "pending"]:
                return "Pending Approval"
            if raw in ["closed", "completed"]:
                return "Closed"
            if raw in ["rejected"]:
                return "Rejected"
            if raw in ["draft"]:
                return "Draft"
            return "Other"

        def normalize_application_status(value):
            raw = str(value or "").strip().lower()
            if raw in ["selected"]:
                return "selected"
            if raw in ["interview", "interview_scheduled"]:
                return "interview"
            if raw in ["shortlisted"]:
                return "shortlisted"
            if raw in ["rejected"]:
                return "rejected"
            return "applied"

        now = datetime.utcnow()
        monthly_labels = []
        for offset in range(5, -1, -1):
            base = datetime(now.year, now.month, 1)
            month = base.month - offset
            year = base.year
            while month <= 0:
                month += 12
                year -= 1
            monthly_labels.append(f"{year:04d}-{month:02d}")

        drive_status_counts = defaultdict(int)
        monthly_drive_counts = {label: 0 for label in monthly_labels}
        pending_approval_count = 0
        rejected_decisions = 0
        approval_durations = []

        for drive in drives_list:
            status = normalize_drive_status(drive.get("status"))
            has_rejection_reason = bool(str(drive.get("rejectionReason") or "").strip())
            drive_status_counts[status] += 1
            if status == "Pending Approval" and not has_rejection_reason:
                pending_approval_count += 1
            # Create rejects (status=Rejected) + edit/close rejects (Active + reason)
            if status == "Rejected" or has_rejection_reason:
                rejected_decisions += 1

            created_at = drive.get("createdAt") or drive.get("postedDate")
            if isinstance(created_at, datetime):
                label = f"{created_at.year:04d}-{created_at.month:02d}"
                if label in monthly_drive_counts:
                    monthly_drive_counts[label] += 1

            approved_at = drive.get("approvedAt")
            if isinstance(created_at, datetime) and isinstance(approved_at, datetime):
                delta_hours = max(0.0, (approved_at - created_at).total_seconds() / 3600.0)
                approval_durations.append(delta_hours)

        application_status_counts = defaultdict(int)
        branch_outcomes = defaultdict(lambda: {
            "applied": 0,
            "shortlisted": 0,
            "interview": 0,
            "selected": 0,
            "rejected": 0
        })
        monthly_application_counts = {label: 0 for label in monthly_labels}
        monthly_selection_counts = {label: 0 for label in monthly_labels}

        company_rollup = defaultdict(lambda: {"applied": 0, "selected": 0})
        drive_rollup = defaultdict(lambda: {"applied": 0, "selected": 0})

        for app in applications_list:
            norm_status = normalize_application_status(app.get("status"))
            application_status_counts[norm_status] += 1

            branch_name = str(app.get("branch") or "Other")
            branch_outcomes[branch_name][norm_status] += 1

            applied_date = app.get("appliedDate") or app.get("appliedAt")
            if isinstance(applied_date, datetime):
                label = f"{applied_date.year:04d}-{applied_date.month:02d}"
                if label in monthly_application_counts:
                    monthly_application_counts[label] += 1
                    if norm_status == "selected":
                        monthly_selection_counts[label] += 1

            drive_id = str(app.get("driveId") or "")
            if drive_id:
                drive_rollup[drive_id]["applied"] += 1
                if norm_status == "selected":
                    drive_rollup[drive_id]["selected"] += 1

                drive_info = drive_lookup.get(drive_id)
                company_name = (drive_info or {}).get("company") or "Unknown"
                company_rollup[company_name]["applied"] += 1
                if norm_status == "selected":
                    company_rollup[company_name]["selected"] += 1

        total_applied = len(applications_list)
        shortlisted_stage = application_status_counts["shortlisted"] + application_status_counts["interview"] + application_status_counts["selected"]
        interview_stage = application_status_counts["interview"] + application_status_counts["selected"]
        selected_stage = application_status_counts["selected"]

        funnel = [
            {"stage": "Applied", "count": total_applied},
            {"stage": "Shortlisted", "count": shortlisted_stage},
            {"stage": "Interview", "count": interview_stage},
            {"stage": "Selected", "count": selected_stage}
        ]

        monthly_trends = [
            {
                "month": label,
                "drives": monthly_drive_counts.get(label, 0),
                "applications": monthly_application_counts.get(label, 0),
                "selections": monthly_selection_counts.get(label, 0)
            }
            for label in monthly_labels
        ]

        company_performance = sorted(
            [
                {
                    "company": company,
                    "applied": values["applied"],
                    "selected": values["selected"],
                    "conversion": round((values["selected"] / values["applied"] * 100.0), 2) if values["applied"] else 0.0
                }
                for company, values in company_rollup.items()
            ],
            key=lambda item: (item["selected"], item["applied"]),
            reverse=True
        )[:8]

        drive_performance = sorted(
            [
                {
                    "driveId": drive_id,
                    "company": drive_lookup.get(drive_id, {}).get("company", "Unknown"),
                    "role": drive_lookup.get(drive_id, {}).get("role", "N/A"),
                    "applied": values["applied"],
                    "selected": values["selected"],
                    "conversion": round((values["selected"] / values["applied"] * 100.0), 2) if values["applied"] else 0.0
                }
                for drive_id, values in drive_rollup.items()
            ],
            key=lambda item: item["applied"],
            reverse=True
        )[:10]

        branch_breakdown = [
            {
                "branch": branch,
                **values
            }
            for branch, values in sorted(branch_outcomes.items(), key=lambda pair: pair[1]["applied"], reverse=True)
        ][:10]

        total_decisions = drive_status_counts["Active"] + drive_status_counts["Rejected"] + drive_status_counts["Closed"]
        rejection_rate = round((rejected_decisions / total_decisions * 100.0), 2) if total_decisions else 0.0
        avg_approval_hours = round(sum(approval_durations) / len(approval_durations), 2) if approval_durations else 0.0

        unique_placed_emails = applications.distinct(
            "email",
            {"status": {"$regex": "^selected$", "$options": "i"}, "email": {"$exists": True, "$ne": ""}},
        )
        total_students = users.count_documents({"role": "student"})
        unique_placed_count = len([email for email in unique_placed_emails if email])
        placed_from_profiles = profiles.count_documents({
            "placementStatus": {"$regex": "^(placed|selected)$", "$options": "i"}
        })
        if placed_from_profiles > unique_placed_count:
            unique_placed_count = placed_from_profiles
        placement_rate = round((unique_placed_count / total_students * 100.0), 2) if total_students else 0.0

        return {
            "success": True,
            "data": {
                "kpis": {
                    "totalDrives": len(drives_list),
                    "activeDrives": drive_status_counts["Active"],
                    "pendingApprovals": pending_approval_count,
                    "totalApplications": total_applied,
                    "totalSelections": selected_stage,
                    "selectionRate": round((selected_stage / total_applied * 100.0), 2) if total_applied else 0.0,
                    "placedStudents": unique_placed_count,
                    "placementRate": placement_rate,
                    "avgApprovalHours": avg_approval_hours,
                    "rejectionRate": rejection_rate
                },
                "drivesByStatus": [
                    {"status": key, "count": drive_status_counts[key]}
                    for key in ["Active", "Pending Approval", "Closed", "Rejected", "Draft", "Other"]
                    if drive_status_counts[key] > 0
                ],
                "funnel": funnel,
                "monthlyTrends": monthly_trends,
                "branchOutcomes": branch_breakdown,
                "companyPerformance": company_performance,
                "drivePerformance": drive_performance
            }
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to fetch director analytics overview: {str(exc)}")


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
        
        # Get student's applications to determine placement status (O2: join by email)
        student_email = (student.get("email") or (profile or {}).get("email") or "").strip()
        app_query = {"$or": [
            {"studentId": student_id},
            {"studentId": str(student_id)},
        ]}
        if student_email:
            app_query["$or"].extend([
                {"email": student_email},
                {"studentEmail": student_email},
                {"email": {"$regex": f"^{student_email}$", "$options": "i"}},
            ])
        student_applications = list(applications.find(app_query))
        
        # Prefer profile placementStatus when set (O1/O3)
        profile_placement = str((profile or {}).get("placementStatus") or "").strip().lower()
        placement_status = "placed" if profile_placement in {"placed", "selected"} else "active"
        company = (profile or {}).get("placedCompany")
        package = (profile or {}).get("placedPackage")
        
        for app in student_applications:
            if str(app.get("status", "")).lower() == "selected":
                placement_status = "placed"
                # Get the drive details
                drive_id = app.get("driveId")
                drive = drives.find_one({"$or": [
                    {"_id": drive_id},
                    {"_id": ObjectId(drive_id) if isinstance(drive_id, str) and len(drive_id) == 24 else drive_id}
                ]})
                if drive:
                    company = drive.get("company") or drive.get("companyName")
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

