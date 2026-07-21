"""
Unified role-based exports API.

This module provides:
1) A role-aware export catalog endpoint
2) Standard CSV download endpoints for analytics-ready datasets
"""

from __future__ import annotations

import csv
import io
import re
from datetime import datetime
from typing import Callable

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from shared.core.database import alumni_posts, applications, drives, profiles, users
from shared.middleware.auth import get_current_user

router = APIRouter(prefix="/api/exports", tags=["Role Exports"])


def _now_iso() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


def _safe_text(value: object) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _safe_float(value: object, default: float = 0.0) -> float:
    try:
        return float(value)
    except Exception:
        return default


def _normalize_status(value: object) -> str:
    return _safe_text(value).lower().replace("-", "_").replace(" ", "_")


def _json_datetime(value: object) -> str:
    if isinstance(value, datetime):
        return value.replace(microsecond=0).isoformat() + "Z"
    return _safe_text(value)


def _resolve_user_doc(current_user: dict) -> dict:
    sub = _safe_text(current_user.get("sub"))
    if sub and ObjectId.is_valid(sub):
        doc = users.find_one({"_id": ObjectId(sub)})
        if doc:
            return doc

    email = _safe_text(current_user.get("email"))
    if email:
        doc = users.find_one({"email": email})
        if doc:
            return doc

    return {}


def _resolve_student_profile(email: str) -> dict:
    normalized = _safe_text(email).lower()
    if not normalized:
        return {}

    profile = profiles.find_one(_case_insensitive_exact("email", normalized)) or {}
    student_user = users.find_one({**_case_insensitive_exact("email", normalized), "role": "student"}) or {}

    merged = dict(student_user)
    merged.update(profile)
    return merged


def _extract_drive_summary(drive: dict) -> dict:
    location = drive.get("location")
    if isinstance(location, list):
        location = ", ".join([_safe_text(item) for item in location if _safe_text(item)])
    elif isinstance(location, dict):
        location = ", ".join([_safe_text(location.get(key)) for key in ["city", "state", "country"] if _safe_text(location.get(key))])

    return {
        "driveId": _safe_text(drive.get("_id")),
        "company": _safe_text(drive.get("company") or drive.get("companyName")),
        "role": _safe_text(drive.get("role") or drive.get("position")),
        "status": _safe_text(drive.get("status")),
        "location": _safe_text(location),
        "deadline": _json_datetime(drive.get("deadline")),
        "postedDate": _json_datetime(drive.get("postedDate") or drive.get("createdAt")),
    }


def _case_insensitive_exact(field: str, value: str) -> dict:
    escaped = re.escape(_safe_text(value))
    return {field: {"$regex": f"^{escaped}$", "$options": "i"}}


def _department_variants(department: str) -> list[str]:
    value = _safe_text(department)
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

    variants = {_safe_text(v) for v in aliases.get(key, [value]) if _safe_text(v)}
    variants.add(value)
    return sorted(variants)


def _department_query(department: str) -> dict:
    variants = _department_variants(department)
    conditions = []
    for variant in variants:
        escaped = re.escape(variant)
        conditions.append({"branch": {"$regex": f"^{escaped}$", "$options": "i"}})
        conditions.append({"department": {"$regex": f"^{escaped}$", "$options": "i"}})
    return {"$or": conditions}


