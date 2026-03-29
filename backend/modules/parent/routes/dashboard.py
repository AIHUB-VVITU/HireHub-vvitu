"""
Parent Dashboard Routes
Shows child's placement statistics and recent activity
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import users, profiles, applications, drives
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/parent/dashboard")


@router.get("")
async def get_dashboard(current_user: dict = Depends(require_parent)):
    """
    Get Parent Dashboard Data
    - Child's basic info and placement status
    - Application statistics
    - Recent activities
    - Upcoming events
    """
    child_email = current_user.get("childEmail")
    
    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")
    
    # Get child's profile
    child_profile = profiles.find_one({"email": child_email})
    if not child_profile:
        raise HTTPException(404, "Child profile not found")
    
    # Get child's user data
    child_user = users.find_one({"email": child_email, "role": "student"})
    
    # Child's basic info
    child_info = {
        "name": f"{child_profile.get('firstName', '')} {child_profile.get('lastName', '')}",
        "email": child_email,
        "rollNumber": child_profile.get('rollNumber', 'N/A'),
        "branch": child_profile.get('branch', 'N/A'),
        "semester": child_profile.get('semester', 'N/A'),
        "cgpa": child_profile.get('cgpa', 0.0),
        "placementStatus": child_profile.get('placementStatus', 'unplaced')
    }
    
    # Get all child's applications
    all_applications = list(applications.find({"email": child_email}))
    
    # Application statistics
    total_applications = len(all_applications)
    selected_apps = [app for app in all_applications if app.get("status") == "selected"]
    shortlisted_apps = [app for app in all_applications if app.get("status") == "shortlisted"]
    pending_apps = [app for app in all_applications if app.get("status") in ["pending", "in-review"]]
    rejected_apps = [app for app in all_applications if app.get("status") == "rejected"]
    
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
    for app in shortlisted_apps[:5]:  # Limit to 5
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
    
    for app in sorted_apps:
        recent_activities.append({
            "company": app.get("companyName", "Unknown"),
            "action": app.get("status", "applied"),
            "date": app.get("appliedDate"),
            "package": app.get("package", "N/A")
        })
    
    return {
        "success": True,
        "childInfo": child_info,
        "stats": {
            "totalApplications": total_applications,
            "pendingApplications": len(pending_apps),
            "shortlisted": len(shortlisted_apps),
            "offersReceived": len(selected_apps),
            "rejected": len(rejected_apps)
        },
        "placementInfo": placement_info,
        "upcomingEvents": upcoming_events,
        "recentActivities": recent_activities
    }
