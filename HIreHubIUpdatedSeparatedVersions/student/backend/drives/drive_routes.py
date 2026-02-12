from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from core.database import drives, applications, profiles, db
from auth.auth_middleware import student_auth, admin_auth
from pydantic import BaseModel

router = APIRouter(prefix="/drives", tags=["Drives"])

# Placement contacts collection
placement_contacts = db.placement_contacts

# Drive updates collection
drive_updates = db.drive_updates


# ----------------------------------
# PYDANTIC MODELS FOR DRIVE UPDATES
# ----------------------------------
class DriveUpdateCreate(BaseModel):
    content: str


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
        "isExpired": drive.get("isExpired", False),
        # ADD THESE NEW FIELDS:
        "responsibilities": drive.get("responsibilities", []),
        "requiredSkills": drive.get("requiredSkills", []),
        "preferredSkills": drive.get("preferredSkills", [])
    }
    
    # Add contact person who announced this drive
    announced_by_email = drive.get("announcedBy")
    if announced_by_email:
        # Try exact email match first
        contact_person = placement_contacts.find_one({"email": announced_by_email, "isAvailable": True})
        # If not found, try case-insensitive match
        if not contact_person:
            contact_person = placement_contacts.find_one({
                "email": {"$regex": f"^{announced_by_email}$", "$options": "i"},
                "isAvailable": True
            })
        if contact_person:
            base_data["contactPerson"] = {
                "id": str(contact_person["_id"]),
                "name": contact_person.get("name"),
                "role": contact_person.get("role"),
                "department": contact_person.get("department"),
                "email": contact_person.get("email"),
                "phone": contact_person.get("phone"),
                "officeHours": contact_person.get("officeHours"),
                "responsibilities": contact_person.get("responsibilities", [])
            }
        # Debug: Log if contact person not found (remove in production)
        # else:
        #     print(f"[DEBUG] Contact person not found for email: {announced_by_email}")
    
    # Add transparency metrics if requested
    if include_metrics:
        drive_id = str(drive["_id"])
        criteria = drive.get("eligibilityCriteria", {})
        
        # Calculate eligible count - use optimized query for valid profiles only
        valid_profiles = get_valid_student_profiles()
        eligible_count = sum(1 for p in valid_profiles if is_eligible(p, criteria))
        
        # Get application count - ensure we're using string driveId
        application_count = applications.count_documents({"driveId": drive_id})
        
        # Get view count (if field exists, default to 0)
        view_count = drive.get("viewCount", 0)
        
        # Debug logging (can be removed in production)
        print(f"[METRICS] Drive: {drive.get('company')} | Eligible: {eligible_count} | Applied: {application_count} | Views: {view_count}")
        
        base_data["transparencyMetrics"] = {
            "eligibleCount": eligible_count,
            "viewCount": view_count,
            "appliedCount": application_count
        }
    
    return base_data


# ----------------------------------
# HELPER: GET VALID STUDENT PROFILES
# ----------------------------------
def get_valid_student_profiles():
    """
    Get only complete/valid student profiles that can be considered for placement drives.
    This filters out incomplete profiles at the database level for efficiency.
    """
    # Query for profiles with all essential fields populated
    query = {
        "rollno": {"$exists": True, "$ne": "", "$ne": None},
        "branch": {"$exists": True, "$ne": "", "$ne": None},
        "$or": [
            {"year": {"$exists": True, "$ne": "", "$ne": None}},
            {"currentYear": {"$exists": True, "$ne": "", "$ne": None}}
        ],
        "cgpa": {"$exists": True, "$ne": None}
    }
    return list(profiles.find(query))