def _student_applications_rows(current_user: dict) -> list[dict]:
    email = _safe_text(current_user.get("email")).lower()
    sub = _safe_text(current_user.get("sub"))
    student_profile = _resolve_student_profile(email)
    student_name = _safe_text(student_profile.get("name") or f"{_safe_text(student_profile.get('firstName'))} {_safe_text(student_profile.get('lastName'))}")
    student_roll = _safe_text(student_profile.get("rollNumber") or student_profile.get("rollno"))
    student_branch = _safe_text(student_profile.get("branch") or student_profile.get("department"))
    student_batch = _safe_text(student_profile.get("batch") or student_profile.get("currentYear") or student_profile.get("year"))
    student_cgpa = _safe_float(student_profile.get("cgpa"))

    app_query = {
        "$or": [
            _case_insensitive_exact("email", email),
            _case_insensitive_exact("studentEmail", email),
            {"studentId": sub},
        ]
    }

    result = []
    for app in applications.find(app_query).sort("appliedDate", -1):
        drive = None
        drive_id = app.get("driveId")
        if drive_id:
            try:
                drive = drives.find_one({"_id": ObjectId(drive_id)}) or None
            except Exception:
                drive = drives.find_one({"_id": drive_id}) or None

        drive_summary = _extract_drive_summary(drive or {}) if drive else {
            "driveId": _safe_text(drive_id),
            "company": _safe_text(app.get("companyName") or app.get("company")),
            "role": _safe_text(app.get("role") or app.get("position")),
            "status": "",
            "location": "",
            "deadline": "",
            "postedDate": "",
        }

        result.append(
            {
                "dataset": "student_my_applications",
                "studentName": student_name,
                "studentEmail": email,
                "studentRollNumber": student_roll,
                "studentBranch": student_branch,
                "studentBatch": student_batch,
                "studentCgpa": student_cgpa,
                "applicationId": _safe_text(app.get("_id")),
                **drive_summary,
                "package": _safe_text(app.get("package") or drive_summary.get("package")),
                "status": _safe_text(app.get("status")),
                "statusNormalized": _normalize_status(app.get("status")),
                "appliedDate": _json_datetime(app.get("appliedDate") or app.get("createdAt")),
                "lastUpdatedAt": _json_datetime(app.get("updatedAt") or app.get("modifiedAt") or app.get("createdAt")),
                "exportGeneratedAt": _now_iso(),
            }
        )
    return result


def _parent_child_progress_rows(current_user: dict) -> list[dict]:
    user_doc = _resolve_user_doc(current_user)
    child_email = _safe_text(current_user.get("childEmail") or user_doc.get("childEmail")).lower()
    if not child_email:
        raise HTTPException(status_code=400, detail="Child email is missing for parent profile")

    child_profile = profiles.find_one(_case_insensitive_exact("email", child_email)) or {}
    child_user = users.find_one({**_case_insensitive_exact("email", child_email), "role": "student"}) or {}
    child_name = _safe_text(child_profile.get("name") or child_user.get("name"))
    child_roll = _safe_text(
        child_profile.get("rollNumber")
        or child_profile.get("rollno")
        or child_user.get("rollNumber")
        or child_user.get("rollno")
    )
    child_branch = _safe_text(child_profile.get("branch") or child_profile.get("department") or child_user.get("branch") or child_user.get("department"))
    child_batch = _safe_text(child_profile.get("batch") or child_profile.get("currentYear") or child_user.get("batch") or child_user.get("currentYear"))
    child_cgpa = _safe_float(child_profile.get("cgpa") or child_user.get("cgpa"))
    parent_name = _safe_text(user_doc.get("name") or f"{_safe_text(user_doc.get('firstName'))} {_safe_text(user_doc.get('lastName'))}")
    parent_phone = _safe_text(user_doc.get("phone"))
    parent_relation = _safe_text(user_doc.get("relation"))

    app_query = {
        "$or": [
            _case_insensitive_exact("email", child_email),
            _case_insensitive_exact("studentEmail", child_email),
        ]
    }
    app_list = list(applications.find(app_query).sort("appliedDate", -1))

    selected = 0
    shortlisted = 0
    interviews = 0
    rejected = 0

    for app in app_list:
        status = _normalize_status(app.get("status"))
        if status == "selected":
            selected += 1
        elif status == "shortlisted":
            shortlisted += 1
        elif status in {"interview", "interview_scheduled"}:
            interviews += 1
        elif status == "rejected":
            rejected += 1

    rows = []
    total = len(app_list)
    for app in app_list:
        rows.append(
            {
                "dataset": "parent_child_progress",
                "parentName": parent_name,
                "parentEmail": _safe_text(current_user.get("email")),
                "parentPhone": parent_phone,
                "parentRelation": parent_relation,
                "childName": child_name,
                "childEmail": child_email,
                "rollNumber": child_roll,
                "childBranch": child_branch,
                "childBatch": child_batch,
                "childCgpa": child_cgpa,
                "applicationId": _safe_text(app.get("_id")),
                "driveId": _safe_text(app.get("driveId")),
                "company": _safe_text(app.get("companyName") or app.get("company")),
                "role": _safe_text(app.get("role") or app.get("position")),
                "package": _safe_text(app.get("package")),
                "status": _safe_text(app.get("status")),
                "statusNormalized": _normalize_status(app.get("status")),
                "appliedDate": _json_datetime(app.get("appliedDate") or app.get("createdAt")),
                "summaryTotal": total,
                "summarySelected": selected,
                "summaryShortlisted": shortlisted,
                "summaryInterviews": interviews,
                "summaryRejected": rejected,
                "exportGeneratedAt": _now_iso(),
            }
        )
    return rows


