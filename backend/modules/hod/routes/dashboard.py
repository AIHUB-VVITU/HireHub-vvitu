"""
HOD Dashboard Routes
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_hod
from shared.core.database import users, profiles, applications

router = APIRouter(prefix="/api/hod/dashboard")


def normalize_status(value: object) -> str:
    return str(value or "").strip().lower().replace("-", "_").replace(" ", "_")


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
    
    # Get all departments from profiles collection (branch field)
    all_departments = profiles.distinct("branch")
    
    # Calculate stats for each department
    departments_stats = []
    
    for dept in all_departments:
        if not dept:  # Skip None/empty departments
            continue
            
        # Get students in department
        dept_students = list(profiles.find({"branch": dept}))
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
            student_apps = list(applications.find({
                "email": student.get("email"),
                "status": "selected"
            }))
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
        (d for d in departments_stats if d["department"] == hod_department),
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
    upcoming_drives = drives.count_documents({
        "status": {"$in": ["active", "Active"]},
        "isExpired": {"$ne": True},
        "$or": [
            {"eligibleBranches": hod_department},
            {"eligibleBranches": {"$in": [hod_department]}},
            {"eligibilityCriteria.branches": hod_department},
            {"eligibilityCriteria.branches": {"$in": [hod_department]}},
            {"eligibleBranches": {"$size": 0}},  # Open to all
            {"eligibilityCriteria.branches": {"$size": 0}},  # Open to all
            {"eligibleBranches": None}  # Open to all
        ]
    })
    
    return {
        "success": True,
        "myDepartment": my_department_stats,
        "allDepartments": departments_stats,
        "upcomingDrives": upcoming_drives
    }