# ----------------------------------
# HELPER: CHECK ELIGIBILITY
# ----------------------------------
def is_eligible(profile, criteria):
    """Check if a profile meets eligibility criteria"""
    if not criteria:
        return True
    
    # Check if profile has essential fields (profile completion check)
    # Student must have these basic fields to be considered for any drive
    essential_fields = ["rollno", "branch"]
    for field in essential_fields:
        value = profile.get(field)
        if not value or (isinstance(value, str) and value.strip() == ""):
            return False
    
    # Check year separately (must exist and not be empty)
    profile_year = profile.get("year") or profile.get("currentYear")
    if not profile_year or (isinstance(profile_year, str) and profile_year.strip() == ""):
        return False
    
    # Check if CGPA exists (can be 0 but must be present)
    if profile.get("cgpa") is None:
        return False
    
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
    backlogs = profile.get("backlogs", 0) or profile.get("activeBacklogs", 0)
    if backlogs > max_backlogs:
        return False
    
    # Check year
    allowed_years = criteria.get("year", [])
    if allowed_years and profile_year not in allowed_years:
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
        
        print(f"[DEBUG] Eligibility filter requested for: {email}")
        print(f"[DEBUG] Profile found: {profile is not None}")
        
        if not profile:
            # If profile not found, return empty list (user needs to complete profile)
            print(f"[DEBUG] No profile found for {email}")
            return []
        
        print(f"[DEBUG] Profile data - branch: {profile.get('branch')}, year: {profile.get('year')}, cgpa: {profile.get('cgpa')}, rollno: {profile.get('rollno')}")
        
        eligible_drives = []
        for drive in all_drives:
            criteria = drive.get("eligibilityCriteria", {})
            is_elig = is_eligible(profile, criteria)
            if is_elig:
                eligible_drives.append(drive)
                print(f"[DEBUG] Drive {drive.get('company')} - ELIGIBLE")
            else:
                print(f"[DEBUG] Drive {drive.get('company')} - NOT ELIGIBLE - Criteria: {criteria}")
        
        print(f"[DEBUG] Total drives: {len(all_drives)}, Eligible: {len(eligible_drives)}")
        all_drives = eligible_drives
    
    # Sort drives
    from datetime import datetime
    
    sort_order = -1 if order == "desc" else 1
    sort_field_map = {
        "postedDate": "postedDate",
        "deadline": "deadline",
        "ctc": "ctc",
        "company": "company"
    }
    
    sort_field = sort_field_map.get(sort_by, "postedDate")
    
    # Helper function to convert date field to datetime for comparison
    def get_datetime_value(drive, field):
        value = drive.get(field)
        if value is None:
            return datetime(1970, 1, 1)  # Default for missing dates
        if isinstance(value, str):
            try:
                # Parse ISO format string: "2026-01-19T14:37:36.867000+00:00"
                dt = datetime.fromisoformat(value.replace('Z', '+00:00'))
                # Remove timezone info to make all datetimes naive for comparison
                return dt.replace(tzinfo=None)
            except:
                return datetime(1970, 1, 1)
        # Already a datetime object - make it naive if it has timezone
        if hasattr(value, 'tzinfo') and value.tzinfo is not None:
            return value.replace(tzinfo=None)
        return value
    
    # Handle datetime fields vs other fields with proper defaults
    if sort_field in ["postedDate", "deadline"]:
        # For datetime fields, convert strings to datetime objects
        all_drives.sort(key=lambda x: get_datetime_value(x, sort_field), reverse=(sort_order == -1))
    elif sort_field == "ctc":
        # For numeric fields, use 0 as default
        all_drives.sort(key=lambda x: x.get(sort_field, 0), reverse=(sort_order == -1))
    else:
        # For string fields (company), use empty string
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
    
    # Count total eligible students - use optimized query
    valid_profiles = get_valid_student_profiles()
    eligible_count = sum(1 for p in valid_profiles if is_eligible(p, criteria))
    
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
    result = applications.insert_one({
        "email": email,
        "driveId": drive_db_id,
        "driveCode": drive_code,
        "status": "applied",
        "appliedAt": datetime.utcnow().isoformat()
    })

    # Return the application ID so frontend can redirect to it
    return {
        "message": "Application submitted successfully",
        "applicationId": str(result.inserted_id),
        "driveId": drive_db_id
    }


