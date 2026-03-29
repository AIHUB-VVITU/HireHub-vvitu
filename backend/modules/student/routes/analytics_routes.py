from fastapi import APIRouter, Depends, HTTPException
from auth.auth_middleware import student_auth
from shared.core.database import applications, drives, profiles
from collections import defaultdict, Counter
import re

router = APIRouter(prefix="/analytics", tags=["Analytics"])

SELECTED_STATUSES = ["selected", "Selected"]
SHORTLISTED_STATUSES = ["shortlisted", "Shortlisted"]
REJECTED_STATUSES = ["rejected", "Rejected"]
PENDING_STATUSES = ["applied", "Applied", "under review", "Under Review", "pending", "Pending"]


def parse_package(package_str):
    """Parse package string like '4.5 LPA' to float 4.5"""
    if not package_str:
        return 0.0
    if isinstance(package_str, (int, float)):
        return float(package_str)
    # Extract numbers from string
    match = re.search(r'(\d+\.?\d*)', str(package_str))
    return float(match.group(1)) if match else 0.0


# -------------------------
# PERSONAL ANALYTICS
# -------------------------
@router.get("/personal")
def get_personal_analytics(user=Depends(student_auth)):
    """Get personal statistics compared to branch average"""
    email = user.get("email")
    
    # Get user profile
    profile = profiles.find_one({"email": email})
    if not profile:
        return {"error": "Profile not found"}
    
    user_branch = profile.get("branch")
    
    # Get user's applications
    user_apps = list(applications.find({"email": email}))
    
    # Get all applications from same branch
    branch_profiles = list(profiles.find({"branch": user_branch}))
    branch_emails = [p.get("email") for p in branch_profiles if p.get("email")]
    branch_apps = list(applications.find({"email": {"$in": branch_emails}}))
    
    # Calculate user stats
    selected_apps = [a for a in user_apps if a.get("status") in SELECTED_STATUSES]
    user_packages = [parse_package(a.get("package")) for a in selected_apps if a.get("package")]
    avg_package = round(sum(user_packages) / len(user_packages), 2) if user_packages else 0
    
    user_stats = {
        "applicationsSubmitted": len(user_apps),
        "totalApplications": len(user_apps),  # Keep for backward compatibility
        "shortlisted": len([a for a in user_apps if a.get("status") in SHORTLISTED_STATUSES]),
        "selected": len(selected_apps),
        "rejected": len([a for a in user_apps if a.get("status") in REJECTED_STATUSES]),
        "pending": len([a for a in user_apps if a.get("status") in PENDING_STATUSES]),
        "isPlaced": len(selected_apps) > 0,
        "avgPackageOffered": avg_package
    }
    
    if user_stats["totalApplications"] > 0:
        user_stats["shortlistRate"] = round((user_stats["shortlisted"] / user_stats["totalApplications"]) * 100, 1)
        user_stats["successRate"] = round((user_stats["selected"] / user_stats["totalApplications"]) * 100, 1)
    else:
        user_stats["shortlistRate"] = 0
        user_stats["successRate"] = 0
    
    # Calculate branch average
    branch_student_count = len(branch_emails)
    if branch_student_count > 0:
        # Get selected applications from branch
        selected_branch_apps = [a for a in branch_apps if a.get("status") in SELECTED_STATUSES]
        branch_packages = [parse_package(a.get("package")) for a in selected_branch_apps if a.get("package")]
        branch_avg_package = round(sum(branch_packages) / len(branch_packages), 2) if branch_packages else 0
        
        branch_average = {
            "applicationsPerStudent": round(len(branch_apps) / branch_student_count, 1),
            "avgApplications": round(len(branch_apps) / branch_student_count, 1),  # Keep for backward compatibility
            "avgShortlisted": round(len([a for a in branch_apps if a.get("status") in SHORTLISTED_STATUSES]) / branch_student_count, 1),
            "avgSelected": round(len([a for a in branch_apps if a.get("status") in SELECTED_STATUSES]) / branch_student_count, 1),
            "avgPackage": branch_avg_package
        }
        
        if len(branch_apps) > 0:
            branch_average["avgShortlistRate"] = round((len([a for a in branch_apps if a.get("status") in SHORTLISTED_STATUSES]) / len(branch_apps)) * 100, 1)
            branch_average["avgSuccessRate"] = round((len([a for a in branch_apps if a.get("status") in SELECTED_STATUSES]) / len(branch_apps)) * 100, 1)
        else:
            branch_average["avgShortlistRate"] = 0
            branch_average["avgSuccessRate"] = 0
    else:
        branch_average = {
            "applicationsPerStudent": 0,
            "avgApplications": 0,
            "avgShortlisted": 0,
            "avgSelected": 0,
            "avgShortlistRate": 0,
            "avgSuccessRate": 0,
            "avgPackage": 0
        }
    
    # Generate insights
    insights = []
    if user_stats["totalApplications"] < branch_average["avgApplications"]:
        diff = round(branch_average["avgApplications"] - user_stats["totalApplications"])
        insights.append(f"Apply to {int(diff)} more drives to match your branch average")
    elif user_stats["totalApplications"] > branch_average["avgApplications"]:
        insights.append("Great! You're applying to more drives than your branch average")
    
    if user_stats["shortlistRate"] > branch_average["avgShortlistRate"]:
        insights.append(f"Your shortlist rate ({user_stats['shortlistRate']}%) is above branch average ({branch_average['avgShortlistRate']}%)")
    
    if user_stats["totalApplications"] == 0:
        insights.append("Start applying to drives to see your performance metrics")
    
    return {
        "branch": user_branch,
        "userStats": user_stats,
        "branchAverage": branch_average,
        "branchStats": branch_average,  # Keep for backward compatibility
        "insights": insights
    }


