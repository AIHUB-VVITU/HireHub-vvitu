from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from auth.auth_middleware import student_auth
from shared.core.database import users, profiles, documents
from schemas.profile_schema import (
    ProfileUpdateSchema, 
    ProjectSchema, 
    ExperienceSchema, 
    AchievementSchema, 
    CertificationSchema,
    EducationSchema
)
from utils.profile_utils import calculate_profile_completion, calculate_profile_strength
from typing import List
import uuid
from datetime import datetime
from bson import ObjectId
import re

router = APIRouter(prefix="/profile", tags=["Profile"])


# -------------------------------------------------
# GET LOGGED-IN STUDENT PROFILE
# GET /profile/me
# -------------------------------------------------
@router.get("/me")
def get_profile(user=Depends(student_auth)):
    user_data = users.find_one(
        {"email": user["email"]},
        {"_id": 0, "password": 0}
    )

    profile = profiles.find_one(
        {"email": user["email"]},
        {"_id": 0}
    )

    if not user_data:
        return {}
    
    # Check if resume exists in documents collection
    resume_doc = documents.find_one({
        "rollNumber": user_data.get("rollNumber"),
        "documentType": "Resume"
    })
    resume_url = f"/documents/{str(resume_doc['_id'])}/download" if resume_doc else None

    user_email = str(user_data.get("email") or "").strip()
    email_regex = {"$regex": f"^{re.escape(user_email)}$", "$options": "i"} if user_email else None

    counselor_details = None
    counselor_id = str(profile.get("counselorId") or "").strip() if profile else ""
    counselor_user = None

    if counselor_id:
      if ObjectId.is_valid(counselor_id):
          counselor_user = users.find_one({"_id": ObjectId(counselor_id), "role": "counselor"}, {"_id": 1, "password": 0})
      elif "@" in counselor_id:
          counselor_user = users.find_one({"email": {"$regex": f"^{re.escape(counselor_id)}$", "$options": "i"}, "role": "counselor"}, {"_id": 1, "password": 0})

    if counselor_user:
        counselor_details = {
            "id": str(counselor_user.get("_id")),
            "name": (
                f"{counselor_user.get('firstName', '')} {counselor_user.get('lastName', '')}".strip()
                or counselor_user.get("name")
                or ""
            ),
            "email": counselor_user.get("email"),
            "phone": counselor_user.get("phone"),
            "department": counselor_user.get("department") or counselor_user.get("branch")
        }

    parent_details = None
    parent_user = users.find_one(
        {
            "role": "parent",
            "$or": [
                {"childEmail": email_regex} if email_regex else {"childEmail": "__missing__"},
                {"studentEmail": email_regex} if email_regex else {"studentEmail": "__missing__"}
            ]
        },
        {"_id": 1, "password": 0}
    )

    if parent_user:
        parent_details = {
            "id": str(parent_user.get("_id")),
            "name": (
                f"{parent_user.get('firstName', '')} {parent_user.get('lastName', '')}".strip()
                or parent_user.get("name")
                or ""
            ),
            "email": parent_user.get("email"),
            "phone": parent_user.get("phone"),
            "relation": parent_user.get("relation")
        }

    profile_data = {
        "firstName": user_data.get("firstName"),
        "lastName": user_data.get("lastName"),
        "email": user_data.get("email"),
        "phone": user_data.get("phone"),
        "rollNumber": user_data.get("rollNumber"),

        "branch": profile.get("branch") if profile else None,
        "year": profile.get("year") if profile else None,
        "cgpa": profile.get("cgpa") if profile else None,
        "backlogs": profile.get("backlogs") if profile else None,

        "skills": profile.get("skills", []) if profile else [],
        "address": profile.get("address") if profile else {},
        "socialLinks": profile.get("socialLinks") if profile else {},
        "resume": resume_url,
        
        # New fields
        "profilePhoto": profile.get("profilePhoto") if profile else None,
        "education": profile.get("education") if profile else {},
        "projects": profile.get("projects", []) if profile else [],
        "experience": profile.get("experience", []) if profile else [],
        "achievements": profile.get("achievements", []) if profile else [],
        "certifications": profile.get("certifications", []) if profile else [],
        "settings": profile.get("settings", {"profileVisible": True, "showContact": True}) if profile else {"profileVisible": True, "showContact": True},
        "counselorDetails": counselor_details,
        "parentDetails": parent_details,
    }
    
    # Prepare profile dict with resume for calculations
    profile_for_calc = profile.copy() if profile else {}
    profile_for_calc["resume"] = resume_url
    
    # Add completion status
    completion_status = calculate_profile_completion(profile_for_calc, user_data)
    profile_data["profileCompletion"] = completion_status
    
    # Add profile strength
    strength_status = calculate_profile_strength(profile_for_calc, user_data)
    profile_data["profileStrength"] = strength_status
    
    return profile_data