def _counselor_assigned_students_rows(current_user: dict) -> list[dict]:
    counselor_doc = _resolve_user_doc(current_user)
    counselor_name = _safe_text(counselor_doc.get("name") or f"{_safe_text(counselor_doc.get('firstName'))} {_safe_text(counselor_doc.get('lastName'))}")
    counselor_phone = _safe_text(counselor_doc.get("phone"))
    counselor_designation = _safe_text(counselor_doc.get("designation") or "Counselor")
    assigned = counselor_doc.get("assignedStudents")
    assigned_emails = [str(v).strip().lower() for v in assigned] if isinstance(assigned, list) else []

    if not assigned_emails:
        return []

    rows = []
    for student in profiles.find({"email": {"$in": assigned_emails}}):
        student_email = _safe_text(student.get("email")).lower()
        app_count = applications.count_documents(
            {
                "$or": [
                    _case_insensitive_exact("email", student_email),
                    _case_insensitive_exact("studentEmail", student_email),
                ]
            }
        )

        rows.append(
            {
                "dataset": "counselor_assigned_students",
                "counselorName": counselor_name,
                "counselorEmail": _safe_text(counselor_doc.get("email")),
                "counselorPhone": counselor_phone,
                "counselorDesignation": counselor_designation,
                "studentId": _safe_text(student.get("_id")),
                "name": _safe_text(student.get("name") or f"{_safe_text(student.get('firstName'))} {_safe_text(student.get('lastName'))}"),
                "email": student_email,
                "rollNumber": _safe_text(student.get("rollNumber") or student.get("rollno")),
                "branch": _safe_text(student.get("branch") or student.get("department")),
                "batch": _safe_text(student.get("batch") or student.get("currentYear") or student.get("year")),
                "cgpa": _safe_float(student.get("cgpa")),
                "placementStatus": _safe_text(student.get("placementStatus")),
                "activeBacklogs": _safe_text(student.get("backlogs") or student.get("activeBacklogs") or 0),
                "phone": _safe_text(student.get("phone")),
                "appliedDrives": app_count,
                "selectedApplications": applications.count_documents({"$and": [{"$or": [_case_insensitive_exact("email", student_email), _case_insensitive_exact("studentEmail", student_email)]}, {"status": {"$regex": "^selected$", "$options": "i"}}]}),
                "exportGeneratedAt": _now_iso(),
            }
        )

    return sorted(rows, key=lambda r: r.get("name", ""))