# -------------------------
# BRANCH ANALYTICS
# -------------------------
@router.get("/branch")
def get_branch_analytics(user=Depends(student_auth)):
    """Get branch-wise placement statistics"""
    
    # Get all profiles
    all_profiles = list(profiles.find({}))
    
    # Group by branch
    branch_data = defaultdict(lambda: {"profiles": [], "applications": []})
    
    for profile in all_profiles:
        branch = profile.get("branch")
        if branch:
            branch_data[branch]["profiles"].append(profile)
    
    # Get applications for each branch
    for branch in branch_data:
        branch_emails = [p.get("email") for p in branch_data[branch]["profiles"] if p.get("email")]
        branch_apps = list(applications.find({"email": {"$in": branch_emails}}))
        branch_data[branch]["applications"] = branch_apps
    
    # Calculate statistics
    branch_stats_dict = {}
    for branch, data in branch_data.items():
        total_students = len(data["profiles"])
        total_apps = len(data["applications"])
        selected_apps = [a for a in data["applications"] if a.get("status") in SELECTED_STATUSES]
        
        # Calculate average package
        packages = [parse_package(a.get("package")) for a in selected_apps if a.get("package")]
        avg_package = round(sum(packages) / len(packages), 2) if packages else 0
        
        # Calculate placement rate
        unique_selected_students = len(set(a.get("email") for a in selected_apps))
        placement_rate = round((unique_selected_students / total_students) * 100, 1) if total_students > 0 else 0
        
        branch_stats_dict[branch] = {
            "totalStudents": total_students,
            "totalApplications": total_apps,
            "applicationsPerStudent": round(total_apps / total_students, 1) if total_students > 0 else 0,
            "placementRate": placement_rate,
            "studentsPlaced": unique_selected_students,
            "avgPackage": avg_package
        }
    
    return branch_stats_dict


# -------------------------
# COMPANY ANALYTICS
# -------------------------
@router.get("/companies")
def get_company_analytics(user=Depends(student_auth)):
    """Get company-wise success rates and statistics"""
    
    # Get all applications
    all_apps = list(applications.find({}))
    
    # Group by company
    company_data = defaultdict(lambda: {
        "total": 0,
        "shortlisted": 0,
        "selected": 0,
        "rejected": 0,
        "packages": []
    })
    
    for app in all_apps:
        company = app.get("company")
        status = app.get("status")
        
        if company:
            company_data[company]["total"] += 1
            
            if status in SHORTLISTED_STATUSES:
                company_data[company]["shortlisted"] += 1
            elif status in SELECTED_STATUSES:
                company_data[company]["selected"] += 1
                package = parse_package(app.get("package"))
                if package > 0:
                    company_data[company]["packages"].append(package)
            elif status in REJECTED_STATUSES:
                company_data[company]["rejected"] += 1
    
    # Calculate statistics
    company_stats = []
    for company, data in company_data.items():
        success_rate = round((data["selected"] / data["total"]) * 100, 1) if data["total"] > 0 else 0
        avg_package = round(sum(data["packages"]) / len(data["packages"]), 2) if data["packages"] else 0
        
        company_stats.append({
            "company": company,
            "totalApplications": data["total"],
            "shortlisted": data["shortlisted"],
            "selected": data["selected"],
            "rejected": data["rejected"],
            "successRate": success_rate,
            "avgPackage": avg_package
        })
    
    # Sort by total applications
    company_stats.sort(key=lambda x: x["totalApplications"], reverse=True)
    
    return {"topCompanies": company_stats[:20]}  # Top 20 companies


