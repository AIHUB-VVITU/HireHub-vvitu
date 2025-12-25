# resources/resource_routes.py

from fastapi import APIRouter, Depends, HTTPException
from core.database import (
    success_stories,
    interview_prep,
    templates,
    drives,
    profiles
)
from auth.auth_middleware import student_auth

router = APIRouter(prefix="/resources", tags=["Resources"])


@router.get("/success-stories")
def get_stories():
    return list(success_stories.find({}, {"_id": 0}))


@router.get("/success-stories/featured")
def get_featured():
    return list(success_stories.find({"is_featured": True}, {"_id": 0}))


@router.get("/interview-prep")
def get_prep():
    return list(interview_prep.find({}, {"_id": 0}))


@router.get("/interview-prep/{category}")
def get_prep_by_category(category: str):
    return list(interview_prep.find({"category": category}, {"_id": 0}))


@router.get("/templates")
def get_templates():
    return list(templates.find({}, {"_id": 0}))


@router.get("/compare/jobs/{job1}/{job2}")
def compare_jobs(job1: str, job2: str):
    j1 = drives.find_one({"_id": job1}, {"_id": 0})
    j2 = drives.find_one({"_id": job2}, {"_id": 0})

    if not j1 or not j2:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_1": j1,
        "job_2": j2
    }


@router.get("/compare/profile/{job_id}")
def compare_profile_with_job(job_id: str, user=Depends(student_auth)):
    profile = profiles.find_one({"rollno": user["rollno"]})
    job = drives.find_one({"_id": job_id})

    if not profile or not job:
        raise HTTPException(status_code=404, detail="Profile or Job not found")

    eligibility = job.get("eligibilityCriteria", {})

    missing_skills = list(
        set(eligibility.get("skills", [])) -
        set(profile.get("skills", []))
    )

    return {
        "eligible": (
            profile.get("cgpa", 0) >= eligibility.get("minCGPA", 0) and
            profile.get("branch") in eligibility.get("branches", []) and
            profile.get("backlogs", 0) <= eligibility.get("maxBacklogs", 0)
        ),
        "cgpa_ok": profile.get("cgpa", 0) >= eligibility.get("minCGPA", 0),
        "branch_ok": profile.get("branch") in eligibility.get("branches", []),
        "backlogs_ok": profile.get("backlogs", 0) <= eligibility.get("maxBacklogs", 0),
        "missing_skills": missing_skills,
        "profile_skills": profile.get("skills", []),
        "job_required_skills": eligibility.get("skills", [])
    }