def _hod_department_performance_rows(current_user: dict) -> list[dict]:
    hod_doc = _resolve_user_doc(current_user)
    department = _safe_text(current_user.get("department") or hod_doc.get("department") or hod_doc.get("branch"))
    if not department:
        raise HTTPException(status_code=403, detail="HOD department mapping missing")

    query = _department_query(department)
    rows = []

    for student in profiles.find(query):
        student_email = _safe_text(student.get("email")).lower()
        app_query = {
            "$or": [
                _case_insensitive_exact("email", student_email),
                _case_insensitive_exact("studentEmail", student_email),
            ]
        }
        all_apps = list(applications.find(app_query))
        selected_offers = [a for a in all_apps if _normalize_status(a.get("status")) == "selected"]
        shortlisted_offers = [a for a in all_apps if _normalize_status(a.get("status")) == "shortlisted"]
        interview_offers = [a for a in all_apps if _normalize_status(a.get("status")) in {"interview", "interview_scheduled"}]
        rejected_offers = [a for a in all_apps if _normalize_status(a.get("status")) == "rejected"]

        counselor_info = student.get("counselor") if isinstance(student.get("counselor"), dict) else {}

        rows.append(
            {
                "dataset": "hod_department_performance",
                "department": department,
                "hodEmail": _safe_text(hod_doc.get("email")),
                "studentId": _safe_text(student.get("_id")),
                "name": _safe_text(student.get("name") or f"{_safe_text(student.get('firstName'))} {_safe_text(student.get('lastName'))}"),
                "email": student_email,
                "rollNumber": _safe_text(student.get("rollNumber") or student.get("rollno")),
                "branch": _safe_text(student.get("branch") or student.get("department")),
                "batch": _safe_text(student.get("batch") or student.get("currentYear") or student.get("year")),
                "cgpa": _safe_float(student.get("cgpa")),
                "placementStatus": _safe_text(student.get("placementStatus")),
                "phone": _safe_text(student.get("phone")),
                "counselorName": _safe_text(counselor_info.get("name")),
                "counselorEmail": _safe_text(counselor_info.get("email")),
                "appliedCount": len(all_apps),
                "selectedCount": len(selected_offers),
                "shortlistedCount": len(shortlisted_offers),
                "interviewCount": len(interview_offers),
                "rejectedCount": len(rejected_offers),
                "latestCompany": _safe_text(all_apps[0].get("companyName") or all_apps[0].get("company")) if all_apps else "",
                "latestStatus": _safe_text(all_apps[0].get("status")) if all_apps else "",
                "exportGeneratedAt": _now_iso(),
            }
        )

    return sorted(rows, key=lambda r: r.get("name", ""))


def _cdc_member_drive_pipeline_rows(current_user: dict) -> list[dict]:
    current_role = _safe_text(current_user.get("role"))
    rows = []

    for drive in drives.find({}).sort("postedDate", -1):
        drive_id = str(drive.get("_id"))
        app_query = {
            "$or": [
                {"driveId": drive_id},
                {"driveId": drive.get("_id")},
            ]
        }
        drive_apps = list(applications.find(app_query))

        shortlisted = 0
        selected = 0
        pending = 0
        rejected = 0
        for app in drive_apps:
            status = _normalize_status(app.get("status"))
            if status == "shortlisted":
                shortlisted += 1
            elif status == "selected":
                selected += 1
            elif status == "rejected":
                rejected += 1
            else:
                pending += 1

        rows.append(
            {
                "dataset": "cdc_member_drive_pipeline",
                "driveId": drive_id,
                "company": _safe_text(drive.get("company") or drive.get("companyName")),
                "role": _safe_text(drive.get("role")),
                "status": _safe_text(drive.get("status")),
                "createdBy": _safe_text(drive.get("createdBy")),
                "location": _safe_text(drive.get("location")),
                "deadline": _json_datetime(drive.get("deadline")),
                "postedDate": _json_datetime(drive.get("postedDate") or drive.get("createdAt")),
                "eligibleCount": int(drive.get("eligibleStudents") or 0),
                "applicantCount": int(drive.get("applicantCount") or len(drive_apps)),
                "appliedCount": len(drive_apps),
                "shortlistedCount": shortlisted,
                "selectedCount": selected,
                "pendingCount": pending,
                "rejectedCount": rejected,
                "approvalStatus": _safe_text(drive.get("approvalStatus") or drive.get("status")),
                "generatedByRole": current_role,
                "exportGeneratedAt": _now_iso(),
            }
        )

    return rows


