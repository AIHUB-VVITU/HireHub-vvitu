"""
HOD Dashboard Routes
"""
from fastapi import APIRouter, Depends, HTTPException
import re
from shared.middleware.auth import require_hod
from shared.core.database import users, profiles, applications

router = APIRouter(prefix="/api/hod/dashboard")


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


def _department_matches(left: str, right: str) -> bool:
    left_variants = {v.lower() for v in _department_variants(left) if _normalize_text(v)}
    right_variants = {v.lower() for v in _department_variants(right) if _normalize_text(v)}
    if not left_variants or not right_variants:
        return False
    return bool(left_variants.intersection(right_variants))


def _application_email_query(email: str) -> dict:
    escaped = re.escape(_normalize_text(email))
    return {
        "$or": [
            {"email": {"$regex": f"^{escaped}$", "$options": "i"}},
            {"studentEmail": {"$regex": f"^{escaped}$", "$options": "i"}},
        ]
    }


@router.get("")
async def get_dashboard(current_user: dict = Depends(require_hod)):
    """
    Get HOD Dashboard Data
    - My department statistics
    - All departments comparison
    """
    hod_department = current_user.get("department")
    if not hod_department and current_user.get("sub"):
        try:
            from bson import ObjectId
            hod_user = users.find_one({"_id": ObjectId(current_user.get("sub")), "role": "hod"})
            hod_department = (hod_user or {}).get("department")
        except Exception:
            hod_department = None

    if not _normalize_text(hod_department):
        raise HTTPException(status_code=403, detail="HOD department mapping missing")
    
    # Get all departments from profiles collection (branch field)
    all_departments = sorted({
        _normalize_text(value)
        for value in (profiles.distinct("branch") + profiles.distinct("department"))
        if _normalize_text(value)
    })
    
    # Calculate stats for each department
    departments_stats = []
    
    for dept in all_departments:
        if not dept:  # Skip None/empty departments
            continue
            
        # Get students in department
        dept_students = list(profiles.find(_department_query(dept)))
        total_students = len(dept_students)
        
        if total_students == 0:
            continue
        
        # Calculate placed vs unplaced
        placed_students = [
            s for s in dept_students
            if normalize_status(s.get("placementStatus")) in {"placed", "selected"}
        ]
        placed_count = len(placed_students)
        unplaced_count = total_students - placed_count
        placement_percentage = (placed_count / total_students * 100) if total_students > 0 else 0
        
        # Calculate packages
        packages = []
        for student in placed_students:
            # Get applications for this student
            student_email = _normalize_text(student.get("email"))
            student_apps = list(applications.find({
                "$and": [
                    _application_email_query(student_email),
                    {"status": {"$regex": "^selected$", "$options": "i"}},
                ]
            })) if student_email else []
            # Extract package values
            for app in student_apps:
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
        
        avg_package = sum(packages) / len(packages) if packages else 0
        highest_package = max(packages) if packages else 0
        lowest_package = min(packages) if packages else 0
        
        dept_data = {
            "department": dept,
            "totalStudents": total_students,
            "placedStudents": placed_count,
            "unplacedStudents": unplaced_count,
            "averagePackage": round(avg_package, 2),
            "placementPercentage": round(placement_percentage, 2),
            "highestPackage": highest_package,
            "lowestPackage": lowest_package
        }
        
        departments_stats.append(dept_data)
    
    # Find my department stats
    my_department_stats = next(
        (d for d in departments_stats if _department_matches(d.get("department"), hod_department)),
        {
            "department": hod_department,
            "totalStudents": 0,
            "placedStudents": 0,
            "unplacedStudents": 0,
            "averagePackage": 0,
            "placementPercentage": 0,
            "highestPackage": 0,
            "lowestPackage": 0
        }
    )
    
    # Count upcoming drives (active drives eligible for department)
    from datetime import datetime
    from shared.core.database import drives
    dept_variants = [v for v in _department_variants(hod_department) if _normalize_text(v)]
    dept_matchers = []
    for variant in dept_variants:
        escaped = re.escape(variant)
        dept_matchers.append({"eligibleBranches": {"$regex": f"^{escaped}$", "$options": "i"}})
        dept_matchers.append({"eligibilityCriteria.branches": {"$regex": f"^{escaped}$", "$options": "i"}})

    upcoming_drives = drives.count_documents({
        "status": {"$regex": "^(active|open|in_progress|interview_phase)$", "$options": "i"},
        "isExpired": {"$ne": True},
        "$or": [
            *dept_matchers,
            {"eligibleBranches": {"$size": 0}},
            {"eligibilityCriteria.branches": {"$size": 0}},
            {"eligibleBranches": None},
            {"eligibilityCriteria.branches": None},
        ]
    })
    
    return {
        "success": True,
        "myDepartment": my_department_stats,
        "allDepartments": departments_stats,
        "upcomingDrives": upcoming_drives
    }
