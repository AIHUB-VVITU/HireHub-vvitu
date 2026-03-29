"""
Counselor Analytics Routes
Analytics for assigned students
"""
from fastapi import APIRouter, Depends
from bson import ObjectId
from datetime import datetime, timedelta

from shared.middleware.auth import require_counselor
from shared.core.database import users, profiles, applications, db

router = APIRouter(prefix="/api/counselor/analytics")


@router.get("")
async def get_counselor_analytics(
    current_user: dict = Depends(require_counselor)
):
    """
    Get analytics for counselor's assigned students
    """
    counselor_id = current_user.get("sub")
    
    # Get counselor's assigned students
    counselor = users.find_one({"_id": ObjectId(counselor_id)})
    if not counselor:
        return {"success": False, "message": "Counselor not found"}
    
    assigned_emails = counselor.get("assignedStudents", [])
    
    if not assigned_emails:
        return {
            "success": True,
            "placementTrends": [],
            "topCompanies": [],
            "branchWiseStats": []
        }
    
    # Get students
    students = list(profiles.find({"email": {"$in": assigned_emails}}))
    
    # Placement trends (last 6 months)
    placement_trends = []
    for i in range(6):
        month_start = datetime.utcnow() - timedelta(days=30 * (i + 1))
        month_end = datetime.utcnow() - timedelta(days=30 * i)
        
        placed_count = len([s for s in students if s.get("placementStatus") == "placed" and 
                           s.get("placedDate") and 
                           month_start <= s.get("placedDate") <= month_end])
        
        placement_trends.append({
            "month": month_start.strftime("%b %Y"),
            "placements": placed_count
        })
    
    placement_trends.reverse()
    
    # Top companies recruiting assigned students
    top_companies = {}
    for student_email in assigned_emails:
        student_apps = applications.find({
            "email": student_email,
            "status": "placed"
        })
        for app in student_apps:
            company = app.get("companyName", "Unknown")
            top_companies[company] = top_companies.get(company, 0) + 1
    
    top_companies_list = [{"company": k, "placements": v} for k, v in top_companies.items()]
    top_companies_list.sort(key=lambda x: x["placements"], reverse=True)
    
    # Branch-wise statistics
    branch_stats = {}
    for student in students:
        branch = student.get("branch", "Unknown")
        if branch not in branch_stats:
            branch_stats[branch] = {
                "branch": branch,
                "totalStudents": 0,
                "placedStudents": 0,
                "averageCGPA": 0
            }
        
        branch_stats[branch]["totalStudents"] += 1
        if student.get("placementStatus") == "placed":
            branch_stats[branch]["placedStudents"] += 1
    
    # Calculate average CGPA per branch
    for branch in branch_stats:
        branch_students = [s for s in students if s.get("branch") == branch]
        cgpa_values = [s.get("cgpa", 0) for s in branch_students if s.get("cgpa") is not None]
        avg_cgpa = sum(cgpa_values) / len(cgpa_values) if cgpa_values else 0
        branch_stats[branch]["averageCGPA"] = round(avg_cgpa, 2)
        branch_stats[branch]["placementRate"] = round((branch_stats[branch]["placedStudents"] / branch_stats[branch]["totalStudents"] * 100) if branch_stats[branch]["totalStudents"] > 0 else 0, 2)
    
    # Session effectiveness data
    sessions = list(db.calendar_events.find({"counselorEmail": counselor.get("email")}))
    total_sessions = len(sessions)
    completed_sessions = len([s for s in sessions if s.get("status") == "completed"])
    cancelled_sessions = len([s for s in sessions if s.get("status") == "cancelled"])
    completion_rate = round((completed_sessions / total_sessions * 100) if total_sessions > 0 else 0, 2)

    # Students with and without sessions
    session_student_emails = set([s.get("studentEmail") for s in sessions if s.get("studentEmail")])
    students_with_sessions = [s for s in students if s.get("email") in session_student_emails]
    students_without_sessions = [s for s in students if s.get("email") not in session_student_emails]

    students_with_sessions_placed = len([s for s in students_with_sessions if s.get("placementStatus") == "placed"])
    students_without_sessions_placed = len([s for s in students_without_sessions if s.get("placementStatus") == "placed"])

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

    return {
        "success": True,
        "sessionEffectiveness": sessions_effectiveness,
        "placementTrends": placement_trends,
        "topCompanies": top_companies_list[:5],
        "branchWiseStats": list(branch_stats.values())
    }