# -------------------------------------------------
# UPDATE PROFILE
# PUT /students/me
# -------------------------------------------------
@router.put("/me")
def update_profile(
    data: ProfileUpdateSchema,
    user=Depends(student_auth)
):
    # -----------------------
    # UPDATE USERS COLLECTION
    # -----------------------
    user_update = {}
    if data.firstName is not None:
        user_update["firstName"] = data.firstName
    if data.lastName is not None:
        user_update["lastName"] = data.lastName
    if data.phone is not None:
        user_update["phone"] = data.phone

    if user_update:
        users.update_one(
            {"email": user["email"]},
            {"$set": user_update}
        )

    # -----------------------
    # UPDATE PROFILES COLLECTION
    # -----------------------
    profile_update = {}

    if data.branch is not None:
        profile_update["branch"] = data.branch
    if data.year is not None:
        profile_update["year"] = data.year
    if data.cgpa is not None:
        profile_update["cgpa"] = data.cgpa
    if data.backlogs is not None:
        profile_update["backlogs"] = data.backlogs
    if data.skills is not None:
        profile_update["skills"] = data.skills
    if data.address is not None:
        profile_update["address"] = data.address.dict()
    if data.socialLinks is not None:
        profile_update["socialLinks"] = data.socialLinks.dict()
    if data.education is not None:
        profile_update["education"] = data.education.dict()
    if data.settings is not None:
        profile_update["settings"] = data.settings.dict()

    if profile_update:
        profiles.update_one(
            {"email": user["email"]},
            {"$set": profile_update},
            upsert=True
        )

    return {"message": "Profile updated successfully"}