def _cdc_director_overview_rows(current_user: dict) -> list[dict]:
    # Department-wise institution rollup.
    dept_rollup: dict[str, dict] = {}
    total_applications = applications.count_documents({})
    selected_applications = applications.count_documents({"status": {"$regex": "^selected$", "$options": "i"}})

    for student in profiles.find({}):
        dept = _safe_text(student.get("branch") or student.get("department") or "Unknown")
        if dept not in dept_rollup:
            dept_rollup[dept] = {
                "department": dept,
                "totalStudents": 0,
                "placedStudents": 0,
                "avgCgpaAccumulator": 0.0,
                "avgCgpaCount": 0,
            }

        info = dept_rollup[dept]
        info["totalStudents"] += 1
        cgpa = _safe_float(student.get("cgpa"), default=-1.0)
        if cgpa >= 0:
            info["avgCgpaAccumulator"] += cgpa
            info["avgCgpaCount"] += 1

        if _normalize_status(student.get("placementStatus")) in {"placed", "selected"}:
            info["placedStudents"] += 1

    rows = []
    for _, v in sorted(dept_rollup.items(), key=lambda item: item[0]):
        total = v["totalStudents"]
        placed = v["placedStudents"]
        avg_cgpa = (v["avgCgpaAccumulator"] / v["avgCgpaCount"]) if v["avgCgpaCount"] else 0.0
        placement_rate = (placed / total * 100.0) if total else 0.0
        rows.append(
            {
                "dataset": "cdc_director_overview",
                "department": v["department"],
                "totalStudents": total,
                "placedStudents": placed,
                "unplacedStudents": max(0, total - placed),
                "placementRate": round(placement_rate, 2),
                "averageCgpa": round(avg_cgpa, 2),
                "totalApplications": total_applications,
                "selectedApplications": selected_applications,
                "exportGeneratedAt": _now_iso(),
            }
        )

    return rows


def _alumni_post_engagement_rows(current_user: dict) -> list[dict]:
    alumni_id = _safe_text(current_user.get("sub"))
    current_email = _safe_text(current_user.get("email")).lower()
    alumni_doc = _resolve_user_doc(current_user)
    author_name = _safe_text(alumni_doc.get("name") or f"{_safe_text(alumni_doc.get('firstName'))} {_safe_text(alumni_doc.get('lastName'))}")
    author_company = _safe_text(alumni_doc.get("company") or alumni_doc.get("currentCompany"))
    author_position = _safe_text(alumni_doc.get("position") or alumni_doc.get("currentPosition"))

    query = {
        "$or": [
            {"alumniId": alumni_id},
            {"email": current_email},
            _case_insensitive_exact("email", current_email),
        ]
    }

    rows = []
    for post in alumni_posts.find(query).sort("createdAt", -1):
        likes = int(post.get("likes") or 0)
        comments = post.get("comments")
        comments_count = int(post.get("commentsCount") or (len(comments) if isinstance(comments, list) else 0))
        rows.append(
            {
                "dataset": "alumni_post_engagement",
                "authorName": author_name,
                "authorCompany": author_company,
                "authorPosition": author_position,
                "postId": _safe_text(post.get("_id")),
                "postType": _safe_text(post.get("postType")),
                "title": _safe_text(post.get("topic") or post.get("question") or post.get("content")),
                "contentSnippet": _safe_text(post.get("content"))[:180],
                "tags": ", ".join([_safe_text(tag) for tag in (post.get("tags") or []) if _safe_text(tag)]),
                "likes": likes,
                "commentsCount": comments_count,
                "views": int(post.get("views") or 0),
                "shares": int(post.get("shares") or 0),
                "createdAt": _json_datetime(post.get("createdAt")),
                "exportGeneratedAt": _now_iso(),
            }
        )
    return rows


def _get_dataset_payload(dataset_code: str, current_user: dict) -> dict:
    role = _safe_text(current_user.get("role"))
    dataset = _assert_role_allowed(dataset_code, role)
    rows = dataset["builder"](current_user)
    columns = list(rows[0].keys()) if rows else []

    # For student_my_applications, separate user metadata from data columns
    user_metadata = None
    data_columns = columns
    if dataset_code == "student_my_applications" and rows:
        user_metadata = {
            "studentName": rows[0].get("studentName"),
            "studentEmail": rows[0].get("studentEmail"),
            "studentRollNumber": rows[0].get("studentRollNumber"),
            "studentBranch": rows[0].get("studentBranch"),
            "studentBatch": rows[0].get("studentBatch"),
            "studentCgpa": rows[0].get("studentCgpa"),
        }
        # Data columns exclude student metadata (since it's in header)
        data_columns = [
            col for col in columns 
            if col not in [
                "dataset", "studentName", "studentEmail", "studentRollNumber",
                "studentBranch", "studentBatch", "studentCgpa", "exportGeneratedAt"
            ]
        ]

    return {
        "success": True,
        "role": role,
        "datasetCode": dataset_code,
        "title": dataset["title"],
        "description": dataset["description"],
        "exportedAt": _now_iso(),
        "rowCount": len(rows),
        "columns": columns,
        "rows": rows,
        "userMetadata": user_metadata,
        "dataColumns": data_columns,
    }


