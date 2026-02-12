from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from core.database import drives, applications, announcements, profiles
from auth.auth_middleware import student_auth

router = APIRouter(prefix="/drives", tags=["Drives"])


# ----------------------------------
# HELPER: SERIALIZE DRIVE WITH TRANSPARENCY METRICS
# ----------------------------------
def serialize_drive(drive, include_metrics=True):
    base_data = {
        "id": str(drive["_id"]),
        "driveCode": drive.get("driveCode"),
        "company": drive.get("company"),
        "role": drive.get("role"),
        "purpose": drive.get("purpose"),
        "ctc": drive.get("ctc"),
        "ctcBreakdown": drive.get("ctcBreakdown"),
        "location": drive.get("location"),
        "deadline": drive.get("deadline"),
        "postedDate": drive.get("postedDate"),
        "description": drive.get("description"),
        "selectionProcess": drive.get("selectionProcess", []),
        "requiredDocuments": drive.get("requiredDocuments", []),
        "eligibilityCriteria": drive.get("eligibilityCriteria", {}),
        "isExpired": drive.get("isExpired", False)
    }
    
    # Add transparency metrics if requested
    if include_metrics:
        drive_id = str(drive["_id"])
        criteria = drive.get("eligibilityCriteria", {})
        
        # Calculate eligible count
        all_profiles = list(profiles.find({}))
        eligible_count = sum(1 for p in all_profiles if is_eligible(p, criteria))
        
        # Get application count
        application_count = applications.count_documents({"driveId": drive_id})
        
        # Get view count (if field exists, default to 0)
        view_count = drive.get("viewCount", 0)
        
        base_data["transparencyMetrics"] = {
            "eligibleCount": eligible_count,
            "viewCount": view_count,
            "appliedCount": application_count
        }
    
    return base_data


# ----------------------------------
# HELPER: CHECK ELIGIBILITY
# ----------------------------------
def is_eligible(profile, criteria):
    """Check if a profile meets eligibility criteria"""
    if not criteria:
        return True
    
    # Check branch
    branches = criteria.get("branches", [])
    if branches and profile.get("branch") not in branches:
        return False
    
    # Check CGPA
    min_cgpa = criteria.get("minCGPA", 0)
    if profile.get("cgpa", 0) < min_cgpa:
        return False
    
    # Check backlogs
    max_backlogs = criteria.get("maxBacklogs", 999)
    if profile.get("backlogs", 0) > max_backlogs:
        return False
    
    # Check year
    allowed_years = criteria.get("year", [])
    if allowed_years and profile.get("year") not in allowed_years:
        return False
    
    return True


# ----------------------------------
# GET ALL DRIVES WITH FILTERS & SORTING
# ----------------------------------
@router.get("")
def get_all_drives(
    sort_by: str = "postedDate",  # postedDate, deadline, ctc, company
    order: str = "desc",  # asc, desc
    filter_eligible: bool = False,
    min_ctc: float = None,
    max_ctc: float = None,
    location: str = None,
    user=Depends(student_auth)
):
    """Get all drives with optional filtering and sorting"""
    from core.database import profiles
    
    query = {}
    
    # Apply filters
    if min_ctc is not None:
        query["ctc"] = {"$gte": min_ctc}
    if max_ctc is not None:
        if "ctc" in query:
            query["ctc"]["$lte"] = max_ctc
        else:
            query["ctc"] = {"$lte": max_ctc}
    
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    
    # Get all drives
    all_drives = list(drives.find(query))
    
    # Filter by eligibility if requested
    if filter_eligible:
        email = user.get("email")
        profile = profiles.find_one({"email": email})
        
        if profile:
            eligible_drives = []
            for drive in all_drives:
                criteria = drive.get("eligibilityCriteria", {})
                if is_eligible(profile, criteria):
                    eligible_drives.append(drive)
            all_drives = eligible_drives
    
    # Sort drives
    sort_order = -1 if order == "desc" else 1
    sort_field_map = {
        "postedDate": "postedDate",
        "deadline": "deadline",
        "ctc": "ctc",
        "company": "company"
    }
    
    sort_field = sort_field_map.get(sort_by, "postedDate")
    all_drives.sort(key=lambda x: x.get(sort_field, ""), reverse=(sort_order == -1))
    
    return [serialize_drive(d) for d in all_drives]


# ----------------------------------
# GET ACTIVE DRIVES
# ----------------------------------
@router.get("/active")
def get_active_drives(user=Depends(student_auth)):
    return [serialize_drive(d) for d in drives.find({"isExpired": False})]


# ----------------------------------
# GET DRIVE BY ID OR CODE
# ----------------------------------
@router.get("/{drive_id}")
def get_drive_by_id(drive_id: str, user=Depends(student_auth)):
    drive = None

    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})

    if not drive:
        drive = drives.find_one({"driveCode": drive_id})

    if not drive:
        return {
            "exists": False,
            "message": "Drive archived or removed"
        }
    
    # Increment view count
    drives.update_one(
        {"_id": drive["_id"]},
        {"$inc": {"viewCount": 1}}
    )
    
    # Reload drive with updated count
    drive = drives.find_one({"_id": drive["_id"]})

    return serialize_drive(drive)


# ----------------------------------
# GET DRIVE STATS
# ----------------------------------
@router.get("/{drive_id}/stats")
def get_drive_stats(drive_id: str, user=Depends(student_auth)):
    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        drive = drives.find_one({"driveCode": drive_id})
    
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
    
    drive_db_id = str(drive["_id"])
    criteria = drive.get("eligibilityCriteria", {})
    
    # Count total eligible students
    all_profiles = list(profiles.find({}))
    eligible_count = sum(1 for p in all_profiles if is_eligible(p, criteria))
    
    # Count applications by status
    all_applications = list(applications.find({"driveId": drive_db_id}))
    total_applied = len(all_applications)
    shortlisted = sum(1 for a in all_applications if a.get("status") == "Shortlisted")
    interviewed = sum(1 for a in all_applications if a.get("status") == "Interviewed")
    selected = sum(1 for a in all_applications if a.get("status") == "Selected")
    
    # Calculate rates
    application_rate = (total_applied / eligible_count * 100) if eligible_count > 0 else 0
    selection_rate = (selected / total_applied * 100) if total_applied > 0 else 0
    
    return {
        "totalEligible": eligible_count,
        "totalApplied": total_applied,
        "shortlisted": shortlisted,
        "interviewed": interviewed,
        "selected": selected,
        "applicationRate": round(application_rate, 2),
        "selectionRate": round(selection_rate, 2)
    }


# ----------------------------------
# APPLY TO DRIVE
# ----------------------------------
@router.post("/{drive_id}/apply")
def apply_to_drive(drive_id: str, data: dict, user=Depends(student_auth)):
    email = user["email"]

    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})

    if not drive:
        drive = drives.find_one({"driveCode": drive_id})

    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")

    drive_db_id = str(drive["_id"])
    drive_code = drive.get("driveCode")

    # Prevent duplicate application
    if applications.find_one({"email": email, "driveId": drive_db_id}):
        raise HTTPException(status_code=400, detail="Already applied")

    # Save application
    applications.insert_one({
        "email": email,
        "driveId": drive_db_id,
        "driveCode": drive_code,
        "status": "applied",
        "appliedDate": datetime.utcnow().isoformat()
    })

    # ✅ DISABLE RELATED ANNOUNCEMENTS FOR THIS STUDENT
    announcements.update_many(
        {"relatedDrive": drive_code},
        {"$addToSet": {"disabledFor": email}}
    )

    return {"message": "Application submitted successfully"}
