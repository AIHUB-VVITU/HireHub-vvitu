"""
HOD Students Management Routes
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from bson import ObjectId
from fastapi.responses import FileResponse
import os
import re

from shared.middleware.auth import require_hod
from shared.core.database import profiles, users, applications, drives, documents

router = APIRouter(prefix="/api/hod/students")


def _normalize_text(value: object) -> str:
    return str(value or "").strip()


def _department_variants(department: str) -> list[str]:
    value = _normalize_text(department)
    key = value.lower()
    aliases = {
        "cse": ["CSE", "Computer Science", "Computer Science and Engineering", "CS"],
        "computer science": ["CSE", "Computer Science", "Computer Science and Engineering", "CS"],
        "computer science and engineering": ["CSE", "Computer Science", "Computer Science and Engineering", "CS"],
        "cs": ["CSE", "Computer Science", "Computer Science and Engineering", "CS"],
        "it": ["IT", "Information Technology"],
        "information technology": ["IT", "Information Technology"],
        "ece": ["ECE", "Electronics and Communication", "Electronics and Communication Engineering"],
        "electronics and communication": ["ECE", "Electronics and Communication", "Electronics and Communication Engineering"],
        "electronics and communication engineering": ["ECE", "Electronics and Communication", "Electronics and Communication Engineering"],
        "eee": ["EEE", "Electrical and Electronics", "Electrical and Electronics Engineering"],
        "electrical and electronics": ["EEE", "Electrical and Electronics", "Electrical and Electronics Engineering"],
        "electrical and electronics engineering": ["EEE", "Electrical and Electronics", "Electrical and Electronics Engineering"],
    }

    variants = {_normalize_text(v) for v in aliases.get(key, [value]) if _normalize_text(v)}
    variants.add(value)
    return sorted(variants)


def _department_query(department: str) -> dict:
    variants = _department_variants(department)
    or_conditions = []
    for variant in variants:
        escaped = re.escape(variant)
        or_conditions.append({"branch": {"$regex": f"^{escaped}$", "$options": "i"}})
        or_conditions.append({"department": {"$regex": f"^{escaped}$", "$options": "i"}})
    return {
        "$or": or_conditions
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


def _drive_application_query(drive_id: str) -> dict:
    candidates = []
    text_id = _normalize_text(drive_id)
    if text_id:
        candidates.append(text_id)
    if ObjectId.is_valid(text_id):
        candidates.append(ObjectId(text_id))

    return {
        "driveId": {"$in": candidates}
    } if candidates else {"driveId": "__missing__"}


def _normalize_status(value: object) -> str:
    return str(value or "").strip().lower().replace("-", "_").replace(" ", "_")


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
    if not _normalize_text(hod_department):
        raise HTTPException(status_code=403, detail="HOD department mapping missing")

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
    if not _normalize_text(hod_department):
        raise HTTPException(status_code=403, detail="HOD department mapping missing")
    
    # Get student
    student = profiles.find_one({
        "$and": [
            {"_id": ObjectId(student_id)},
            _department_query(hod_department),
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
    student_email = _normalize_text(student.get("email"))
    student_apps = list(applications.find(_application_email_query(student_email))) if student_email else []

    # Get linked parent details
    parent_user = users.find_one({
        "role": "parent",
        "$or": [
            {"childEmail": student_email.lower()},
            {"childEmail": {"$regex": f"^{re.escape(student_email)}$", "$options": "i"}},
        ]
    }) if student_email else None

    # Get profile documents (non drive-specific)
    student_roll_numbers = [
        _normalize_text(student.get("rollNumber")),
        _normalize_text(student.get("rollno")),
    ]
    student_roll_numbers = [roll for roll in student_roll_numbers if roll]

    profile_docs = list(documents.find({
        "$and": [
            {
                "$or": [
                    {"rollNumber": {"$in": student_roll_numbers}} if student_roll_numbers else {"email": "__missing__"},
                    {"email": student_email.lower()},
                    {"email": {"$regex": f"^{re.escape(student_email)}$", "$options": "i"}},
                ]
            },
            {
                "$or": [
                    {"driveId": {"$exists": False}},
                    {"driveId": None},
                    {"driveId": ""},
                ]
            }
        ]
    })) if student_email else []

    selected = len([a for a in student_apps if _normalize_status(a.get("status")) == "selected"])
    shortlisted = len([a for a in student_apps if _normalize_status(a.get("status")) == "shortlisted"])
    interviews = len([a for a in student_apps if _normalize_status(a.get("status")) in {"interview", "interview_scheduled", "interviewed"}])
    rejected = len([a for a in student_apps if _normalize_status(a.get("status")) == "rejected"])
    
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
            "projects": student.get("projects", []),
            "experience": student.get("experience", []),
            "achievements": student.get("achievements", []),
            "education": student.get("education", {}),
            "certifications": student.get("certifications", []),
            "socialLinks": student.get("socialLinks", {}),
            "profilePhoto": student.get("profilePhoto"),
            "address": student.get("address", {}),
            "counselor": counselor_info
        },
        "parent": {
            "id": str(parent_user.get("_id")) if parent_user else None,
            "name": (
                f"{parent_user.get('firstName', '')} {parent_user.get('lastName', '')}".strip()
                or parent_user.get("name")
                or "N/A"
            ) if parent_user else "N/A",
            "email": parent_user.get("email") if parent_user else None,
            "phone": parent_user.get("phone") if parent_user else None,
            "relation": parent_user.get("relation") if parent_user else None,
        },
        "applicationStats": {
            "total": len(student_apps),
            "selected": selected,
            "shortlisted": shortlisted,
            "interviews": interviews,
            "rejected": rejected,
        },
        "profileDocuments": [
            {
                "id": str(doc.get("_id")),
                "name": doc.get("name") or doc.get("fileName") or "Document",
                "documentType": doc.get("documentType") or "Document",
            }
            for doc in profile_docs
        ],
        "applications": [{
            "id": str(app["_id"]),
            "driveId": str(app.get("driveId")) if app.get("driveId") is not None else None,
            "status": app.get("status"),
            "appliedDate": app.get("appliedDate")
        } for app in student_apps]
    }


@router.get("/{student_id}/documents/{document_id}/download")
async def download_student_profile_document_for_hod(
    student_id: str,
    document_id: str,
    current_user: dict = Depends(require_hod)
):
    hod_department = current_user.get("department")
    if not _normalize_text(hod_department):
        raise HTTPException(status_code=403, detail="HOD department mapping missing")

    student = profiles.find_one({
        "$and": [
            {"_id": ObjectId(student_id)},
            _department_query(hod_department),
        ]
    })
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if not ObjectId.is_valid(document_id):
        raise HTTPException(400, "Invalid document ID")

    student_email = _normalize_text(student.get("email"))
    student_roll_numbers = [
        _normalize_text(student.get("rollNumber")),
        _normalize_text(student.get("rollno")),
    ]
    student_roll_numbers = [roll for roll in student_roll_numbers if roll]

    ownership_filter = {
        "$or": [
            {"rollNumber": {"$in": student_roll_numbers}} if student_roll_numbers else {"email": "__missing__"},
            {"email": student_email.lower()},
            {"email": {"$regex": f"^{re.escape(student_email)}$", "$options": "i"}},
        ]
    }

    doc = documents.find_one({
        "_id": ObjectId(document_id),
        **ownership_filter,
        "$or": [
            {"driveId": {"$exists": False}},
            {"driveId": None},
            {"driveId": ""},
        ]
    })

    if not doc:
        raise HTTPException(404, "Document not found")

    file_path = doc.get("filePath")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(404, "File not found on server")

    return FileResponse(
        path=file_path,
        filename=doc.get("fileName") or doc.get("name") or "document",
        media_type=doc.get("contentType") or "application/octet-stream"
    )


@router.get("/{student_id}/applications/drive/{drive_id}/round-results")
async def get_student_round_results_for_hod(
    student_id: str,
    drive_id: str,
    current_user: dict = Depends(require_hod)
):
    """Return round-wise drive results for a selected department student (HOD view)."""
    hod_department = current_user.get("department")
    if not _normalize_text(hod_department):
        raise HTTPException(status_code=403, detail="HOD department mapping missing")

    student = profiles.find_one({
        "$and": [
            {"_id": ObjectId(student_id)},
            _department_query(hod_department),
        ]
    })
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if not ObjectId.is_valid(drive_id):
        raise HTTPException(400, "Invalid drive ID")

    drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        raise HTTPException(404, "Drive not found")

    all_apps = list(applications.find(_drive_application_query(drive_id)))
    selection_process = drive.get("selectionProcess", [])
    if not selection_process:
        selection_process = ["Online Test", "Technical Interview", "HR Interview"]

    student_email = _normalize_text(student.get("email")).lower()

    current_student_app = next(
        (
            app for app in all_apps
            if _normalize_text(app.get("email") or app.get("studentEmail")).lower() == student_email
        ),
        None,
    )

    def get_completed_steps_from_status(status: str, total_rounds: int) -> int:
        value = _normalize_status(status)
        if value in {"withdrawn"}:
            return 0
        if value in {"applied", "pending", "in_review"}:
            return 1
        if value in {"shortlisted"}:
            return min(2, total_rounds)
        if value in {"interview", "interview_scheduled"}:
            return min(3, total_rounds)
        if value in {"selected", "rejected"}:
            return total_rounds
        return 1

    def map_round_result(result: str, app_status: str) -> str:
        value = str(result or "").lower()
        status_value = _normalize_status(app_status)

        if value == "selected":
            return "Selected"
        if value == "rejected":
            return "Rejected"
        if value == "withdrawn":
            return "Withdrawn"
        if value == "cleared":
            return "Cleared"
        if value == "appeared":
            return "Appeared"

        if status_value == "selected":
            return "Selected"
        if status_value == "rejected":
            return "Rejected"
        if status_value == "withdrawn":
            return "Withdrawn"
        return "Appeared"

    total_rounds = len(selection_process)
    rounds_data = []

    for round_idx, stage_name in enumerate(selection_process):
        round_candidates = []
        current_student_info = {
            "isListed": False,
            "status": None,
            "reachedByOverallStatus": False,
        }

        if current_student_app:
            completed_steps = get_completed_steps_from_status(current_student_app.get("status"), total_rounds)
            current_student_info["reachedByOverallStatus"] = completed_steps > round_idx

        for app in all_apps:
            app_status = app.get("status", "applied")
            round_progress = app.get("roundProgress") or []
            app_email = _normalize_text(app.get("email") or app.get("studentEmail")).lower()

            progress_for_round = next(
                (entry for entry in round_progress if entry.get("roundIndex") == round_idx),
                None,
            )

            if progress_for_round:
                is_current_student = app_email == student_email
                mapped_status = map_round_result(progress_for_round.get("result"), app_status)
                row = {
                    "sNo": len(round_candidates) + 1,
                    "regdNo": app.get("rollno") or app.get("rollNo", "N/A"),
                    "name": app.get("studentName", "Unknown"),
                    "branch": app.get("branch", "N/A"),
                    "status": mapped_status,
                    "email": app.get("email") or app.get("studentEmail"),
                    "isCurrentStudent": is_current_student,
                }
                if is_current_student:
                    current_student_info["isListed"] = True
                    current_student_info["status"] = mapped_status
                round_candidates.append(row)
                continue

            if round_idx == 0 and _normalize_status(app_status) not in {"withdrawn"}:
                is_current_student = app_email == student_email
                mapped_status = map_round_result("appeared", app_status)
                row = {
                    "sNo": len(round_candidates) + 1,
                    "regdNo": app.get("rollno") or app.get("rollNo", "N/A"),
                    "name": app.get("studentName", "Unknown"),
                    "branch": app.get("branch", "N/A"),
                    "status": mapped_status,
                    "email": app.get("email") or app.get("studentEmail"),
                    "isCurrentStudent": is_current_student,
                }
                if is_current_student:
                    current_student_info["isListed"] = True
                    current_student_info["status"] = mapped_status
                round_candidates.append(row)

        rounds_data.append({
            "roundIndex": round_idx,
            "roundName": stage_name,
            "totalCandidates": len(round_candidates),
            "candidates": round_candidates,
            "currentStudent": current_student_info,
        })

    return {
        "driveId": drive_id,
        "company": drive.get("company"),
        "position": drive.get("role"),
        "totalRounds": len(rounds_data),
        "rounds": rounds_data,
    }
