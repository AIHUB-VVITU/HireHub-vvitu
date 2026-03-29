"""
Counselor Students Management Routes
(Only assigned students)
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from bson import ObjectId

from shared.middleware.auth import require_counselor
from shared.core.database import users, profiles, applications

router = APIRouter(prefix="/api/counselor/students")


@router.get("")
async def get_assigned_students(
    current_user: dict = Depends(require_counselor),
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None)
):
    """
    Get all students assigned to this counselor
    """
    counselor_id = current_user.get("sub")
    
    # Get counselor's assigned students
    counselor = users.find_one({"_id": ObjectId(counselor_id)})
    if not counselor:
        raise HTTPException(status_code=404, detail="Counselor not found")
    
    assigned_emails = counselor.get("assignedStudents", [])
    
    if not assigned_emails:
        return {
            "success": True,
            "students": [],
            "total": 0
        }
    
    # Build query
    query = {"email": {"$in": assigned_emails}}
    
    if search:
        query["$and"] = [
            {"email": {"$in": assigned_emails}},
            {
                "$or": [
                    {"firstName": {"$regex": search, "$options": "i"}},
                    {"lastName": {"$regex": search, "$options": "i"}},
                    {"rollNumber": {"$regex": search, "$options": "i"}}
                ]
            }
        ]
    
    if status:
        query["placementStatus"] = status
    
    # Get students
    students = list(profiles.find(query))
    
    # Enrich with application data
    result = []
    for student in students:
        student_email = student.get("email")
        
        # Count applications
        app_count = applications.count_documents({"email": student_email})
        
        result.append({
            "id": str(student["_id"]),
            "rollNumber": student.get("rollNumber"),
            "firstName": student.get("firstName"),
            "lastName": student.get("lastName"),
            "email": student.get("email"),
            "branch": student.get("branch"),
            "batch": student.get("batch"),
            "cgpa": student.get("cgpa"),
            "placementStatus": student.get("placementStatus", "active"),
            "appliedDrives": app_count
        })
    
    return {
        "success": True,
        "students": result,
        "total": len(result)
    }


@router.get("/{student_id}")
async def get_student_details(
    student_id: str,
    current_user: dict = Depends(require_counselor)
):
    """
    Get detailed student profile (only if assigned to counselor)
    """
    counselor_id = current_user.get("sub")
    
    # Verify student is assigned to counselor
    counselor = users.find_one({"_id": ObjectId(counselor_id)})
    if not counselor:
        raise HTTPException(status_code=404, detail="Counselor not found")
    
    student = profiles.find_one({"_id": ObjectId(student_id)})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Check if student is assigned to this counselor
    if student.get("email") not in counselor.get("assignedStudents", []):
        raise HTTPException(status_code=403, detail="Student not assigned to this counselor")
    
    # Get applications
    student_apps = list(applications.find({"email": student.get("email")}))
    
    return {
        "success": True,
        "student": {
            "id": str(student["_id"]),
            "rollNumber": student.get("rollNumber"),
            "firstName": student.get("firstName"),
            "lastName": student.get("lastName"),
            "email": student.get("email"),
            "phone": student.get("phone"),
            "branch": student.get("branch"),
            "batch": student.get("batch"),
            "cgpa": student.get("cgpa"),
            "placementStatus": student.get("placementStatus"),
            "resume": student.get("resume"),
            "skills": student.get("skills", [])
        },
        "applications": [{
            "id": str(app["_id"]),
            "driveId": str(app.get("driveId", "")),
            "companyName": app.get("companyName", ""),
            "status": app.get("status"),
            "appliedDate": app.get("appliedDate")
        } for app in student_apps]
    }
