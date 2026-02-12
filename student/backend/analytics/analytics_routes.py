from fastapi import APIRouter, Depends
from auth.auth_middleware import student_auth
from core.database import applications, drives, profiles
from collections import defaultdict, Counter
import re

router = APIRouter(prefix="/analytics", tags=["Analytics"])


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
    user_stats = {
        "totalApplications": len(user_apps),
        "shortlisted": len([a for a in user_apps if a.get("status") == "shortlisted"]),
        "selected": len([a for a in user_apps if a.get("status") == "selected"]),
        "rejected": len([a for a in user_apps if a.get("status") == "rejected"]),
        "pending": len([a for a in user_apps if a.get("status") in ["applied", "under review"]]),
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
        branch_stats = {
            "avgApplications": round(len(branch_apps) / branch_student_count, 1),
            "avgShortlisted": round(len([a for a in branch_apps if a.get("status") == "shortlisted"]) / branch_student_count, 1),
            "avgSelected": round(len([a for a in branch_apps if a.get("status") == "selected"]) / branch_student_count, 1),
        }
        
        if len(branch_apps) > 0:
            branch_stats["avgShortlistRate"] = round((len([a for a in branch_apps if a.get("status") == "shortlisted"]) / len(branch_apps)) * 100, 1)
            branch_stats["avgSuccessRate"] = round((len([a for a in branch_apps if a.get("status") == "selected"]) / len(branch_apps)) * 100, 1)
        else:
            branch_stats["avgShortlistRate"] = 0
            branch_stats["avgSuccessRate"] = 0
    else:
        branch_stats = {
            "avgApplications": 0,
            "avgShortlisted": 0,
            "avgSelected": 0,
            "avgShortlistRate": 0,
            "avgSuccessRate": 0
        }
    
    # Generate insights
    insights = []
    if user_stats["totalApplications"] < branch_stats["avgApplications"]:
        diff = round(branch_stats["avgApplications"] - user_stats["totalApplications"])
        insights.append(f"Apply to {int(diff)} more drives to match your branch average")
    elif user_stats["totalApplications"] > branch_stats["avgApplications"]:
        insights.append("Great! You're applying to more drives than your branch average")
    
    if user_stats["shortlistRate"] > branch_stats["avgShortlistRate"]:
        insights.append(f"Your shortlist rate ({user_stats['shortlistRate']}%) is above branch average ({branch_stats['avgShortlistRate']}%)")
    
    if user_stats["totalApplications"] == 0:
        insights.append("Start applying to drives to see your performance metrics")
    
    return {
        "branch": user_branch,
        "userStats": user_stats,
        "branchStats": branch_stats,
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
    branch_stats = []
    for branch, data in branch_data.items():
        total_students = len(data["profiles"])
        total_apps = len(data["applications"])
        selected_apps = [a for a in data["applications"] if a.get("status") == "selected"]
        
        # Calculate average package
        packages = [parse_package(a.get("package")) for a in selected_apps if a.get("package")]
        avg_package = round(sum(packages) / len(packages), 2) if packages else 0
        
        # Calculate placement rate
        unique_selected_students = len(set(a.get("email") for a in selected_apps))
        placement_rate = round((unique_selected_students / total_students) * 100, 1) if total_students > 0 else 0
        
        branch_stats.append({
            "branch": branch,
            "totalStudents": total_students,
            "totalApplications": total_apps,
            "applicationsPerStudent": round(total_apps / total_students, 1) if total_students > 0 else 0,
            "placementRate": placement_rate,
            "studentsPlaced": unique_selected_students,
            "avgPackage": avg_package
        })
    
    # Sort by total applications
    branch_stats.sort(key=lambda x: x["totalApplications"], reverse=True)
    
    return {"branches": branch_stats}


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
            
            if status == "shortlisted":
                company_data[company]["shortlisted"] += 1
            elif status == "selected":
                company_data[company]["selected"] += 1
                package = parse_package(app.get("package"))
                if package > 0:
                    company_data[company]["packages"].append(package)
            elif status == "rejected":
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
    
    return {"companies": company_stats[:20]}  # Top 20 companies


# -------------------------
# SKILLS ANALYTICS
# -------------------------
@router.get("/skills")
def get_skills_analytics(user=Depends(student_auth)):
    """Get top skills in selected/placed students"""
    
    # Get selected applications
    selected_apps = list(applications.find({"status": "selected"}))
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
            "countInSelected": count,
            "percentageInSelected": percentage_selected,
            "percentageInAll": percentage_all,
            "demandScore": round(percentage_selected - percentage_all, 1)  # How much more common in selected students
        })
    
    # Sort by percentage in selected students
    skill_stats.sort(key=lambda x: x["percentageInSelected"], reverse=True)
    
    return {
        "skills": skill_stats,
        "totalSelectedStudents": len(selected_profiles),
        "totalStudents": len(all_profiles)
    }


# -------------------------
# CGPA DISTRIBUTION
# -------------------------
@router.get("/cgpa-distribution")
def get_cgpa_distribution(user=Depends(student_auth)):
    """Get CGPA-wise placement success rates"""
    
    # Get all profiles with CGPA
    all_profiles = list(profiles.find({"cgpa": {"$exists": True}}))
    
    # Get selected applications
    selected_apps = list(applications.find({"status": "selected"}))
    selected_emails = set(a.get("email") for a in selected_apps)
    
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
    
    return {"cgpaDistribution": cgpa_stats}
