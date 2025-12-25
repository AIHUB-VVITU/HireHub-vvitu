# eligibility/eligibility_routes.py

from fastapi import APIRouter, Depends, HTTPException
from core.database import profiles, drives
from auth.auth_middleware import student_auth

router = APIRouter(prefix="/eligibility", tags=["Eligibility"])


@router.get("/{drive_id}")
def check_eligibility(drive_id: str, user=Depends(student_auth)):
    profile = profiles.find_one({"rollno": user["rollno"]})
    drive = drives.find_one({"_id": drive_id})

    if not profile or not drive:
        raise HTTPException(status_code=404, detail="Profile or Drive not found")

    eligibility = drive.get("eligibilityCriteria", {})

    cgpa_ok = profile.get("cgpa", 0) >= eligibility.get("minCGPA", 0)
    branch_ok = profile.get("branch") in eligibility.get("branches", [])
    backlogs_ok = profile.get("backlogs", 0) <= eligibility.get("maxBacklogs", 0)

    missing_skills = list(
        set(eligibility.get("skills", [])) -
        set(profile.get("skills", []))
    )

    extra_fields_required = "skills" not in profile

    return {
        "eligible": cgpa_ok and branch_ok and backlogs_ok and not missing_skills,
        "cgpa_ok": cgpa_ok,
        "branch_ok": branch_ok,
        "backlogs_ok": backlogs_ok,
        "missing_skills": missing_skills,
        "extra_fields_required": extra_fields_required
    }