# -------------------------------------------------
# PROFILE PHOTO UPLOAD
# POST /profile/photo
# -------------------------------------------------
@router.post("/photo")
async def upload_profile_photo(
    file: UploadFile = File(...),
    user=Depends(student_auth)
):
    """Upload profile photo (temporary - store as data URL, replace with cloud storage later)"""
    
    # Validate file type
    allowed_types = ["image/jpeg", "image/jpg", "image/png"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only JPG and PNG images are allowed")
    
    # Read file content
    content = await file.read()
    
    # Check file size (max 2MB)
    if len(content) > 2 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be less than 2MB")
    
    # For now, store as base64 (in production, use cloud storage like AWS S3, Cloudinary)
    import base64
    photo_data = f"data:{file.content_type};base64,{base64.b64encode(content).decode()}"
    
    # Update profile
    profiles.update_one(
        {"email": user["email"]},
        {"$set": {"profilePhoto": photo_data}},
        upsert=True
    )
    
    return {
        "message": "Profile photo uploaded successfully",
        "photoUrl": photo_data
    }


# -------------------------------------------------
# PROJECTS CRUD
# -------------------------------------------------

@router.post("/projects")
def add_project(
    project: ProjectSchema,
    user=Depends(student_auth)
):
    """Add a new project to profile"""
    
    # Generate unique ID
    project_id = str(uuid.uuid4())
    project_data = project.dict()
    project_data["id"] = project_id
    project_data["createdAt"] = datetime.utcnow().isoformat()
    
    # Add to projects array
    profiles.update_one(
        {"email": user["email"]},
        {"$push": {"projects": project_data}},
        upsert=True
    )
    
    return {
        "message": "Project added successfully",
        "project": project_data
    }


@router.put("/projects/{project_id}")
def update_project(
    project_id: str,
    project: ProjectSchema,
    user=Depends(student_auth)
):
    """Update an existing project"""
    
    profile = profiles.find_one({"email": user["email"]})
    if not profile or "projects" not in profile:
        raise HTTPException(status_code=404, detail="No projects found")
    
    # Find and update the project
    projects = profile["projects"]
    updated = False
    for i, p in enumerate(projects):
        if p.get("id") == project_id:
            project_data = project.dict(exclude_unset=True)
            project_data["id"] = project_id
            project_data["updatedAt"] = datetime.utcnow().isoformat()
            projects[i] = {**p, **project_data}
            updated = True
            break
    
    if not updated:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update in database
    profiles.update_one(
        {"email": user["email"]},
        {"$set": {"projects": projects}}
    )
    
    return {"message": "Project updated successfully"}


@router.delete("/projects/{project_id}")
def delete_project(
    project_id: str,
    user=Depends(student_auth)
):
    """Delete a project"""
    
    result = profiles.update_one(
        {"email": user["email"]},
        {"$pull": {"projects": {"id": project_id}}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project deleted successfully"}


# -------------------------------------------------
# EXPERIENCE CRUD
# -------------------------------------------------

@router.post("/experience")
def add_experience(
    experience: ExperienceSchema,
    user=Depends(student_auth)
):
    """Add a new experience/internship"""
    
    exp_id = str(uuid.uuid4())
    exp_data = experience.dict()
    exp_data["id"] = exp_id
    exp_data["createdAt"] = datetime.utcnow().isoformat()
    
    profiles.update_one(
        {"email": user["email"]},
        {"$push": {"experience": exp_data}},
        upsert=True
    )
    
    return {
        "message": "Experience added successfully",
        "experience": exp_data
    }


@router.put("/experience/{exp_id}")
def update_experience(
    exp_id: str,
    experience: ExperienceSchema,
    user=Depends(student_auth)
):
    """Update an existing experience"""
    
    profile = profiles.find_one({"email": user["email"]})
    if not profile or "experience" not in profile:
        raise HTTPException(status_code=404, detail="No experience found")
    
    experiences = profile["experience"]
    updated = False
    for i, exp in enumerate(experiences):
        if exp.get("id") == exp_id:
            exp_data = experience.dict(exclude_unset=True)
            exp_data["id"] = exp_id
            exp_data["updatedAt"] = datetime.utcnow().isoformat()
            experiences[i] = {**exp, **exp_data}
            updated = True
            break
    
    if not updated:
        raise HTTPException(status_code=404, detail="Experience not found")
    
    profiles.update_one(
        {"email": user["email"]},
        {"$set": {"experience": experiences}}
    )
    
    return {"message": "Experience updated successfully"}


@router.delete("/experience/{exp_id}")
def delete_experience(
    exp_id: str,
    user=Depends(student_auth)
):
    """Delete an experience"""
    
    result = profiles.update_one(
        {"email": user["email"]},
        {"$pull": {"experience": {"id": exp_id}}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Experience not found")
    
    return {"message": "Experience deleted successfully"}


# -------------------------------------------------
# ACHIEVEMENTS CRUD
# -------------------------------------------------

@router.post("/achievements")
def add_achievement(
    achievement: AchievementSchema,
    user=Depends(student_auth)
):
    """Add a new achievement"""
    
    ach_id = str(uuid.uuid4())
    ach_data = achievement.dict()
    ach_data["id"] = ach_id
    ach_data["createdAt"] = datetime.utcnow().isoformat()
    
    profiles.update_one(
        {"email": user["email"]},
        {"$push": {"achievements": ach_data}},
        upsert=True
    )
    
    return {
        "message": "Achievement added successfully",
        "achievement": ach_data
    }


@router.delete("/achievements/{ach_id}")
def delete_achievement(
    ach_id: str,
    user=Depends(student_auth)
):
    """Delete an achievement"""
    
    result = profiles.update_one(
        {"email": user["email"]},
        {"$pull": {"achievements": {"id": ach_id}}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Achievement not found")
    
    return {"message": "Achievement deleted successfully"}


# -------------------------------------------------
# CERTIFICATIONS CRUD
# -------------------------------------------------

@router.post("/certifications")
def add_certification(
    certification: CertificationSchema,
    user=Depends(student_auth)
):
    """Add a new certification"""
    
    cert_id = str(uuid.uuid4())
    cert_data = certification.dict()
    cert_data["id"] = cert_id
    cert_data["createdAt"] = datetime.utcnow().isoformat()
    
    profiles.update_one(
        {"email": user["email"]},
        {"$push": {"certifications": cert_data}},
        upsert=True
    )
    
    return {
        "message": "Certification added successfully",
        "certification": cert_data
    }


@router.delete("/certifications/{cert_id}")
def delete_certification(
    cert_id: str,
    user=Depends(student_auth)
):
    """Delete a certification"""
    
    result = profiles.update_one(
        {"email": user["email"]},
        {"$pull": {"certifications": {"id": cert_id}}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Certification not found")
    
    return {"message": "Certification deleted successfully"}

