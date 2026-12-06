from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from auth.auth_middleware import student_auth
from shared.middleware.auth import get_current_user
from shared.core.database import users, profiles, documents
from shared.core.database import notifications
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


def serialize_counselor(counselor):
    return {
        "id": str(counselor.get("_id")),
        "name": counselor.get("name") or f"{counselor.get('firstName', '')} {counselor.get('lastName', '')}".strip(),
        "firstName": counselor.get("firstName"),
        "lastName": counselor.get("lastName"),
        "email": counselor.get("email"),
        "phone": counselor.get("phone"),
        "department": counselor.get("department") or counselor.get("branch"),
        "branch": counselor.get("branch") or counselor.get("department"),
        "specialization": counselor.get("specialization"),
        "title": counselor.get("title"),
    }


def _resolve_counselor(counselor_ref: str):
    counselor_id = str(counselor_ref or "").strip()
    if not counselor_id:
        return None

    if ObjectId.is_valid(counselor_id):
        counselor = users.find_one({"_id": ObjectId(counselor_id), "role": "counselor"}, {"_id": 1, "password": 0})
        if counselor:
            return counselor

    return users.find_one({"email": counselor_id, "role": "counselor"}, {"_id": 1, "password": 0})


def _assign_student_to_counselor(email: str, counselor_ref: str, now: datetime):
    counselor = _resolve_counselor(counselor_ref)
    if not counselor:
        raise HTTPException(status_code=400, detail="Selected counselor not found")

    current_profile = profiles.find_one({"email": email}, {"counselorId": 1, "counselorEmail": 1}) or {}
    previous_counselor_id = str(current_profile.get("counselorId") or "").strip()
    counselor_id = str(counselor.get("_id"))

    if previous_counselor_id and previous_counselor_id != counselor_id:
        try:
            users.update_one(
                {"_id": ObjectId(previous_counselor_id), "role": "counselor"},
                {"$pull": {"assignedStudents": email}},
            )
        except Exception:
            pass

    users.update_one(
        {"email": email, "role": "student"},
        {
            "$set": {
                "counselorId": counselor_id,
                "counselorEmail": counselor.get("email"),
                "updatedAt": now,
            }
        },
    )

    profiles.update_one(
        {"email": email},
        {
            "$set": {
                "counselorId": counselor_id,
                "counselorEmail": counselor.get("email"),
                "updatedAt": now,
            }
        },
        upsert=True,
    )

    users.update_one(
        {"_id": counselor["_id"], "role": "counselor"},
        {"$addToSet": {"assignedStudents": email}},
    )

    return counselor


@router.get("/counselors")
def list_counselors(current_user=Depends(get_current_user)):
    """Return active counselors so a student can choose one during profile setup."""
    if current_user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Student access required")

    cursor = users.find(
        {
            "role": "counselor",
            "$or": [
                {"isActive": True},
                {"onboardingStatus": "active"},
                {"isOnboardingComplete": True},
            ],
        },
        {"password": 0},
    ).sort("name", 1)

    return [serialize_counselor(counselor) for counselor in cursor]



@router.post("/onboarding/select_counselor")
def select_counselor(payload: dict, current_user=Depends(get_current_user)):
    """Save the counselor selected during first student onboarding before login approval."""
    if current_user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Student access required")

    email = str(current_user.get("email") or "").strip().lower()
    if not email:
        raise HTTPException(status_code=401, detail="Authentication required")

    student = users.find_one({"email": email, "role": "student"})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # O-09: lock counselor remapping while approval/profile gates are in flight
    status_key = str(student.get("onboardingStatus") or "").lower()
    has_counselor = bool(student.get("counselorId") or student.get("counselorEmail"))
    login_rejected = bool(student.get("lastLoginRejection"))
    locked_statuses = {
        "pending_login_approval",
        "login_approved",
        "pending_profile_verification",
    }
    if has_counselor and status_key in locked_statuses and not login_rejected:
        raise HTTPException(
            status_code=403,
            detail="Counselor is locked after selection until login rejection or admin remap.",
        )

    counselor_ref = str(payload.get("counselorId") or payload.get("counselorEmail") or "").strip()
    if not counselor_ref:
        raise HTTPException(status_code=400, detail="Counselor selection is required")

    now = datetime.utcnow()
    counselor = _assign_student_to_counselor(email, counselor_ref, now)

    notifications.insert_one({
        "email": counselor.get("email"),
        "title": "New Student Awaiting Approval",
        "message": f"{email} selected you as counselor and is waiting for login approval.",
        "type": "info",
        "isRead": False,
        "meta": {"studentEmail": email, "action": "student_onboarding_counselor_selected"},
        "createdAt": now,
    })

    return {
        "success": True,
        "message": "Counselor selected successfully",
        "counselor": serialize_counselor(counselor),
    }

