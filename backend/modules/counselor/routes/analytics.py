"""
Counselor Analytics Routes
Analytics for assigned students
"""
from fastapi import APIRouter, Depends
from bson import ObjectId
from datetime import datetime, timedelta
from collections import defaultdict
import re

from shared.middleware.auth import require_counselor
from shared.core.database import users, profiles, applications, db
from shared.utils.application_status import normalize_application_status

router = APIRouter(prefix="/api/counselor/analytics")


def normalize_status(status: str) -> str:
    return normalize_application_status(status)


def build_email_match_query(email: str):
    normalized = str(email or "").strip().lower()
    if not normalized:
        return {"email": "__missing__"}
    return {
        "$or": [
            {"email": normalized},
            {"email": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}},
        ]
    }


def to_naive_utc(value):
    """Normalize datetime values to naive UTC for safe comparisons."""
    if isinstance(value, datetime):
        if value.tzinfo is not None:
            return value.astimezone().replace(tzinfo=None)
        return value
    return None


def to_float_or_zero(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


@router.get("")
async def get_counselor_analytics(
    current_user: dict = Depends(require_counselor)
):
    """
    Get analytics for counselor's assigned students
    """
    counselor_id = current_user.get("sub")

    counselor = users.find_one({"_id": ObjectId(counselor_id)})
    if not counselor:
        return {"success": False, "message": "Counselor not found"}

    assigned_emails = counselor.get("assignedStudents")
    assigned_emails = assigned_emails if isinstance(assigned_emails, list) else []
    assigned_set = {str(e).strip().lower() for e in assigned_emails if str(e).strip()}

    # Include profile-level linkage as fallback.
    linked_profiles = list(
        profiles.find(
            {
                "$or": [
                    {"counselorId": counselor_id},
                    {"counselorEmail": counselor.get("email")},
                    {"email": {"$in": sorted(list(assigned_set))}},
                ]
            }
        )
    )

    students = linked_profiles
    student_emails = {
        str(s.get("email") or "").strip().lower()
        for s in students
        if str(s.get("email") or "").strip()
    }

    if not students:
        return {
            "success": True,
            "overallStats": {
                "assignedStudents": 0,
                "placedStudents": 0,
                "placementRate": 0,
                "activeApplications": 0,
                "interviews": 0,
                "shortlisted": 0,
                "selected": 0,
            },
            "placementTrends": [],
            "topCompanies": [],
            "branchWiseStats": [],
            "studentPerformance": [],
            "sessionEffectiveness": {
                "totalSessions": 0,
                "completedSessions": 0,
                "cancelledSessions": 0,
                "completionRate": 0,
                "studentsWithSessions": 0,
                "studentsWithSessionsPlaced": 0,
                "placementRateWithSessions": 0,
                "studentsWithoutSessions": 0,
                "studentsWithoutSessionsPlaced": 0,
                "placementRateWithoutSessions": 0,
            },
        }

    # Gather all applications for assigned students (email and studentEmail compatibility).
    app_query = {
        "$or": [
            {"email": {"$in": sorted(list(student_emails))}},
            {"studentEmail": {"$in": sorted(list(student_emails))}},
        ]
    }
    student_apps = list(applications.find(app_query))

    selected_apps = [a for a in student_apps if normalize_status(a.get("status")) == "selected"]
    shortlisted_apps = [a for a in student_apps if normalize_status(a.get("status")) == "shortlisted"]
    interview_apps = [
        a for a in student_apps if normalize_status(a.get("status")) in {"interview", "interview_scheduled", "interviewed"}
    ]
    active_apps = [
        a for a in student_apps if normalize_status(a.get("status")) in {"pending", "in_review", "shortlisted", "interview", "interview_scheduled"}
    ]

    # Per-student placement derived from selected applications.
    selected_email_set = {
        str(a.get("email") or a.get("studentEmail") or "").strip().lower()
        for a in selected_apps
        if str(a.get("email") or a.get("studentEmail") or "").strip()
    }

    total_assigned = len(students)
    placed_students = [s for s in students if str(s.get("email") or "").strip().lower() in selected_email_set]
    placed_count = len(placed_students)

    # Placement trends (last 6 months) from selected application dates
    placement_trends = []
    now = datetime.utcnow()
    for i in range(6):
        month_start = now - timedelta(days=30 * (i + 1))
        month_end = now - timedelta(days=30 * i)

        month_placements = 0
        for app in selected_apps:
            when = app.get("appliedDate") or app.get("updatedAt")
            when_dt = to_naive_utc(when)
            if when_dt and month_start <= when_dt <= month_end:
                month_placements += 1

        placement_trends.append({
            "month": month_start.strftime("%b %Y"),
            "placements": month_placements
        })

    placement_trends.reverse()

    # Top companies from selected applications.
    top_companies = defaultdict(int)
    for app in selected_apps:
        company = app.get("companyName") or app.get("company") or "Unknown"
        top_companies[company] += 1

    top_companies_list = [{"company": k, "placements": v} for k, v in top_companies.items()]
    top_companies_list.sort(key=lambda x: x["placements"], reverse=True)

    # Branch-wise statistics
    branch_stats = defaultdict(lambda: {
        "branch": "Unknown",
        "totalStudents": 0,
        "placedStudents": 0,
        "averageCGPA": 0,
        "placementRate": 0,
    })

    for student in students:
        branch = student.get("branch", "Unknown")
        branch_stats[branch]["branch"] = branch
        branch_stats[branch]["totalStudents"] += 1
        if str(student.get("email") or "").strip().lower() in selected_email_set:
            branch_stats[branch]["placedStudents"] += 1

    # Calculate average CGPA per branch
    for branch in branch_stats:
        branch_students = [s for s in students if s.get("branch") == branch]
        cgpa_values = [to_float_or_zero(s.get("cgpa")) for s in branch_students if s.get("cgpa") is not None]
        avg_cgpa = sum(cgpa_values) / len(cgpa_values) if cgpa_values else 0
        branch_stats[branch]["averageCGPA"] = round(avg_cgpa, 2)
        branch_stats[branch]["placementRate"] = round((branch_stats[branch]["placedStudents"] / branch_stats[branch]["totalStudents"] * 100) if branch_stats[branch]["totalStudents"] > 0 else 0, 2)
    
    # Session effectiveness data (match by counselorId or counselorEmail)
    sessions = list(
        db.calendar_events.find({
            "$or": [
                {"counselorId": counselor_id},
                {"counselorEmail": counselor.get("email")},
            ]
        })
    )
    total_sessions = len(sessions)
    completed_sessions = len([s for s in sessions if normalize_status(s.get("status")) == "completed"])
    cancelled_sessions = len([s for s in sessions if normalize_status(s.get("status")) == "cancelled"])
    completion_rate = round((completed_sessions / total_sessions * 100) if total_sessions > 0 else 0, 2)

    # Students with and without sessions
    session_student_emails = {
        str(s.get("studentEmail") or "").strip().lower()
        for s in sessions
        if str(s.get("studentEmail") or "").strip()
    }
    students_with_sessions = [s for s in students if str(s.get("email") or "").strip().lower() in session_student_emails]
    students_without_sessions = [s for s in students if str(s.get("email") or "").strip().lower() not in session_student_emails]

    students_with_sessions_placed = len([
        s for s in students_with_sessions
        if str(s.get("email") or "").strip().lower() in selected_email_set
    ])
    students_without_sessions_placed = len([
        s for s in students_without_sessions
        if str(s.get("email") or "").strip().lower() in selected_email_set
    ])

    sessions_effectiveness = {
        "totalSessions": total_sessions,
        "completedSessions": completed_sessions,
        "cancelledSessions": total_sessions - completed_sessions - cancelled_sessions,
        "completionRate": completion_rate,
        "studentsWithSessions": len(students_with_sessions),
        "studentsWithSessionsPlaced": students_with_sessions_placed,
        "placementRateWithSessions": round((students_with_sessions_placed / len(students_with_sessions) * 100) if students_with_sessions else 0, 2),
        "studentsWithoutSessions": len(students_without_sessions),
        "studentsWithoutSessionsPlaced": students_without_sessions_placed,
        "placementRateWithoutSessions": round((students_without_sessions_placed / len(students_without_sessions) * 100) if students_without_sessions else 0, 2)
    }

    # Student-level performance snapshot for counselor relation visibility.
    per_student = []
    for student in students:
        email = str(student.get("email") or "").strip().lower()
        student_related_apps = [
            a for a in student_apps
            if str(a.get("email") or a.get("studentEmail") or "").strip().lower() == email
        ]
        per_student.append({
            "studentName": f"{student.get('firstName', '')} {student.get('lastName', '')}".strip() or email,
            "rollNumber": student.get("rollNumber") or student.get("rollno") or "N/A",
            "branch": student.get("branch") or "N/A",
            "applications": len(student_related_apps),
            "shortlisted": len([a for a in student_related_apps if normalize_status(a.get("status")) == "shortlisted"]),
            "interviews": len([a for a in student_related_apps if normalize_status(a.get("status")) in {"interview", "interview_scheduled", "interviewed"}]),
            "selected": len([a for a in student_related_apps if normalize_status(a.get("status")) == "selected"]),
        })

    per_student.sort(key=lambda row: (row["selected"], row["interviews"], row["shortlisted"]), reverse=True)

    return {
        "success": True,
        "overallStats": {
            "assignedStudents": total_assigned,
            "placedStudents": placed_count,
            "placementRate": round((placed_count / total_assigned * 100) if total_assigned else 0, 2),
            "activeApplications": len(active_apps),
            "shortlisted": len(shortlisted_apps),
            "interviews": len(interview_apps),
            "selected": len(selected_apps),
        },
        "sessionEffectiveness": sessions_effectiveness,
        "placementTrends": placement_trends,
        "topCompanies": top_companies_list[:5],
        "branchWiseStats": sorted(list(branch_stats.values()), key=lambda x: x["placementRate"], reverse=True),
        "studentPerformance": per_student,
    }
