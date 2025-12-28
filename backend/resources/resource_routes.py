# resources/resource_routes.py

from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime
from core.database import (
    success_stories,
    interview_prep,
    templates,
    drives,
    profiles,
    resources
)
from auth.auth_middleware import student_auth, admin_auth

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


# ----------------------------------
# HELPER FUNCTIONS FOR RESOURCES HUB
# ----------------------------------
def serialize_resource(r):
    return {
        "id": str(r["_id"]),
        "title": r.get("title"),
        "category": r.get("category"),
        "resourceType": r.get("resourceType"),
        "description": r.get("description"),
        "url": r.get("url"),
        "tags": r.get("tags", []),
        "uploadedBy": r.get("uploadedBy"),
        "uploadedAt": r.get("uploadedAt"),
        "isActive": r.get("isActive", True),
        "views": r.get("views", 0),
        "upvotes": r.get("upvotes", 0),
        "upvotedBy": r.get("upvotedBy", []),
        "difficulty": r.get("difficulty", "Intermediate"),
        "company": r.get("company", ""),
        "bookmarkedBy": r.get("bookmarkedBy", []),
        "completedBy": r.get("completedBy", []),
        "averageRating": r.get("averageRating", 0),
        "reviewCount": r.get("reviewCount", 0),
        "reviews": r.get("reviews", []),
        "downloads": r.get("downloads", 0)
    }


# ----------------------------------
# GET ALL RESOURCES HUB ITEMS
# ----------------------------------
@router.get("/hub")
def get_all_hub_resources(category: str = None, user=Depends(student_auth)):
    """Get all active resources from hub, optionally filtered by category"""
    query = {"isActive": True}
    if category:
        query["category"] = category
    
    all_resources = resources.find(query).sort("uploadedAt", -1)
    return [serialize_resource(r) for r in all_resources]


# ----------------------------------
# GET RESOURCE BY ID
# ----------------------------------
@router.get("/hub/{resource_id}")
def get_hub_resource(resource_id: str, user=Depends(student_auth)):
    """Get a specific resource and increment view count"""
    resource = resources.find_one({"_id": ObjectId(resource_id)})
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    # Increment view count
    resources.update_one(
        {"_id": ObjectId(resource_id)},
        {"$inc": {"views": 1}}
    )
    
    return serialize_resource(resource)


# ----------------------------------
# UPLOAD RESOURCE (ADMIN)
# ----------------------------------
@router.post("/hub")
def upload_hub_resource(data: dict, admin=Depends(admin_auth)):
    """Admin uploads a new resource to the hub"""
    resource = {
        "title": data.get("title"),
        "category": data.get("category"),  # Aptitude, Technical, Coding, HR, Mock Tests, Resume, Interview, Company-Specific
        "resourceType": data.get("resourceType"),  # PDF, Video, Link, Practice
        "description": data.get("description"),
        "url": data.get("url"),
        "tags": data.get("tags", []),
        "difficulty": data.get("difficulty", "Intermediate"),  # Beginner, Intermediate, Advanced
        "company": data.get("company", ""),  # Company name if company-specific
        "uploadedBy": admin.get("email"),
        "uploadedAt": datetime.utcnow(),
        "isActive": True,
        "views": 0,
        "upvotes": 0,
        "upvotedBy": [],
        "bookmarkedBy": [],
        "completedBy": [],
        "averageRating": 0,
        "reviewCount": 0,
        "reviews": [],
        "downloads": 0
    }
    
    result = resources.insert_one(resource)
    return {"message": "Resource uploaded successfully", "id": str(result.inserted_id)}


# ----------------------------------
# UPVOTE RESOURCE
# ----------------------------------
@router.post("/hub/{resource_id}/upvote")
def upvote_hub_resource(resource_id: str, user=Depends(student_auth)):
    """Student upvotes a resource"""
    email = user["email"]
    resource = resources.find_one({"_id": ObjectId(resource_id)})
    
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    upvoted_by = resource.get("upvotedBy", [])
    
    # Toggle upvote
    if email in upvoted_by:
        # Remove upvote
        resources.update_one(
            {"_id": ObjectId(resource_id)},
            {
                "$pull": {"upvotedBy": email},
                "$inc": {"upvotes": -1}
            }
        )
        return {"message": "Upvote removed", "upvoted": False}
    else:
        # Add upvote
        resources.update_one(
            {"_id": ObjectId(resource_id)},
            {
                "$addToSet": {"upvotedBy": email},
                "$inc": {"upvotes": 1}
            }
        )
        return {"message": "Resource upvoted", "upvoted": True}