@router.post("/submit_for_verification")
def submit_profile_for_verification(user=Depends(student_auth)):
    """Mark current student's profile as pending profile verification.

    This endpoint allows students to submit or resubmit their profile for counselor verification.
    It clears any previous personal-data rejection and sets onboardingStatus to pending_profile_verification.
    """
    email = user.get("email")
    if not email:
        raise HTTPException(status_code=401, detail="Authentication required")

    student = users.find_one({"email": email, "role": "student"})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    profile = profiles.find_one({"email": email}) or {}

    now = datetime.utcnow()
    from shared.core.onboarding_contract import STUDENT_ONBOARDING_STATUS

    updates = {
        "onboardingStatus": STUDENT_ONBOARDING_STATUS["PENDING_PROFILE_VERIFICATION"],
        "isOnboardingComplete": False,
        "isActive": False,
        "lastPersonalDataRejection": None,
        "profileSubmittedAt": now,
        "updatedAt": now,
    }

    users.update_one({"_id": student["_id"]}, {"$set": updates})

    # Ensure a profile doc exists
    profiles.update_one({"email": email}, {"$setOnInsert": {"email": email, "createdAt": now}}, upsert=True)

    # Notify chosen counselor or assigned counselor(s)
    try:
        counselors = []
        counselor_id = str(student.get("counselorId") or profile.get("counselorId") or "").strip()
        if counselor_id and ObjectId.is_valid(counselor_id):
            chosen_counselor = users.find_one({"_id": ObjectId(counselor_id), "role": "counselor"}, {"email": 1})
            if chosen_counselor:
                counselors.append(chosen_counselor)

        if not counselors:
            counselors = list(users.find({"role": "counselor", "assignedStudents": email}, {"email": 1}))

        for c in counselors:
            notifications.insert_one({
                "email": c.get("email"),
                "title": "Student Profile Submitted",
                "message": f"{email} has submitted their profile for verification.",
                "type": "info",
                "isRead": False,
                "meta": {"studentEmail": email},
                "createdAt": now,
            })
    except Exception:
        # Non-fatal: don't block on notification failures
        pass

    return {"success": True, "message": "Profile submitted for counselor verification"}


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
          counselor_user = users.find_one({"_id": ObjectId(counselor_id), "role": "counselor"}, {"password": 0})
      elif "@" in counselor_id:
          counselor_user = users.find_one({"email": {"$regex": f"^{re.escape(counselor_id)}$", "$options": "i"}, "role": "counselor"}, {"password": 0})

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
    profile_parent_details = profile.get("parentDetails") if isinstance(profile, dict) else None
    parent_user = users.find_one(
        {
            "role": "parent",
            "$or": [
                {"childEmail": email_regex} if email_regex else {"childEmail": "__missing__"},
                {"studentEmail": email_regex} if email_regex else {"studentEmail": "__missing__"}
            ]
        },
        {"password": 0}  # Exclude only password, include all other fields
    )

    if profile_parent_details or parent_user:
        parent_details = {
            "id": str(
                (profile_parent_details or {}).get("id")
                or (parent_user.get("_id") if parent_user else "")
                or ""
            ) or None,
            "name": (
                (profile_parent_details or {}).get("name")
                or (
                    f"{parent_user.get('firstName', '')} {parent_user.get('lastName', '')}".strip()
                    if parent_user
                    else ""
                )
                or (parent_user.get("name") if parent_user else "")
                or ""
            ),
            "email": (profile_parent_details or {}).get("email") or (parent_user.get("email") if parent_user else None),
            "phone": (profile_parent_details or {}).get("phone") or (parent_user.get("phone") if parent_user else None),
            "relation": (profile_parent_details or {}).get("relation") or (parent_user.get("relation") if parent_user else None),
        }

    profile_data = {
        "firstName": user_data.get("firstName"),
        "lastName": user_data.get("lastName"),
        "email": user_data.get("email"),
        "phone": user_data.get("phone"),
        "rollNumber": user_data.get("rollNumber"),

        "branch": (profile.get("branch") if profile else None) or user_data.get("branch") or user_data.get("programCode"),
        "programCode": (profile.get("programCode") if profile else None) or user_data.get("programCode") or ((profile or {}).get("studentEmailMeta") or user_data.get("studentEmailMeta") or {}).get("programCode"),
        "branchName": (profile.get("branchName") if profile else None) or user_data.get("branchName") or ((profile or {}).get("studentEmailMeta") or user_data.get("studentEmailMeta") or {}).get("branchName"),
        "collegeName": (profile.get("collegeName") if profile else None) or user_data.get("collegeName") or ((profile or {}).get("studentEmailMeta") or user_data.get("studentEmailMeta") or {}).get("collegeName"),
        "admissionYear": (profile.get("admissionYear") if profile else None) or user_data.get("admissionYear"),
        "passoutYear": (profile.get("passoutYear") if profile else None) or user_data.get("passoutYear"),
        "studentType": (profile.get("studentType") if profile else None) or user_data.get("studentType"),
        "studentEmailMeta": (profile.get("studentEmailMeta") if profile else None) or user_data.get("studentEmailMeta"),
        "section": profile.get("section") if profile else None,
        "year": profile.get("year") if profile else None,
        "cgpa": profile.get("cgpa") if profile else None,
        "backlogs": profile.get("backlogs") if profile else None,
        "gender": (profile.get("gender") if profile else None) or (profile.get("sex") if profile else None),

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
        "counselorId": profile.get("counselorId") if profile else user_data.get("counselorId"),
        "counselorEmail": profile.get("counselorEmail") if profile else user_data.get("counselorEmail"),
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
    student_doc = users.find_one({"email": user["email"], "role": "student"}) or {}
    status_key = str(student_doc.get("onboardingStatus") or "").lower()
    has_counselor = bool(student_doc.get("counselorId") or student_doc.get("counselorEmail"))
    login_rejected = bool(student_doc.get("lastLoginRejection"))
    counselor_locked = (
        has_counselor
        and status_key in {"pending_login_approval", "login_approved", "pending_profile_verification"}
        and not login_rejected
    )

    user_update = {}
    if data.firstName is not None:
        user_update["firstName"] = data.firstName
    if data.lastName is not None:
        user_update["lastName"] = data.lastName
    if data.phone is not None:
        user_update["phone"] = data.phone
    if data.counselorId is not None:
        if counselor_locked and str(data.counselorId) != str(student_doc.get("counselorId") or ""):
            raise HTTPException(
                status_code=403,
                detail="Counselor cannot be changed while onboarding approval is in progress.",
            )
        user_update["counselorId"] = data.counselorId

    if user_update:
        users.update_one(
            {"email": user["email"]},
            {"$set": user_update}
        )

    # -----------------------
    # UPDATE PROFILES COLLECTION
    # -----------------------
    profile_update = {}

    # O-06/O-07: ignore client attempts to overwrite formula branch identity
    # Keep branch/programCode server-owned from OAuth email parse.
    if data.gender is not None:
        gender_value = str(data.gender).strip()
        if gender_value:
            profile_update["gender"] = gender_value
    if data.section is not None:
        profile_update["section"] = data.section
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
    if data.counselorId is not None:
        if counselor_locked and str(data.counselorId) != str(student_doc.get("counselorId") or ""):
            raise HTTPException(
                status_code=403,
                detail="Counselor cannot be changed while onboarding approval is in progress.",
            )
        counselor_id = str(data.counselorId).strip()
        if counselor_id:
            counselor = None
            if ObjectId.is_valid(counselor_id):
                counselor = users.find_one({"_id": ObjectId(counselor_id), "role": "counselor"}, {"_id": 1, "email": 1})
            else:
                counselor = users.find_one({"email": counselor_id, "role": "counselor"}, {"_id": 1, "email": 1})

            if not counselor:
                raise HTTPException(status_code=400, detail="Selected counselor not found")

            previous_profile = profiles.find_one({"email": user["email"]}, {"counselorId": 1}) or {}
            previous_counselor_id = str(previous_profile.get("counselorId") or "").strip()

            if previous_counselor_id and previous_counselor_id != str(counselor["_id"]):
                try:
                    users.update_one(
                        {"_id": ObjectId(previous_counselor_id), "role": "counselor"},
                        {"$pull": {"assignedStudents": user["email"]}},
                    )
                except Exception:
                    pass

            profile_update["counselorId"] = str(counselor["_id"])
            profile_update["counselorEmail"] = counselor.get("email")

            users.update_one(
                {"_id": counselor["_id"], "role": "counselor"},
                {"$addToSet": {"assignedStudents": user["email"]}},
            )
        else:
            profile_update["counselorId"] = None
            profile_update["counselorEmail"] = None

    # Parent / guardian details (editable by student)
    if getattr(data, 'parentDetails', None) is not None:
        try:
            profile_update["parentDetails"] = data.parentDetails.dict()
        except Exception:
            profile_update["parentDetails"] = data.parentDetails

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

