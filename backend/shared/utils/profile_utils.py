# utils/profile_utils.py

from typing import Dict, Any, List


FIELD_DEFINITIONS = [
    # Personal Info (20%)
    {"key": "firstName", "label": "First name", "section": "personal", "weight": 4, "source": "user"},
    {"key": "lastName", "label": "Last name", "section": "personal", "weight": 4, "source": "user"},
    {"key": "phone", "label": "Phone number", "section": "personal", "weight": 4, "source": "user"},
    {"key": "email", "label": "Email address", "section": "personal", "weight": 4, "source": "user"},
    {"key": "gender", "label": "Gender", "section": "personal", "weight": 4, "source": "profile"},

    # Academic Info (20%)
    {"key": "rollNumber", "label": "Roll number", "section": "academic", "weight": 5, "source": "user"},
    {"key": "branch", "label": "Branch", "section": "academic", "weight": 5, "source": "profile"},
    {"key": "year", "label": "Year", "section": "academic", "weight": 5, "source": "profile"},
    {"key": "cgpa", "label": "CGPA", "section": "academic", "weight": 5, "source": "profile"},

    # Skills & Projects (30%)
    {"key": "skills", "label": "Skills", "section": "skillsProjects", "weight": 10, "source": "profile"},
    {"key": "projects", "label": "Projects", "section": "skillsProjects", "weight": 20, "source": "profile"},

    # Documents (20%)
    {"key": "resume", "label": "Resume", "section": "documents", "weight": 10, "source": "profile"},
    {"key": "profilePhoto", "label": "Profile photo", "section": "documents", "weight": 10, "source": "profile"},
    {"key": "education", "label": "Education", "section": "education", "weight": 10, "source": "profile"},
]