# ----------------------------------
# BOOKMARK RESOURCE
# ----------------------------------
@router.post("/hub/{resource_id}/bookmark")
def bookmark_hub_resource(resource_id: str, user=Depends(student_auth)):
    """Student bookmarks/unbookmarks a resource"""
    email = user["email"]
    resource = resources.find_one({"_id": ObjectId(resource_id)})
    
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    bookmarked_by = resource.get("bookmarkedBy", [])
    
    # Toggle bookmark
    if email in bookmarked_by:
        resources.update_one(
            {"_id": ObjectId(resource_id)},
            {"$pull": {"bookmarkedBy": email}}
        )
        return {"message": "Bookmark removed", "bookmarked": False}
    else:
        resources.update_one(
            {"_id": ObjectId(resource_id)},
            {"$addToSet": {"bookmarkedBy": email}}
        )
        return {"message": "Resource bookmarked", "bookmarked": True}


# ----------------------------------
# MARK RESOURCE AS COMPLETE
# ----------------------------------
@router.post("/hub/{resource_id}/complete")
def mark_resource_complete(resource_id: str, user=Depends(student_auth)):
    """Student marks a resource as completed"""
    email = user["email"]
    resource = resources.find_one({"_id": ObjectId(resource_id)})
    
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    completed_by = resource.get("completedBy", [])
    
    # Toggle completion
    if email in completed_by:
        resources.update_one(
            {"_id": ObjectId(resource_id)},
            {"$pull": {"completedBy": email}}
        )
        return {"message": "Marked as incomplete", "completed": False}
    else:
        resources.update_one(
            {"_id": ObjectId(resource_id)},
            {"$addToSet": {"completedBy": email}}
        )
        return {"message": "Marked as complete", "completed": True}


# ----------------------------------
# ADD REVIEW TO RESOURCE
# ----------------------------------
@router.post("/hub/{resource_id}/review")
def add_resource_review(resource_id: str, data: dict, user=Depends(student_auth)):
    """Student adds a review and rating to a resource"""
    email = user["email"]
    rating = data.get("rating", 5)
    comment = data.get("comment", "")
    
    resource = resources.find_one({"_id": ObjectId(resource_id)})
    
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    review = {
        "email": email,
        "name": user.get("name", "Student"),
        "rating": rating,
        "comment": comment,
        "createdAt": datetime.utcnow()
    }
    
    # Add review
    resources.update_one(
        {"_id": ObjectId(resource_id)},
        {"$push": {"reviews": review}}
    )
    
    # Recalculate average rating
    updated_resource = resources.find_one({"_id": ObjectId(resource_id)})
    reviews = updated_resource.get("reviews", [])
    avg_rating = sum(r["rating"] for r in reviews) / len(reviews) if reviews else 0
    
    resources.update_one(
        {"_id": ObjectId(resource_id)},
        {
            "$set": {
                "averageRating": round(avg_rating, 1),
                "reviewCount": len(reviews)
            }
        }
    )
    
    return {"message": "Review added successfully"}


# ----------------------------------
# TRACK DOWNLOAD
# ----------------------------------
@router.post("/hub/{resource_id}/download")
def track_resource_download(resource_id: str, user=Depends(student_auth)):
    """Track when a student downloads a resource"""
    resource = resources.find_one({"_id": ObjectId(resource_id)})
    
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    resources.update_one(
        {"_id": ObjectId(resource_id)},
        {"$inc": {"downloads": 1}}
    )
    
    return {"message": "Download tracked"}


# ----------------------------------
# GET CATEGORIES
# ----------------------------------
@router.get("/hub/categories/all")
def get_hub_categories(user=Depends(student_auth)):
    """Get all resource categories"""
    return {
        "categories": [
            {"value": "Aptitude", "label": "Aptitude", "icon": "🧠"},
            {"value": "Technical", "label": "Technical", "icon": "💻"},
            {"value": "Coding", "label": "Coding", "icon": "⚡"},
            {"value": "HR", "label": "HR & Behavioral", "icon": "🗣️"},
            {"value": "Mock Tests", "label": "Mock Tests", "icon": "📝"}
        ]
    }
