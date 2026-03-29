"""
Parent Child Profile Routes
Detailed view of child's profile and credentials
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import profiles, users, applications
from datetime import datetime

router = APIRouter(prefix="/api/parent/child-profile")


@router.get("")
async def get_child_profile(current_user: dict = Depends(require_parent)):
    """
    Get complete child profile details
    - Academic information
    - Skills and certifications
    - Placement status
    - Application statistics
    """
    child_email = current_user.get("childEmail")

    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")

    # Get child's profile
    child_profile = profiles.find_one({"email": child_email})
    if not child_profile:
        raise HTTPException(404, "Child profile not found")

    # Get application history
    app_history = list(applications.find({"email": child_email}).sort("appliedDate", -1))

    # Format application history
    formatted_history = []
    for app in app_history:
        formatted_history.append({
            "id": str(app.get("_id")),
            "company": app.get("companyName", "Unknown"),
            "role": app.get("role", "N/A"),
            "status": app.get("status", "pending"),
            "appliedDate": app.get("appliedDate", datetime.utcnow()),
        })

    # Count application stats
    total_apps = len(formatted_history)
    selected = len([a for a in app_history if a.get("status") == "selected"])
    shortlisted = len([a for a in app_history if a.get("status") == "shortlisted"])
    rejected = len([a for a in app_history if a.get("status") == "rejected"])
    pending = len([a for a in app_history if a.get("status") == "applied"])

    return {
        "success": True,
        "profile": {
            # Personal Information
            "name": f"{child_profile.get('firstName', 'N/A')} {child_profile.get('lastName', '')}".strip(),
            "email": child_email,
            "phone": child_profile.get("phone", "N/A"),
            "rollNumber": child_profile.get("rollNumber") or child_profile.get("rollno", "N/A"),

            # Academic Information
            "branch": child_profile.get("branch", "N/A"),
            "year": child_profile.get("year") or child_profile.get("currentYear", "N/A"),
            "cgpa": child_profile.get("cgpa", "N/A"),
            "backlogs": child_profile.get("backlogs", 0),
            "activeBacklogs": child_profile.get("activeBacklogs", 0),

            # Placement Status
            "placementStatus": child_profile.get("placementStatus", "unplaced"),
            "isEligible": child_profile.get("isEligibleForPlacements", True),

            # Skills & Certifications
            "skills": child_profile.get("skills", []),
            "certifications": child_profile.get("certifications", []),

            # Resume
            "resumeUrl": child_profile.get("resumeUrl", None),

            # Social Links
            "linkedinUrl": child_profile.get("linkedinUrl", None),
            "githubUrl": child_profile.get("githubUrl", None),
        },
        "applicationStats": {
            "total": total_apps,
            "selected": selected,
            "shortlisted": shortlisted,
            "rejected": rejected,
            "pending": pending
        },
        "applicationHistory": formatted_history
    }

