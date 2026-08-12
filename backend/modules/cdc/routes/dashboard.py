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
from collections import defaultdict

router = APIRouter(prefix="/api/cdc/dashboard", tags=["CDC Dashboard"])

ACTIVE_STATUSES = ["active", "Active"]
CLOSED_STATUSES = ["closed", "Closed"]
DRAFT_STATUSES = ["draft", "Draft"]
REJECTED_STATUSES = ["rejected", "Rejected"]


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
    rejected_notifications = drives.count_documents({"status": {"$in": REJECTED_STATUSES}})
    approved_notifications = active_notifications + closed_notifications
    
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
        approvedNotifications=approved_notifications,
        rejectedNotifications=rejected_notifications,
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


@router.get("/analytics-overview", response_model=dict)
def get_analytics_overview(current_user: dict = Depends(require_cdc_member)):
    """
    Get CDC analytics overview with aggregated drive/application insights.
    Protected route - requires CDC member authentication.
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
            "appliedDate": 1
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

            applied_date = app.get("appliedDate")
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
        raise HTTPException(status_code=500, detail=f"Failed to fetch analytics overview: {str(exc)}")