DATASET_REGISTRY: dict[str, dict] = {
    "student_my_applications": {
        "title": "Student My Applications",
        "description": "Student-specific application timeline and status summary",
        "roles": {"student"},
        "builder": _student_applications_rows,
    },
    "parent_child_progress": {
        "title": "Parent Child Placement Progress",
        "description": "Parent view of child application history with status summary",
        "roles": {"parent"},
        "builder": _parent_child_progress_rows,
    },
    "counselor_assigned_students": {
        "title": "Counselor Assigned Students Overview",
        "description": "Counselor-owned student list with placement indicators",
        "roles": {"counselor"},
        "builder": _counselor_assigned_students_rows,
    },
    "hod_department_performance": {
        "title": "HOD Department Performance",
        "description": "Department-level student placement performance details",
        "roles": {"hod"},
        "builder": _hod_department_performance_rows,
    },
    "cdc_member_drive_pipeline": {
        "title": "CDC Drive Pipeline",
        "description": "Drive pipeline and conversion metrics for CDC operations",
        "roles": {"cdc_member", "cdc_director"},
        "builder": _cdc_member_drive_pipeline_rows,
    },
    "cdc_director_overview": {
        "title": "CDC Director Institution Overview",
        "description": "Institution-wide department rollup for strategic reporting",
        "roles": {"cdc_director"},
        "builder": _cdc_director_overview_rows,
    },
    "alumni_post_engagement": {
        "title": "Alumni Post Engagement",
        "description": "Alumni post engagement metrics for personal impact tracking",
        "roles": {"alumni"},
        "builder": _alumni_post_engagement_rows,
    },
}


def _rows_to_csv(rows: list[dict]) -> str:
    output = io.StringIO()

    if not rows:
        writer = csv.writer(output)
        writer.writerow(["message", "no_data"])
        return output.getvalue()

    headers = list(rows[0].keys())
    writer = csv.DictWriter(output, fieldnames=headers)
    writer.writeheader()
    writer.writerows(rows)
    return output.getvalue()


def _assert_role_allowed(dataset_code: str, role: str) -> dict:
    dataset = DATASET_REGISTRY.get(dataset_code)
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    if role not in dataset["roles"]:
        raise HTTPException(status_code=403, detail="You are not allowed to export this dataset")

    return dataset


@router.get("/catalog")
def get_export_catalog(current_user: dict = Depends(get_current_user)):
    role = _safe_text(current_user.get("role"))
    items = []

    for code, data in DATASET_REGISTRY.items():
        if role in data["roles"]:
            items.append(
                {
                    "datasetCode": code,
                    "title": data["title"],
                    "description": data["description"],
                    "formats": ["csv", "xlsx"],
                }
            )

    return {
        "success": True,
        "role": role,
        "datasets": items,
    }


@router.get("/data/{dataset_code}")
def get_export_data(dataset_code: str, current_user: dict = Depends(get_current_user)):
    return _get_dataset_payload(dataset_code, current_user)


@router.get("/download/{dataset_code}")
def download_export_csv(dataset_code: str, current_user: dict = Depends(get_current_user)):
    role = _safe_text(current_user.get("role"))
    dataset = _assert_role_allowed(dataset_code, role)

    builder: Callable[[dict], list[dict]] = dataset["builder"]
    rows = builder(current_user)
    csv_payload = _rows_to_csv(rows)

    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"{role}_{dataset_code}_{timestamp}.csv"

    return StreamingResponse(
        iter([csv_payload]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )
