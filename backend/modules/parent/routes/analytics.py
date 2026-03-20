"""
Parent Analytics Routes  
College-wide placement statistics and reports
"""
from fastapi import APIRouter, Depends, HTTPException
from shared.middleware.auth import require_parent
from shared.core.database import profiles, applications, drives
from collections import defaultdict
from datetime import datetime

router = APIRouter(prefix="/api/parent/analytics")


@router.get("")
async def get_analytics(current_user: dict = Depends(require_parent)):
    """
    Get college-wide placement analytics
    - Department-wise statistics
    - Package distribution
    - Top recruiters
    - Yearly trends
    """
    # Get all profiles
    all_profiles = list(profiles.find({}))
    all_applications = list(applications.find({}))
    
    # Overall statistics
    total_students = len(all_profiles)
    placed_students = [p for p in all_profiles if p.get("placementStatus") == "placed"]
    total_placed = len(placed_students)
    overall_placement_rate = (total_placed / total_students * 100) if total_students > 0 else 0
    
    # Department-wise statistics
    dept_stats = defaultdict(lambda: {"total": 0, "placed": 0, "packages": []})
    
    for profile in all_profiles:
        branch = profile.get("branch", "Unknown")
        dept_stats[branch]["total"] += 1
        
        if profile.get("placementStatus") == "placed":
            dept_stats[branch]["placed"] += 1
            
            # Get package info from applications
            student_apps = [a for a in all_applications if a.get("email") == profile.get("email") and a.get("status") == "selected"]
            if student_apps:
                for app in student_apps:
                    package = app.get("package", "0")
                    # Extract numeric value from package string (e.g., "10 LPA" -> 10)
                    try:
                        pkg_value = float(''.join(filter(lambda x: x.isdigit() or x == '.', str(package))))
                        dept_stats[branch]["packages"].append(pkg_value)
                    except:
                        pass
    
    # Calculate department-wise metrics
    department_analytics = []
    for dept, stats in dept_stats.items():
        total = stats["total"]
        placed = stats["placed"]
        packages = stats["packages"]
        
        avg_package = sum(packages) / len(packages) if packages else 0
        max_package = max(packages) if packages else 0
        placement_rate = (placed / total * 100) if total > 0 else 0
        
        department_analytics.append({
            "department": dept,
            "totalStudents": total,
            "placedStudents": placed,
            "placementRate": round(placement_rate, 2),
            "averagePackage": round(avg_package, 2),
            "highestPackage": round(max_package, 2)
        })
    
    # Sort by placement rate
    department_analytics.sort(key=lambda x: x["placementRate"], reverse=True)
    
    # Package distribution (0-5 LPA, 5-10 LPA, 10+ LPA)
    all_packages = []
    for profile in placed_students:
        student_apps = [a for a in all_applications if a.get("email") == profile.get("email") and a.get("status") == "selected"]
        if student_apps:
            for app in student_apps:
                package = app.get("package", "0")
                try:
                    pkg_value = float(''.join(filter(lambda x: x.isdigit() or x == '.', str(package))))
                    all_packages.append(pkg_value)
                except:
                    pass
    
    package_distribution = {
        "range_0_5": len([p for p in all_packages if 0 <= p < 5]),
        "range_5_10": len([p for p in all_packages if 5 <= p < 10]),
        "range_10_plus": len([p for p in all_packages if p >= 10])
    }
    
    # Top recruiters (companies with most placements)
    company_count = defaultdict(int)
    for app in all_applications:
        if app.get("status") == "selected":
            company = app.get("companyName", "Unknown")
            company_count[company] += 1
    
    top_recruiters = sorted(
        [{"company": k, "placementsCount": v} for k, v in company_count.items()],
        key=lambda x: x["placementsCount"],
        reverse=True
    )[:10]  # Top 10
    
    # Calculate average and highest package across college
    avg_college_package = sum(all_packages) / len(all_packages) if all_packages else 0
    highest_college_package = max(all_packages) if all_packages else 0
    
    return {
        "success": True,
        "overallStats": {
            "totalStudents": total_students,
            "placedStudents": total_placed,
            "unplacedStudents": total_students - total_placed,
            "placementRate": round(overall_placement_rate, 2),
            "averagePackage": round(avg_college_package, 2),
            "highestPackage": round(highest_college_package, 2)
        },
        "departmentAnalytics": department_analytics,
        "packageDistribution": package_distribution,
        "topRecruiters": top_recruiters
    }