# ----------------------------------
# GET ELIGIBLE STUDENTS FOR A DRIVE
# ----------------------------------
@router.get("/{drive_id}/eligible-students")
def get_eligible_students(drive_id: str, user=Depends(student_auth)):
    """Get list of all eligible students for a drive"""
    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        drive = drives.find_one({"driveCode": drive_id})
    
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
    
    drive_db_id = str(drive["_id"])
    criteria = drive.get("eligibilityCriteria", {})
    user_email = user.get("email")
    
    # Get valid student profiles only - optimized query
    valid_profiles = get_valid_student_profiles()
    
    # Get all applications for this drive
    all_applications = list(applications.find({"driveId": drive_db_id}))
    applied_emails = {app.get("email") for app in all_applications}
    
    # Get current user's profile
    user_profile = profiles.find_one({"email": user_email})
    user_rollno = user_profile.get("rollno") if user_profile else None
    
    # Import users collection to get names
    from core.database import users
    
    # Filter eligible students
    eligible_students = []
    for profile in valid_profiles:
        if is_eligible(profile, criteria):
            email = profile.get("email")
            rollno = profile.get("rollno")
            has_applied = email in applied_emails
            
            # Get name from users collection (firstName and lastName are stored there)
            user_doc = users.find_one({"email": email})
            first_name = user_doc.get("firstName", "") if user_doc else ""
            last_name = user_doc.get("lastName", "") if user_doc else ""
            
            eligible_students.append({
                "rollno": rollno,
                "name": f"{first_name} {last_name}".strip() or "Unknown",
                "branch": profile.get("branch"),
                "year": profile.get("year") or profile.get("currentYear"),
                "hasApplied": has_applied,
                "isCurrentUser": rollno == user_rollno
            })
    
    # Sort: current user (if eligible and applied) at top, then others
    eligible_students.sort(key=lambda x: (
        not (x["isCurrentUser"] and x["hasApplied"]),  # Current user with application first
        not x["hasApplied"],  # Then others who applied
        x["rollno"] or ""  # Then by roll number
    ))
    
    return {
        "driveId": drive_db_id,
        "driveCode": drive.get("driveCode"),
        "totalEligible": len(eligible_students),
        "students": eligible_students
    }


# ----------------------------------
# PLACEMENT TEAM AUTH HELPER
# ----------------------------------
def placement_team_auth(user=Depends(student_auth)):
    """Check if user is a placement team member"""
    email = user.get("email")
    # Check if email exists in placement_contacts
    contact = placement_contacts.find_one({"email": email, "isAvailable": True})
    if not contact:
        # Also check case-insensitive
        contact = placement_contacts.find_one({
            "email": {"$regex": f"^{email}$", "$options": "i"},
            "isAvailable": True
        })
    if not contact:
        raise HTTPException(status_code=403, detail="Placement team access required")
    return user


# ----------------------------------
# CREATE DRIVE UPDATE (PLACEMENT TEAM ONLY)
# ----------------------------------
@router.post("/{drive_id}/updates")
def create_drive_update(
    drive_id: str,
    update_data: DriveUpdateCreate,
    user=Depends(placement_team_auth)
):
    """Create a new update for a drive (placement team only)"""
    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        drive = drives.find_one({"driveCode": drive_id})
    
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
    
    drive_db_id = str(drive["_id"])
    email = user.get("email")
    
    # Get placement team member info
    contact = placement_contacts.find_one({"email": email, "isAvailable": True})
    if not contact:
        contact = placement_contacts.find_one({
            "email": {"$regex": f"^{email}$", "$options": "i"},
            "isAvailable": True
        })
    
    update_doc = {
        "driveId": drive_db_id,
        "driveCode": drive.get("driveCode"),
        "content": update_data.content,
        "postedBy": {
            "email": email,
            "name": contact.get("name") if contact else email,
            "role": contact.get("role") if contact else "Placement Team"
        },
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = drive_updates.insert_one(update_doc)
    update_doc["_id"] = result.inserted_id
    
    return {
        "id": str(update_doc["_id"]),
        "driveId": drive_db_id,
        "content": update_doc["content"],
        "postedBy": update_doc["postedBy"],
        "createdAt": update_doc["createdAt"].isoformat(),
        "updatedAt": update_doc["updatedAt"].isoformat()
    }


# ----------------------------------
# GET DRIVE UPDATES
# ----------------------------------
@router.get("/{drive_id}/updates")
def get_drive_updates(drive_id: str, user=Depends(student_auth)):
    """Get all updates for a drive (reverse chronological order)"""
    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        drive = drives.find_one({"driveCode": drive_id})
    
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
    
    drive_db_id = str(drive["_id"])
    
    # Get all updates for this drive, sorted by createdAt descending (newest first)
    updates = list(drive_updates.find({"driveId": drive_db_id}).sort("createdAt", -1))
    
    return [
        {
            "id": str(update["_id"]),
            "driveId": update.get("driveId"),
            "content": update.get("content"),
            "postedBy": update.get("postedBy", {}),
            "createdAt": update.get("createdAt").isoformat() if update.get("createdAt") else None,
            "updatedAt": update.get("updatedAt").isoformat() if update.get("updatedAt") else None
        }
        for update in updates
    ]