def calculate_profile_completion(profile_data: Dict, user_data: Dict) -> Dict[str, Any]:
    """
    Calculate profile completion percentage based on multiple criteria
    Returns completion %, missing fields, and category breakdown
    """
    
    # Define all checkable fields with their weights
    fields_to_check = {
        definition["key"]: {
            "label": definition["label"],
            "section": definition["section"],
            "weight": definition["weight"],
            "value": user_data.get(definition["key"]) if definition["source"] == "user" else profile_data.get(definition["key"], [] if definition["key"] in ["skills", "projects"] else None),
        }
        for definition in FIELD_DEFINITIONS
    }

    # O-10: pre-seed academic identity from OAuth / email formula when profile lags
    meta = {}
    if isinstance(user_data.get("studentEmailMeta"), dict):
        meta = user_data.get("studentEmailMeta") or {}
    elif isinstance(profile_data.get("studentEmailMeta"), dict):
        meta = profile_data.get("studentEmailMeta") or {}

    branch_value = (
        fields_to_check["branch"]["value"]
        or profile_data.get("branch")
        or user_data.get("branch")
        or user_data.get("programCode")
        or profile_data.get("programCode")
        or meta.get("programCode")
    )
    fields_to_check["branch"]["value"] = branch_value

    if not fields_to_check["rollNumber"]["value"]:
        fields_to_check["rollNumber"]["value"] = (
            user_data.get("rollNumber")
            or profile_data.get("rollNumber")
            or profile_data.get("rollno")
        )

    # Prefer explicit year; otherwise derive from admission year (email formula)
    if not fields_to_check["year"]["value"]:
        admission = profile_data.get("admissionYear") or user_data.get("admissionYear") or meta.get("admissionYear")
        if admission:
            try:
                from datetime import datetime
                joining = int(admission)
                now = datetime.utcnow()
                anchor = now.year if now.month >= 7 else now.year - 1
                year_number = max(1, min(4, anchor - joining + 1))
                labels = {1: "First Year", 2: "Second Year", 3: "Third Year", 4: "Final Year"}
                fields_to_check["year"]["value"] = labels.get(year_number, "Final Year")
            except Exception:
                fields_to_check["year"]["value"] = admission

    total_weight = 100
    achieved_weight = 0
    missing_fields = []
    missing_field_details = []
    
    for field_name, field_info in fields_to_check.items():
        value = field_info["value"]
        weight = field_info["weight"]
        
        is_filled = False

        if field_name == "education":
            is_filled = bool(
                profile_data.get("education", {}).get("tenth")
                and profile_data.get("education", {}).get("twelfth")
                and profile_data.get("education", {}).get("graduation")
            )
        
        # Check if field is filled based on type
        elif isinstance(value, str) and value.strip():
            is_filled = True
        elif isinstance(value, (int, float)) and value is not None:
            is_filled = True
        elif isinstance(value, list) and len(value) > 0:
            is_filled = True
        elif isinstance(value, dict) and any(value.values()):
            is_filled = True
        
        if is_filled:
            achieved_weight += weight
        else:
            missing_fields.append(field_name)
            missing_field_details.append({
                "key": field_name,
                "label": field_info.get("label", field_name),
                "section": field_info.get("section", "other"),
                "weight": weight,
                "source": "synced" if field_info.get("source") == "user" else "profile",
            })
    
    completion_percentage = round(achieved_weight, 2)
    
    # Category-wise breakdown
    categories = {
        "personal": {
            "completed": all([
                user_data.get("firstName"),
                user_data.get("lastName"),
                user_data.get("phone"),
                user_data.get("email"),
                profile_data.get("gender") or profile_data.get("sex"),
            ]),
            "percentage": 20 if all([
                user_data.get("firstName"),
                user_data.get("lastName"),
                user_data.get("phone"),
                user_data.get("email"),
                profile_data.get("gender") or profile_data.get("sex"),
            ]) else 0
        },
        "academic": {
            "completed": all([
                user_data.get("rollNumber"),
                profile_data.get("branch"),
                profile_data.get("year"),
                profile_data.get("cgpa") is not None
            ]),
            "percentage": 20 if all([user_data.get("rollNumber"), profile_data.get("branch"),
                                     profile_data.get("year"), profile_data.get("cgpa") is not None]) else 0
        },
        "skillsProjects": {
            "completed": len(profile_data.get("skills", [])) >= 3 and len(profile_data.get("projects", [])) >= 1,
            "percentage": 30 if (len(profile_data.get("skills", [])) >= 3 and 
                                len(profile_data.get("projects", [])) >= 1) else 0
        },
        "documents": {
            "completed": profile_data.get("resume") and profile_data.get("profilePhoto"),
            "percentage": 20 if (profile_data.get("resume") and profile_data.get("profilePhoto")) else 0
        },
        "education": {
            "completed": bool(profile_data.get("education", {}).get("tenth") and profile_data.get("education", {}).get("twelfth") and profile_data.get("education", {}).get("graduation")),
            "percentage": 10 if (profile_data.get("education", {}).get("tenth") and profile_data.get("education", {}).get("twelfth") and profile_data.get("education", {}).get("graduation")) else 0
        },
        "optional": {
            "completed": bool(
                profile_data.get("socialLinks", {}).get("linkedin") or
                profile_data.get("socialLinks", {}).get("github") or
                profile_data.get("address")
            ),
            "percentage": 0
        }
    }
    
    return {
        "completionPercentage": completion_percentage,
        "isComplete": completion_percentage >= 100,
        "missingFields": missing_fields,
        "missingFieldDetails": missing_field_details,
        "categories": categories,
        "fieldsCount": {
            "total": len(fields_to_check),
            "filled": len(fields_to_check) - len(missing_fields),
            "missing": len(missing_fields)
        }
    }


