"""
HOD Analytics Routes
"""
from fastapi import APIRouter, Depends
from collections import Counter
from bson import ObjectId
import re

from shared.middleware.auth import require_hod
from shared.core.database import profiles, applications, drives

router = APIRouter(prefix="/api/hod/analytics")


def normalize_status(value: object) -> str:
    return str(value or "").strip().lower().replace("-", "_").replace(" ", "_")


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


def _application_emails_query(emails) -> dict:
    clauses = []
    seen = set()

    for email in emails or []:
        normalized = _normalize_text(email).lower()
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        escaped = re.escape(normalized)
        clauses.extend([
            {"email": {"$regex": f"^{escaped}$", "$options": "i"}},
            {"studentEmail": {"$regex": f"^{escaped}$", "$options": "i"}},
        ])

    return {"$or": clauses} if clauses else {"email": "__missing__"}


@router.get("")
async def get_analytics(current_user: dict = Depends(require_hod)):
    """
    Get analytics for HOD's department and all departments comparison
    """
    hod_department = current_user.get("department")
    if not _normalize_text(hod_department):
        return {
            "myDepartment": {
                "name": "",
                "totalStudents": 0,
                "placedStudents": 0,
                "placementPercentage": 0,
                "averagePackage": 0,
                "packageDistribution": {"0-5": 0, "5-10": 0, "10-15": 0, "15+": 0},
                "topRecruiters": []
            },
            "allDepartmentsComparison": []
        }
    
    # Get own department detailed analytics
    dept_students = list(profiles.find(_department_query(hod_department)))
    total_students = len(dept_students)
    
    placed_students = [
        s for s in dept_students
        if normalize_status(s.get("placementStatus")) in {"placed", "selected"}
    ]
    placed_count = len(placed_students)
    
    # Calculate packages from applications (not from profiles)
    student_emails = [s.get("email") for s in dept_students]
    selected_apps = list(applications.find({
        "$and": [
            _application_emails_query(student_emails),
            {"status": {"$regex": "^selected$", "$options": "i"}},
        ]
    }))
    
    # Extract packages from selected applications
    packages = []
    for app in selected_apps:
        pkg = app.get("package")
        if pkg:
            # Handle package as string (e.g., "5 LPA") or number
            if isinstance(pkg, str):
                try:
                    pkg_value = float(pkg.split()[0])
                    packages.append(pkg_value)
                except:
                    pass
            elif isinstance(pkg, (int, float)):
                packages.append(float(pkg))
    
    # Package distribution
    package_ranges = {
        "0-5": 0,
        "5-10": 0,
        "10-15": 0,
        "15+": 0
    }
    for pkg in packages:
        if pkg < 5:
            package_ranges["0-5"] += 1
        elif pkg < 10:
            package_ranges["5-10"] += 1
        elif pkg < 15:
            package_ranges["10-15"] += 1
        else:
            package_ranges["15+"] += 1
    
    # Top recruiters (applications by drive/company)
    dept_applications = list(applications.find(_application_emails_query(student_emails)))
    
    # Count applications by drive/company
    drive_ids = [app.get("driveId") for app in dept_applications if app.get("driveId")]
    drive_counter = Counter(drive_ids)
    
    top_recruiters = []
    for drive_id, count in drive_counter.most_common(5):
        try:
            drive = drives.find_one({"_id": ObjectId(drive_id) if isinstance(drive_id, str) else drive_id})
            if drive:
                top_recruiters.append({
                    "company": drive.get("companyName", "Unknown"),
                    "studentsApplied": count
                })
        except:
            pass
    
    # All departments comparison
    all_departments = sorted({
        _normalize_text(value)
        for value in (profiles.distinct("branch") + profiles.distinct("department"))
        if _normalize_text(value)
    })
    departments_comparison = []
    
    for dept in all_departments:
        dept_students_all = list(profiles.find(_department_query(dept)))
        dept_total = len(dept_students_all)
        dept_placed = len([
            s for s in dept_students_all
            if normalize_status(s.get("placementStatus")) in {"placed", "selected"}
        ])
        dept_percentage = (dept_placed / dept_total * 100) if dept_total > 0 else 0
        
        departments_comparison.append({
            "department": dept,
            "totalStudents": dept_total,
            "placedStudents": dept_placed,
            "placementPercentage": round(dept_percentage, 2)
        })
    
    return {
        "myDepartment": {
            "name": hod_department,
            "totalStudents": total_students,
            "placedStudents": placed_count,
            "placementPercentage": round((placed_count / total_students * 100) if total_students > 0 else 0, 2),
            "averagePackage": round(sum(packages) / len(packages), 2) if packages else 0,
            "packageDistribution": package_ranges,
            "topRecruiters": top_recruiters
        },
        "allDepartmentsComparison": departments_comparison
    }
