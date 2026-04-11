"""
Parent Dashboard Routes
Shows child's placement statistics and recent activity
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import users, profiles, applications, drives
from bson import ObjectId
from datetime import datetime
import re

router = APIRouter(prefix="/api/parent/dashboard")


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


def build_application_match_query(email: str):
    normalized = str(email or "").strip().lower()
    if not normalized:
        return {"email": "__missing__"}
    return {
        "$or": [
            {"email": normalized},
            {"studentEmail": normalized},
            {"email": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}},
            {"studentEmail": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}}
        ]
    }


def normalize_status(status: str) -> str:
    return str(status or "").strip().lower().replace("-", "_").replace(" ", "_")


def format_status_label(status: str) -> str:
    value = normalize_status(status)
    mapping = {
        "applied": "Applied",
        "pending": "Pending",
        "in_review": "In Review",
        "shortlisted": "Shortlisted",
        "interview": "Interview",
        "interview_scheduled": "Interview",
        "interviewed": "Interview",
        "selected": "Selected",
        "rejected": "Rejected",
        "withdrawn": "Withdrawn",
    }
    return mapping.get(value, (value.replace("_", " ").title() if value else "Updated"))


@router.get("")
async def get_dashboard(current_user: dict = Depends(require_parent)):
    """
    Get Parent Dashboard Data
    - Child's basic info and placement status
    - Application statistics
    - Recent activities
    - Upcoming events
    """
    child_email = str(current_user.get("childEmail") or "").strip().lower()
    
    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")
    
    # Get child's user data
    child_user = users.find_one({**build_email_match_query(child_email), "role": "student"})
    child_profile = profiles.find_one(build_email_match_query(child_email)) or {}

    if not child_profile and not child_user:
        raise HTTPException(404, "Child profile not found")
    
    # Child's basic info
    child_info = {
        "name": (
            f"{child_profile.get('firstName', '')} {child_profile.get('lastName', '')}".strip()
            or f"{(child_user or {}).get('firstName', '')} {(child_user or {}).get('lastName', '')}".strip()
            or "N/A"
        ),
        "email": child_email,
        "rollNumber": child_profile.get('rollNumber') or child_profile.get('rollno') or (child_user or {}).get('rollNumber') or 'N/A',
        "branch": child_profile.get('branch') or (child_user or {}).get('branch') or 'N/A',
        "semester": child_profile.get('semester') or (child_user or {}).get('semester') or 'N/A',
        "cgpa": child_profile.get('cgpa', 0.0),
        "placementStatus": child_profile.get('placementStatus', 'unplaced')
    }
    
    # Get all child's applications
    all_applications = list(applications.find(build_application_match_query(child_email)))
    
    # Application statistics
    total_applications = len(all_applications)
    selected_apps = [app for app in all_applications if normalize_status(app.get("status")) == "selected"]
    shortlisted_apps = [app for app in all_applications if normalize_status(app.get("status")) == "shortlisted"]
    interview_apps = [
        app for app in all_applications
        if normalize_status(app.get("status")) in {"interview", "interview_scheduled", "interviewed"}
    ]
    pending_apps = [app for app in all_applications if normalize_status(app.get("status")) in {"pending", "in_review"}]
    rejected_apps = [app for app in all_applications if normalize_status(app.get("status")) == "rejected"]
    
    # Placement details (if placed)
    placement_info = None
    if selected_apps:
        latest_offer = selected_apps[-1]  # Most recent offer
        placement_info = {
            "company": latest_offer.get("companyName", "N/A"),
            "package": latest_offer.get("package", "N/A"),
            "role": latest_offer.get("role", "N/A"),
            "offerDate": latest_offer.get("appliedDate")
        }
    
    # Upcoming events (next 5 interviews/drives)
    upcoming_events = []
    
    # Get shortlisted applications with interview dates
    for app in (interview_apps + shortlisted_apps)[:5]:  # Limit to 5
        drive = None
        drive_id = app.get("driveId")
        if drive_id:
            try:
                drive = drives.find_one({"_id": ObjectId(drive_id)})
            except Exception:
                # Ignore malformed legacy drive ids instead of failing dashboard
                drive = None

        event_date = (drive or {}).get("lastDate") or (drive or {}).get("deadline")
        if drive and event_date:
            upcoming_events.append({
                "type": "interview",
                "company": app.get("companyName") or drive.get("company", "Unknown"),
                "date": event_date,
                "status": app.get("status", "pending")
            })
    
    # Recent activities (last 10 application activities)
    recent_activities = []
    # Filter applications with appliedDate and sort them
    apps_with_dates = [app for app in all_applications if app.get("appliedDate")]
    sorted_apps = sorted(apps_with_dates, key=lambda x: x["appliedDate"], reverse=True)[:10]
    
    drive_cache = {}

    for app in sorted_apps:
        drive = None
        drive_id = app.get("driveId")
        if drive_id:
            drive_key = str(drive_id)
            if drive_key in drive_cache:
                drive = drive_cache[drive_key]
            else:
                try:
                    drive = drives.find_one({"_id": ObjectId(drive_id)})
                except Exception:
                    drive = None
                drive_cache[drive_key] = drive

        status_value = normalize_status(app.get("status"))
        company_name = (
            app.get("companyName")
            or app.get("company")
            or (drive or {}).get("company")
            or (drive or {}).get("companyName")
            or "Placement update"
        )
        recent_activities.append({
            "company": company_name,
            "action": app.get("status", "applied"),
            "actionDisplay": format_status_label(app.get("status", "applied")),
            "date": app.get("appliedDate"),
            "package": app.get("package", "N/A"),
            "applicationId": str(app.get("_id")) if app.get("_id") else None,
            "driveId": str(drive_id) if drive_id else None,
            "targetRoute": "/parent/calendar" if status_value in {"interview", "interview_scheduled", "interviewed"} else "/parent/applications"
        })
    
    return {
        "success": True,
        "childInfo": child_info,
        "stats": {
            "total": total_applications,
            "totalApplications": total_applications,
            "interviews": len(interview_apps),
            "selected": len(selected_apps),
            "pendingApplications": len(pending_apps),
            "shortlisted": len(shortlisted_apps),
            "offersReceived": len(selected_apps),
            "rejected": len(rejected_apps)
        },
        "placementInfo": placement_info,
        "upcomingEvents": upcoming_events,
        "recentActivities": recent_activities
    }
