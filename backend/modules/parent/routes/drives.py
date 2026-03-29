"""
Parent Placement Drives Routes
View active and upcoming placement drives
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import drives, applications, profiles
from bson import ObjectId
from datetime import datetime
from typing import Optional

router = APIRouter(prefix="/api/parent/drives")


@router.get("")
async def get_placement_drives(
    status: Optional[str] = "active",
    current_user: dict = Depends(require_parent)
):
    """
    Get placement drives information
    - Active drives (ongoing)
    - Upcoming drives
    - Past drives
    - Shows if child has applied
    - Shows eligibility status
    """
    child_email = current_user.get("childEmail")
    
    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")
    
    # Get child's profile for eligibility checking
    child_profile = profiles.find_one({"email": child_email})
    if not child_profile:
        raise HTTPException(404, "Child profile not found")
    
    # Get child's applications
    child_applications = list(applications.find({"email": child_email}))
    applied_drive_ids = [app.get("driveId") for app in child_applications]
    
    # Build query based on status
    query = {}
    if status == "active":
        query["status"] = {"$in": ["active", "Active"]}
        query["isExpired"] = {"$ne": True}
    elif status == "upcoming":
        query["status"] = {"$in": ["active", "Active"]}
        query["isExpired"] = {"$ne": True}
        query["deadline"] = {"$gte": datetime.utcnow()}
    elif status == "closed":
        query["status"] = {"$in": ["closed", "Closed"]}
    
    # Get drives
    drive_list = list(drives.find(query).sort("deadline", -1))
    
    # Format drives with eligibility and application status
    formatted_drives = []
    for drive in drive_list:
        drive_id = str(drive.get("_id"))
        
        # Check eligibility
        eligibility = drive.get("eligibilityCriteria", {})
        min_cgpa = eligibility.get("cgpa", eligibility.get("minCGPA", 0))
        allowed_branches = eligibility.get("branches", [])
        max_backlogs = eligibility.get("backlogs", eligibility.get("maxBacklogs", 999))
        
        child_cgpa = child_profile.get("cgpa", 0.0)
        child_branch = child_profile.get("branch", "")
        child_backlogs = child_profile.get("backlogs", 0)
        
        is_eligible = True
        eligibility_reasons = []
        
        if child_cgpa < min_cgpa:
            is_eligible = False
            eligibility_reasons.append(f"CGPA below requirement ({min_cgpa})")
        
        if allowed_branches and child_branch not in allowed_branches:
            is_eligible = False
            eligibility_reasons.append(f"Branch not eligible")
        
        if child_backlogs > max_backlogs:
            is_eligible = False
            eligibility_reasons.append(f"Too many backlogs (max: {max_backlogs})")
        
        # Check if child has applied
        has_applied = drive_id in applied_drive_ids
        
        # Get application status if applied
        application_status = None
        if has_applied:
            app = next((a for a in child_applications if a.get("driveId") == drive_id), None)
            if app:
                application_status = app.get("status", "pending")
        
        formatted_drives.append({
            "id": drive_id,
            "companyName": drive.get("companyName") or drive.get("company", "Unknown"),
            "role": drive.get("role", "N/A"),
            "package": drive.get("package") or (f"{drive.get('ctc')} LPA" if drive.get("ctc") is not None else "N/A"),
            "description": drive.get("description", ""),
            "eligibilityCriteria": eligibility,
            "driveDate": drive.get("driveDate", None),
            "lastDate": drive.get("lastDate") or drive.get("deadline"),
            "location": drive.get("location", "N/A"),
            "jobType": drive.get("jobType", "Full-time"),
            "status": drive.get("status", "Active"),
            "driveCode": drive.get("driveCode", "N/A"),
            # Parent-specific fields
            "isChildEligible": is_eligible,
            "eligibilityReasons": eligibility_reasons if not is_eligible else [],
            "hasChildApplied": has_applied,
            "childApplicationStatus": application_status
        })
    
    return {
        "success": True,
        "count": len(formatted_drives),
        "drives": formatted_drives
    }
