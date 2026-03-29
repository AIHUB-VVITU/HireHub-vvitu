"""
Counselor Dashboard Routes
"""
from fastapi import APIRouter, Depends
from shared.middleware.auth import require_counselor
from shared.core.database import users, profiles, applications
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/counselor/dashboard")


@router.get("")
async def get_dashboard(current_user: dict = Depends(require_counselor)):
    """
    Get Counselor Dashboard Data
    - Assigned students statistics
    - Recent activities
    """
    counselor_id = current_user.get("sub")
    if not counselor_id:
        return {"success": False, "message": "Counselor identity missing"}
    
    # Get counselor data
    try:
        counselor = users.find_one({"_id": ObjectId(counselor_id)})
    except Exception:
        return {"success": False, "message": "Invalid counselor identity"}
    if not counselor:
        return {"success": False, "message": "Counselor not found"}
    
    assigned_student_emails = counselor.get("assignedStudents", [])
    
    # Get assigned students
    assigned_students = list(profiles.find({"email": {"$in": assigned_student_emails}}))
    total_assigned = len(assigned_students)
    
    # Calculate placement stats
    placed_students = [
        s for s in assigned_students
        if str(s.get("placementStatus", "")).strip().lower() in ["placed", "selected"]
    ]
    placed_count = len(placed_students)
    unplaced_count = total_assigned - placed_count
    placement_rate = (placed_count / total_assigned * 100) if total_assigned > 0 else 0
    
    # Count active applications
    active_apps = applications.count_documents({
        "email": {"$in": assigned_student_emails},
        "status": {"$in": ["pending", "in-review", "shortlisted", "Pending", "In-Review", "Shortlisted"]}
    })
    
    # Recent activities (last 5 students who got placed)
    recent_placements = []
    for student in placed_students[-5:]:
        recent_apps = list(applications.find({
            "email": student.get("email"),
            "status": {"$in": ["selected", "Selected"]}
        }).sort("appliedDate", -1).limit(1))
        
        if recent_apps:
            app = recent_apps[0]
            recent_placements.append({
                "studentName": f"{student.get('firstName', '')} {student.get('lastName', '')}",
                "company": app.get("companyName", "Unknown"),
                "package": app.get("package", "N/A"),
                "date": app.get("appliedDate", datetime.utcnow())
            })
    
    return {
        "success": True,
        "stats": {
            "assignedStudents": total_assigned,
            "placedStudents": placed_count,
            "unplacedStudents": unplaced_count,
            "placementRate": round(placement_rate, 2),
            "activeApplications": active_apps
        },
        "recentPlacements": recent_placements
    }