def calculate_profile_strength(profile_data: Dict, user_data: Dict) -> Dict[str, Any]:
    """
    Calculate profile strength score (0-100) based on quality and completeness
    Higher score = better profile for placements
    """
    
    score = 0
    max_score = 100
    tips = []
    breakdown = {}
    
    # 1. Profile Completion (30 points)
    completion_data = calculate_profile_completion(profile_data, user_data)
    completion_score = (completion_data["completionPercentage"] / 100) * 30
    score += completion_score
    breakdown["profileCompletion"] = round(completion_score, 2)
    
    if completion_score < 24:  # Less than 80% of 30
        tips.append("Complete all profile fields to boost your score")
    
    # 2. Skills (15 points)
    skills = profile_data.get("skills", [])
    skills_count = len(skills)
    if skills_count == 0:
        skills_score = 0
        tips.append("Add at least 5 technical skills")
    elif skills_count < 5:
        skills_score = (skills_count / 5) * 15
        tips.append(f"Add {5 - skills_count} more skills to reach the ideal count")
    else:
        skills_score = 15
    score += skills_score
    breakdown["skills"] = round(skills_score, 2)
    
    # 3. Projects (25 points)
    projects = profile_data.get("projects", [])
    projects_count = len(projects)
    if projects_count == 0:
        projects_score = 0
        tips.append("Add at least 2 projects to showcase your work")
    elif projects_count == 1:
        projects_score = 12
        tips.append("Add one more project to strengthen your profile")
    elif projects_count >= 2:
        projects_score = 25
    score += projects_score
    breakdown["projects"] = round(projects_score, 2)
    
    # 4. Experience/Internships (15 points)
    experience = profile_data.get("experience", [])
    exp_count = len(experience)
    if exp_count == 0:
        exp_score = 0
        tips.append("Add internship or work experience")
    elif exp_count >= 1:
        exp_score = 15
    score += exp_score
    breakdown["experience"] = round(exp_score, 2)
    
    # 5. Education Details (10 points)
    education = profile_data.get("education", {})
    edu_score = 0
    if education.get("tenth"):
        edu_score += 3
    else:
        tips.append("Add 10th standard details")
    
    if education.get("twelfth"):
        edu_score += 3
    else:
        tips.append("Add 12th standard details")
    
    if education.get("graduation"):
        edu_score += 4
    
    score += edu_score
    breakdown["education"] = round(edu_score, 2)
    
    # 6. Certifications (10 points)
    certifications = profile_data.get("certifications", [])
    cert_count = len(certifications)
    if cert_count == 0:
        cert_score = 0
        tips.append("Add professional certifications")
    elif cert_count >= 2:
        cert_score = 10
    else:
        cert_score = 5
    score += cert_score
    breakdown["certifications"] = round(cert_score, 2)
    
    # 7. Social Presence (5 points)
    social_links = profile_data.get("socialLinks", {})
    social_score = 0
    if social_links.get("linkedin"):
        social_score += 2
    else:
        tips.append("Add LinkedIn profile")
    
    if social_links.get("github"):
        social_score += 2
    else:
        tips.append("Add GitHub profile")
    
    if social_links.get("portfolio"):
        social_score += 1
    
    score += social_score
    breakdown["socialPresence"] = round(social_score, 2)
    
    # Cap score at max_score (100)
    score = min(score, max_score)
    
    # Calculate strength level
    if score < 40:
        strength_level = "Poor"
        strength_color = "error"
        tips.insert(0, "Your profile needs significant improvement. Start with adding projects and skills.")
    elif score < 60:
        strength_level = "Fair"
        strength_color = "warning"
        tips.insert(0, "Your profile is okay but has room for improvement.")
    elif score < 75:
        strength_level = "Good"
        strength_color = "info"
        tips.insert(0, "Your profile is good! Add certifications and experience to make it great.")
    elif score < 85:
        strength_level = "Strong"
        strength_color = "success"
        tips.insert(0, "Excellent profile! You're well-prepared for placements.")
    else:
        strength_level = "Excellent"
        strength_color = "success"
        tips = ["Outstanding profile! You're highly competitive for top companies."]
    
    return {
        "score": round(score, 2),
        "maxScore": max_score,
        "level": strength_level,
        "color": strength_color,
        "breakdown": breakdown,
        "improvementTips": tips[:5]  # Limit to top 5 tips
    }
