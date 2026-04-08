"""
Parent Child Profile Routes
Detailed view of child's profile and credentials
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import profiles, users, applications, documents
from datetime import datetime
from fastapi.responses import FileResponse
from bson import ObjectId
import os
import re

router = APIRouter(prefix="/api/parent/child-profile")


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


@router.get("")
async def get_child_profile(current_user: dict = Depends(require_parent)):
    """
    Get complete child profile details
    - Academic information
    - Skills and certifications
    - Placement status
    - Application statistics
    """
    child_email = str(current_user.get("childEmail") or "").strip().lower()

    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")

    # Get child's profile and fallback to users collection if profile is missing
    child_profile = profiles.find_one(build_email_match_query(child_email)) or {}
    child_user = users.find_one({**build_email_match_query(child_email), "role": "student"}) or {}

    if not child_profile and not child_user:
        raise HTTPException(404, "Child profile not found")

    # Get profile documents (non drive-specific)
    child_roll_numbers = [
        str(child_profile.get("rollNumber") or "").strip(),
        str(child_profile.get("rollno") or "").strip(),
        str(child_user.get("rollNumber") or "").strip(),
        str(child_user.get("rollno") or "").strip(),
    ]
    child_roll_numbers = [roll for roll in child_roll_numbers if roll]

    profile_docs = list(documents.find({
        "$and": [
            {
                "$or": [
                    {"rollNumber": {"$in": child_roll_numbers}} if child_roll_numbers else {"email": "__missing__"},
                    {"email": child_email},
                    {"email": {"$regex": f"^{re.escape(child_email)}$", "$options": "i"}},
                ]
            },
            {
                "$or": [
                    {"driveId": {"$exists": False}},
                    {"driveId": None},
                    {"driveId": ""},
                ]
            }
        ]
    }))

    # Get application history
    app_history = list(applications.find(build_application_match_query(child_email)).sort("appliedDate", -1))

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
            "firstName": child_profile.get("firstName") or child_user.get("firstName", ""),
            "lastName": child_profile.get("lastName") or child_user.get("lastName", ""),
            "name": (
                f"{child_profile.get('firstName', '')} {child_profile.get('lastName', '')}".strip()
                or f"{child_user.get('firstName', '')} {child_user.get('lastName', '')}".strip()
                or "N/A"
            ),
            "email": child_email,
            "phone": child_profile.get("phone") or child_user.get("phone", "N/A"),
            "rollNumber": child_profile.get("rollNumber") or child_profile.get("rollno") or child_user.get("rollNumber") or child_user.get("rollno", "N/A"),
            "profilePhoto": child_profile.get("profilePhoto", None),
            "address": child_profile.get("address", {}),

            # Academic Information
            "branch": child_profile.get("branch") or child_user.get("branch", "N/A"),
            "year": child_profile.get("year") or child_profile.get("currentYear") or child_user.get("year") or child_user.get("currentYear", "N/A"),
            "cgpa": child_profile.get("cgpa", "N/A"),
            "backlogs": child_profile.get("backlogs", 0),
            "activeBacklogs": child_profile.get("activeBacklogs", 0),

            # Placement Status
            "placementStatus": child_profile.get("placementStatus", "unplaced"),
            "isEligible": child_profile.get("isEligibleForPlacements", True),

            # Skills & Certifications
            "skills": child_profile.get("skills", []),
            "projects": child_profile.get("projects", []),
            "experience": child_profile.get("experience", []),
            "achievements": child_profile.get("achievements", []),
            "education": child_profile.get("education", {}),
            "certifications": child_profile.get("certifications", []),

            # Resume
            "resumeUrl": child_profile.get("resumeUrl", None),

            # Social Links
            "socialLinks": child_profile.get("socialLinks", {}),
            "linkedinUrl": child_profile.get("linkedinUrl", None),
            "githubUrl": child_profile.get("githubUrl", None),
            "portfolioUrl": child_profile.get("portfolioUrl", None),
            "twitterUrl": child_profile.get("twitterUrl", None),
            "youtubeUrl": child_profile.get("youtubeUrl", None),
            "leetcodeUrl": child_profile.get("leetcodeUrl", None),
        },
        "applicationStats": {
            "total": total_apps,
            "selected": selected,
            "shortlisted": shortlisted,
            "rejected": rejected,
            "pending": pending
        },
        "applicationHistory": formatted_history,
        "profileDocuments": [
            {
                "id": str(doc.get("_id")),
                "name": doc.get("name") or doc.get("fileName") or "Document",
                "documentType": doc.get("documentType") or "Document",
            }
            for doc in profile_docs
        ]
    }


@router.get("/documents/{document_id}/download")
async def download_child_profile_document(
    document_id: str,
    current_user: dict = Depends(require_parent)
):
    """Download a child profile document in parent read-only context."""
    child_email = str(current_user.get("childEmail") or "").strip().lower()
    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")

    if not ObjectId.is_valid(document_id):
        raise HTTPException(400, "Invalid document ID")

    child_profile = profiles.find_one(build_email_match_query(child_email)) or {}
    child_user = users.find_one({**build_email_match_query(child_email), "role": "student"}) or {}

    child_roll_numbers = [
        str(child_profile.get("rollNumber") or "").strip(),
        str(child_profile.get("rollno") or "").strip(),
        str(child_user.get("rollNumber") or "").strip(),
        str(child_user.get("rollno") or "").strip(),
    ]
    child_roll_numbers = [roll for roll in child_roll_numbers if roll]

    ownership_filter = {
        "$or": [
            {"rollNumber": {"$in": child_roll_numbers}} if child_roll_numbers else {"email": "__missing__"},
            {"email": child_email},
            {"email": {"$regex": f"^{re.escape(child_email)}$", "$options": "i"}},
        ]
    }

    doc = documents.find_one({
        "_id": ObjectId(document_id),
        **ownership_filter,
        "$or": [
            {"driveId": {"$exists": False}},
            {"driveId": None},
            {"driveId": ""},
        ]
    })

    if not doc:
        raise HTTPException(404, "Document not found")

    file_path = doc.get("filePath")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(404, "File not found on server")

    return FileResponse(
        path=file_path,
        filename=doc.get("fileName") or doc.get("name") or "document",
        media_type=doc.get("contentType") or "application/octet-stream"
    )

