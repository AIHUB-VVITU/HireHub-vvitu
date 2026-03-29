"""
Parent Applications Tracking Routes
View all child's job applications with detailed status
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import applications, drives, profiles
from bson import ObjectId
from datetime import datetime
from typing import Optional

router = APIRouter(prefix="/api/parent/applications")


@router.get("")
async def get_applications(
    status: Optional[str] = None,
    current_user: dict = Depends(require_parent)
):
    """
    Get all applications of child
    - Filter by status (optional)
    - Returns application details with company info
    """
    child_email = current_user.get("childEmail")
    
    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")
    
    # Build query
    query = {"email": child_email}
    if status:
        query["status"] = status
    
    # Get applications
    app_list = list(applications.find(query).sort("appliedDate", -1))
    
    # Format applications with drive details
    formatted_apps = []
    for app in app_list:
        drive_id = app.get("driveId")
        drive_info = {}
        company_name = app.get("companyName") or "Unknown"
        role = app.get("role") or "N/A"
        package = app.get("package") or "N/A"

        if drive_id:
            try:
                drive = drives.find_one({"_id": ObjectId(drive_id)})
                if drive:
                    # Use company info from drive if application doesn't have it
                    if not app.get("companyName"):
                        company_name = drive.get("company") or drive.get("companyName", "Unknown")
                    if not app.get("role"):
                        role = drive.get("role", "N/A")
                    if not app.get("package"):
                        package = drive.get("ctc") or drive.get("package", "N/A")

                    drive_info = {
                        "eligibilityCriteria": drive.get("eligibilityCriteria", {}),
                        "driveDate": drive.get("postedDate", None),
                        "lastDate": drive.get("deadline", None),
                        "jobDescription": drive.get("description", "N/A")
                    }
            except:
                pass

        formatted_apps.append({
            "id": str(app.get("_id")),
            "companyName": company_name,
            "role": role,
            "package": package,
            "status": app.get("status", "pending"),
            "appliedDate": app.get("appliedDate", datetime.utcnow()),
            "driveCode": app.get("driveCode", "N/A"),
            "driveInfo": drive_info
        })
    
    return {
        "success": True,
        "count": len(formatted_apps),
        "applications": formatted_apps
    }


@router.get("/{application_id}")
async def get_application_details(
    application_id: str,
    current_user: dict = Depends(require_parent)
):
    """
    Get detailed information about a specific application
    """
    child_email = current_user.get("childEmail")
    
    if not child_email:
        raise HTTPException(400, "Child email not found in parent profile")
    
    # Get application
    try:
        app = applications.find_one({
            "_id": ObjectId(application_id),
            "email": child_email  # Ensure it's the parent's child
        })
    except:
        raise HTTPException(400, "Invalid application ID")
    
    if not app:
        raise HTTPException(404, "Application not found")
    
    # Get drive details
    drive_info = {}
    drive_id = app.get("driveId")
    if drive_id:
        try:
            drive = drives.find_one({"_id": ObjectId(drive_id)})
            if drive:
                drive_info = {
                    "companyName": drive.get("company") or drive.get("companyName", "Unknown"),
                    "description": drive.get("description", "N/A"),
                    "eligibilityCriteria": drive.get("eligibilityCriteria", {}),
                    "package": drive.get("ctc") or drive.get("package", "N/A"),
                    "role": drive.get("role", "N/A"),
                    "driveDate": drive.get("postedDate", None),
                    "lastDate": drive.get("deadline", None),
                    "location": drive.get("location", "N/A"),
                    "jobType": drive.get("jobType", "Full-time")
                }
        except:
            pass

    # Use drive info as fallback if application doesn't have company/role
    app_company = app.get("companyName") or drive_info.get("companyName", "Unknown")
    app_role = app.get("role") or drive_info.get("role", "N/A")
    app_package = app.get("package") or drive_info.get("package", "N/A")

    return {
        "success": True,
        "application": {
            "id": str(app.get("_id")),
            "companyName": app_company,
            "role": app_role,
            "package": app_package,
            "status": app.get("status", "pending"),
            "appliedDate": app.get("appliedDate", datetime.utcnow()),
            "driveCode": app.get("driveCode", "N/A")
        },
        "driveDetails": drive_info
    }
