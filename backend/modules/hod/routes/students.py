"""
HOD Students Management Routes
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from bson import ObjectId
import re

from shared.middleware.auth import require_hod
from shared.core.database import profiles, users, applications

router = APIRouter(prefix="/api/hod/students")


def _normalize_text(value: object) -> str:
    return str(value or "").strip()


def _department_query(department: str) -> dict:
    return {
        "$or": [
            {"branch": department},
            {"department": department},
        ]
    }


def _case_insensitive_exact(field: str, value: str) -> dict:
    escaped = re.escape(_normalize_text(value))
    return {field: {"$regex": f"^{escaped}$", "$options": "i"}}


def _application_email_query(email: str) -> dict:
    escaped = re.escape(_normalize_text(email))
    return {
        "$or": [
            {"email": {"$regex": f"^{escaped}$", "$options": "i"}},
            {"studentEmail": {"$regex": f"^{escaped}$", "$options": "i"}},
        ]
    }


@router.get("")
async def get_department_students(
    current_user: dict = Depends(require_hod),
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    batch: Optional[str] = Query(None)
):
    """
    Get all students in HOD's department with counselor info
    """
    hod_department = current_user.get("department")

    # Build query
    query_parts = [_department_query(hod_department)]

    if search:
        query_parts.append({
            "$or": [
                {"firstName": {"$regex": search, "$options": "i"}},
                {"lastName": {"$regex": search, "$options": "i"}},
                {"rollNumber": {"$regex": search, "$options": "i"}}
            ]
        })
    
    if status:
        query_parts.append(_case_insensitive_exact("placementStatus", status))
    
    if batch:
        query_parts.append({"batch": batch})

    query = query_parts[0] if len(query_parts) == 1 else {"$and": query_parts}
    
    # Get students
    students = list(profiles.find(query))
    
    # Enrich with counselor info and application count
    result = []
    for student in students:
        student_email = _normalize_text(student.get("email"))
        
        # Get counselor if assigned
        counselor_info = None
        if student.get("counselorId"):
            counselor = users.find_one({
                "_id": ObjectId(student["counselorId"]),
                "role": "counselor"
            })
            if counselor:
                counselor_info = {
                    "name": counselor.get("name"),
                    "email": counselor.get("email"),
                    "phone": counselor.get("phone")
                }
        
        # Count applications
        app_count = applications.count_documents(_application_email_query(student_email)) if student_email else 0
        
        result.append({
            "id": str(student["_id"]),
            "rollNumber": student.get("rollNumber"),
            "firstName": student.get("firstName"),
            "lastName": student.get("lastName"),
            "email": student.get("email"),
            "cgpa": student.get("cgpa"),
            "batch": student.get("batch"),
            "placementStatus": student.get("placementStatus", "active"),
            "appliedDrives": app_count,
            "counselor": counselor_info
        })
    
    return {
        "success": True,
        "students": result,
        "total": len(result)
    }


@router.get("/{student_id}")
async def get_student_details(
    student_id: str,
    current_user: dict = Depends(require_hod)
):
    """
    Get detailed student profile
    """
    hod_department = current_user.get("department")
    
    # Get student
    student = profiles.find_one({
        "_id": ObjectId(student_id),
        "$or": [
            {"branch": hod_department},
            {"department": hod_department},
        ]
    })
    
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Get counselor details
    counselor_info = None
    if student.get("counselorId"):
        counselor = users.find_one({
            "_id": ObjectId(student["counselorId"]),
            "role": "counselor"
        })
        if counselor:
            counselor_info = {
                "id": str(counselor["_id"]),
                "name": counselor.get("name"),
                "email": counselor.get("email"),
                "phone": counselor.get("phone"),
                "specialization": counselor.get("specialization")
            }
    
    # Get applications
    student_apps = list(applications.find(_application_email_query(student.get("email"))))
    
    return {
        "success": True,
        "student": {
            "id": str(student["_id"]),
            "rollNumber": student.get("rollNumber"),
            "firstName": student.get("firstName"),
            "lastName": student.get("lastName"),
            "email": student.get("email"),
            "phone": student.get("phone"),
            "cgpa": student.get("cgpa"),
            "batch": student.get("batch"),
            "branch": student.get("branch"),
            "placementStatus": student.get("placementStatus"),
            "resume": student.get("resume"),
            "skills": student.get("skills", []),
            "counselor": counselor_info
        },
        "applications": [{
            "id": str(app["_id"]),
            "driveId": str(app.get("driveId")),
            "status": app.get("status"),
            "appliedDate": app.get("appliedDate")
        } for app in student_apps]
    }