# -------------------------
# SKILLS ANALYTICS
# -------------------------
@router.get("/skills")
def get_skills_analytics(user=Depends(student_auth)):
    """Get top skills in selected/placed students"""
    
    # Get selected applications
    selected_apps = list(applications.find({"status": {"$in": SELECTED_STATUSES}}))
    selected_emails = list(set(a.get("email") for a in selected_apps))
    
    # Get profiles of selected students
    selected_profiles = list(profiles.find({"email": {"$in": selected_emails}}))
    
    # Get all profiles for comparison
    all_profiles = list(profiles.find({}))
    
    # Count skills in selected students
    selected_skills = Counter()
    for profile in selected_profiles:
        skills = profile.get("skills", [])
        for skill in skills:
            if skill:
                selected_skills[skill.lower()] += 1
    
    # Count skills in all students
    all_skills = Counter()
    for profile in all_profiles:
        skills = profile.get("skills", [])
        for skill in skills:
            if skill:
                all_skills[skill.lower()] += 1
    
    # Calculate percentages
    total_selected = len(selected_profiles) if selected_profiles else 1
    total_all = len(all_profiles) if all_profiles else 1
    
    skill_stats = []
    for skill, count in selected_skills.most_common(15):
        percentage_selected = round((count / total_selected) * 100, 1)
        percentage_all = round((all_skills.get(skill, 0) / total_all) * 100, 1)
        
        skill_stats.append({
            "skill": skill.title(),
            "count": count,  # Frontend expects "count"
            "countInSelected": count,  # Keep for backward compatibility
            "percentage": percentage_selected,  # Frontend expects "percentage"
            "percentageInSelected": percentage_selected,  # Keep for backward compatibility
            "percentageInAll": percentage_all,
            "demandScore": round(percentage_selected - percentage_all, 1)  # How much more common in selected students
        })
    
    # Sort by percentage in selected students
    skill_stats.sort(key=lambda x: x["percentageInSelected"], reverse=True)
    
    return {
        "topSkills": skill_stats,  # Frontend expects "topSkills"
        "skills": skill_stats,  # Keep for backward compatibility
        "totalSelectedStudents": len(selected_profiles),
        "totalStudents": len(all_profiles)
    }


# -------------------------
# CGPA DISTRIBUTION
# -------------------------
@router.get("/cgpa-distribution")
def get_cgpa_distribution(user=Depends(student_auth)):
    """Get CGPA-wise placement success rates"""
    try:
        # Get all profiles with CGPA
        all_profiles = list(profiles.find({"cgpa": {"$exists": True}}))
        
        # Get selected applications
        selected_apps = list(applications.find({"status": {"$in": SELECTED_STATUSES}}))
        selected_emails = set(a.get("email") for a in selected_apps if a.get("email"))
        
        # Define CGPA ranges
        cgpa_ranges = [
            (9.0, 10.0, "9.0-10.0"),
            (8.5, 9.0, "8.5-9.0"),
            (8.0, 8.5, "8.0-8.5"),
            (7.5, 8.0, "7.5-8.0"),
            (7.0, 7.5, "7.0-7.5"),
            (6.5, 7.0, "6.5-7.0"),
            (0, 6.5, "Below 6.5")
        ]
        
        cgpa_stats = []
        for min_cgpa, max_cgpa, label in cgpa_ranges:
            # Count students in this range
            range_profiles = [p for p in all_profiles if min_cgpa <= p.get("cgpa", 0) < max_cgpa]
            total_in_range = len(range_profiles)
            
            # Count selected students in this range
            selected_in_range = len([p for p in range_profiles if p.get("email") in selected_emails])
            
            # Calculate placement rate
            placement_rate = round((selected_in_range / total_in_range) * 100, 1) if total_in_range > 0 else 0
            
            if total_in_range > 0:  # Only include ranges with students
                cgpa_stats.append({
                    "range": label,
                    "totalStudents": total_in_range,
                    "studentsPlaced": selected_in_range,
                    "placementRate": placement_rate
                })
        
        return cgpa_stats  # Return array directly for frontend
    except Exception as e:
        print(f"[ERROR] get_cgpa_distribution failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch CGPA distribution: {str(e)}")
