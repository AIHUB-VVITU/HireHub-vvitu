from fastapi import APIRouter, Depends, HTTPException, Query
from shared.middleware.auth import get_current_user
from shared.core.database import (
    profiles, drives, users, applications, 
    cdc_members, job_notifications, alumni_posts
)
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import json
from bson import ObjectId
import pandas as pd
import io
from fastapi.responses import StreamingResponse
from shared.core.onboarding_contract import get_vvit_branch_code_map

class JSONEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, ObjectId):
            return str(o)
        if isinstance(o, datetime):
            return o.isoformat()
        return super().default(o)

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/status")
async def get_reports_status(current_user: dict = Depends(get_current_user)):
    """
    Returns a placeholder status for the reports module.
    """
    role = current_user.get("role", "user")
    return {
        "status": "active",
        "message": "Dynamic reporting engine ready.",
        "role": role,
        "available_soon": False
    }

@router.get("/meta")
async def get_report_metadata(current_user: dict = Depends(get_current_user)):
    """
    Returns available report types and filter options.
    """
    role = current_user.get("role")
    if role not in {"cdc_member", "cdc_director", "counselor", "hod", "admin"}:
        raise HTTPException(status_code=403, detail="Reports access requires placement staff role")
    all_reports = {
        "cdc_member": [
            {
                "id": "cdc_member_summary", 
                "name": "CDC Member Summary", 
                "description": "Overview of assigned drives, active status, and selection rates.",
                "fields": ["CDC Member", "Email", "Total Drives", "Active Drives", "Pending Approvals", "Total Applications", "Total Selections", "Selection Rate"],
                "requires": []
            },
            {
                "id": "drive_list_detailed", 
                "name": "Detailed Drive List", 
                "description": "Granular metrics for each drive including eligible vs applicant counts.",
                "fields": ["Drive ID", "Company", "Role", "Status", "Deadline", "Eligible Count", "Applicant Count", "Shortlisted Count", "Selected Count"],
                "requires": ["batch", "branch"]
            }
        ],
        "cdc_director": [
            {
                "id": "dept_placement_summary", 
                "name": "Dept-Wise Placement Summary", 
                "description": "Overall placement rates comparison across all departments.",
                "fields": ["Department", "Total Students", "Overall Placement Rate"],
                "requires": ["batch"]
            },
            {
                "id": "company_performance_analytics",
                "name": "Company Performance Analytics",
                "description": "Analysis of drives conducted, selection counts, and average packages per company.",
                "fields": ["Company", "Drives Conducted", "Total Applied", "Total Selected", "Avg Package (LPA)"],
                "requires": ["time_period"]
            },
            {
                "id": "drive_approval_log",
                "name": "Drive Approval & Decision Log",
                "description": "Tracking of drive submissions and director decisions.",
                "fields": ["Drive ID", "Company", "Job Role", "Submitted By", "Submitted At", "Decision At", "Status"],
                "requires": []
            }
        ],
        "hod": [
            {
                "id": "dept_overall_student_report", 
                "name": "Dept Student Overall Details", 
                "description": "Comprehensive profile view of all students in the department.",
                "fields": ["Roll Number", "Name", "Section", "CGPA", "Placement Status", "Applied Drives", "Counselor Name"],
                "requires": ["batch", "section"]
            },
            {
                "id": "dept_drive_analytics", 
                "name": "Department Drive Analytics", 
                "description": "View of drives and participation metrics specifically for your department.",
                "fields": ["Company", "Role", "Total Strength", "Eligible Count", "Applied Count", "Viewed Count"],
                "requires": ["batch"]
            },
            {
                "id": "roundwise_student_tracking", 
                "name": "Drive-Specific Round Tracking", 
                "description": "Track individual student progress through specific drive rounds.",
                "fields": ["RegdNo", "Student Name", "Company", "Role", "Total Rounds", "Current Round", "Status"],
                "requires": ["batch"]
            }
        ],
        "counselor": [
            {
                "id": "counselor_student_mapping", 
                "name": "Assigned Student Profile Report", 
                "description": "Detailed monitoring of assigned students' academic and placement status.",
                "fields": ["Roll Number", "Name", "Branch", "CGPA", "Placement Status", "Applied Drives", "Parent Contact"],
                "requires": ["batch"]
            },
            {
                "id": "counselor_round_report", 
                "name": "Student Application Round Report", 
                "description": "Detailed history of student progress in various drives (Assigned students only).",
                "fields": ["RegdNo", "Student Name", "Company", "Role", "Total Rounds", "Current Round", "MinCGPA", "Backlogs"],
                "requires": ["batch"]
            }
        ],
        "parent": [
            {
                "id": "child_profile_view", 
                "name": "Child Academic & Profile View", 
                "description": "Overview of your child's profile and academic performance.",
                "fields": ["Roll Number", "Name", "Branch", "CGPA", "Section", "Skills"],
                "requires": []
            },
            {
                "id": "child_eligibility_tracking",
                "name": "Placement Eligibility & Participation",
                "description": "Tracking child's eligibility vs actual applications across drives.",
                "fields": ["Student Name", "RegdNo", "Total Drives", "Eligible Drives", "Applied Drives", "Ineligible Drives"],
                "requires": []
            },
            {
                "id": "child_btech_performance",
                "name": "B.Tech Semester Performance",
                "description": "Semester-wise SGPA and Credit tracking.",
                "fields": ["Semester", "Examination Date", "Total Credits", "SGPA", "Status"],
                "requires": []
            }
        ],
        "alumni": [
            {
                "id": "alumni_engagement_summary", 
                "name": "Post Performance Summary", 
                "description": "Engagement metrics for your success stories and career advice posts.",
                "fields": ["Total Posts", "Total Views", "Total Likes", "Total Comments", "Avg Views Per Post", "Engagement Rate"],
                "requires": ["time_period"]
            },
            {
                "id": "audience_impact_report", 
                "name": "Engagement by Audience Type", 
                "description": "Breakdown of how different platform roles interact with your content.",
                "fields": ["Audience Type", "Views", "Likes", "Comments", "Shares", "Avg Engagement Rate"],
                "requires": ["time_period"]
            }
        ],
        "student": [
            {
                "id": "student_personal_dataset", 
                "name": "My Personal Placement Data", 
                "description": "Complete consolidated view of your personal profile and placement-ready data.",
                "fields": ["Roll Number", "Full Name", "Branch", "CGPA", "Backlogs", "Applied Count", "Skills"],
                "requires": []
            },
            {
                "id": "student_eligible_drives", 
                "name": "Drive-Specific Eligibility List", 
                "description": "Listing of drives where you are eligible and your current application status.",
                "fields": ["Company", "Role", "MinCGPA", "Deadline", "Status"],
                "requires": []
            }
        ]
    }

    filters = {
        "branches": ["CSE", "IT", "ECE", "EEE", "CIVIL", "MECH", "AIML", "CSBS"],
        "batches": [2022, 2023, 2024, 2025, 2026],
        "sections": ["A", "B", "C", "D"],
        "time_periods": ["Last 30 Days", "Last 6 Months", "Last Year", "All Time"],
        "formats": ["json", "csv", "excel", "pdf"]
    }

    return {"reports_all": all_reports, "filters": filters}


@router.get('/branches')
async def get_branch_master():
    """
    Returns the centralized branch master used across onboarding and eligibility checks.
    Response: { branches: [{ code: 'CSE', name: 'Computer Science & Engineering' }, ...] }
    """
    branch_map = get_vvit_branch_code_map()
    seen = set()
    branches = []
    # Preserve order by iterating numeric keys, but dedupe by programCode
    for _, meta in branch_map.items():
        code = (meta.get('programCode') or '').upper()
        name = meta.get('branchName') or code
        if code and code not in seen:
            seen.add(code)
            branches.append({"code": code, "name": name})

    if 'AIML' not in seen:
        branches.append({"code": 'AIML', "name": 'Artificial Intelligence & Machine Learning'})
    if 'CSM' not in seen:
        branches.append({"code": 'CSM', "name": 'CSE (Artificial Intelligence & Machine Learning)'})

    return {"branches": branches}

def get_kpis_for_report(report_id: str, results: List[Dict]):
    """Calculate quick summary KPIs for the dashboard based on results."""
    if not results:
        return []
    
    if report_id == "placement_drive_report":
        active = len([r for r in results if r.get("Status") == "Active"])
        return [
            {"label": "Total Drives", "value": len(results)},
            {"label": "Active Drives", "value": active},
            {"label": "Expired", "value": len(results) - active}
        ]
    elif report_id == "dept_performance_comparison":
        placed = sum([r.get("Total Offers", 0) for r in results])
        return [
            {"label": "Total Offers", "value": placed},
            {"label": "Placed Students", "value": placed} # Simplification for mock
        ]
    return []

@router.get("/generate")
async def generate_report_data(
    report_id: str,
    batch: Optional[str] = Query(None),
    branch: Optional[str] = Query(None),
    section: Optional[str] = Query(None),
    time_period: Optional[str] = Query(None),
    format: str = "json",
    current_user: dict = Depends(get_current_user),
):
    """
    Generate structured report data from live Mongo collections.
    Requires authentication. Scoped to CDC / director / counselor / hod roles.
    """
    role = current_user.get("role")
    allowed = {"cdc_member", "cdc_director", "counselor", "hod", "admin"}
    if role not in allowed:
        raise HTTPException(status_code=403, detail="Reports access requires placement staff role")

    results = []
    
    try:
        # CDC MEMBER REPORTS — live drives collection
        if report_id == "cdc_member_summary":
            member_emails = set()
            for d in drives.find({}, {"announcedBy": 1, "createdBy": 1, "cdcMember": 1}):
                for key in ("announcedBy", "createdBy", "cdcMember"):
                    if d.get(key):
                        member_emails.add(d[key])
            if not member_emails:
                member_emails = {
                    u.get("email")
                    for u in users.find({"role": "cdc_member"}, {"email": 1})
                    if u.get("email")
                }
            for email in sorted(member_emails):
                owned = list(drives.find({"$or": [
                    {"announcedBy": email},
                    {"createdBy": email},
                    {"cdcMember": email},
                ]}))
                active = sum(1 for d in owned if str(d.get("status") or "").lower() == "active")
                pending = sum(1 for d in owned if "pending" in str(d.get("status") or "").lower())
                drive_ids = [str(d["_id"]) for d in owned]
                app_count = applications.count_documents({"driveId": {"$in": drive_ids}}) if drive_ids else 0
                selected = applications.count_documents({
                    "driveId": {"$in": drive_ids},
                    "status": {"$in": ["selected", "offered"]},
                }) if drive_ids else 0
                rate = f"{(100.0 * selected / app_count):.1f}%" if app_count else "0%"
                results.append({
                    "CDC Member": email.split("@")[0],
                    "Email": email,
                    "Total Drives": len(owned),
                    "Active Drives": active,
                    "Pending Approvals": pending,
                    "Total Applications": app_count,
                    "Total Selections": selected,
                    "Selection Rate": rate,
                })

        elif report_id == "drive_list_detailed":
            query = {}
            if branch:
                query["eligibilityCriteria.branches"] = branch
            cursor = drives.find(query).limit(100)
            for drive in cursor:
                drive_id = str(drive.get("_id"))
                applicant_count = applications.count_documents({"driveId": drive_id})
                shortlisted = applications.count_documents({
                    "driveId": drive_id,
                    "status": {"$in": ["shortlisted", "interview", "interview_scheduled"]},
                })
                selected = applications.count_documents({
                    "driveId": drive_id,
                    "status": {"$in": ["selected", "offered"]},
                })
                deadline = drive.get("deadline") or drive.get("applicationDeadline")
                results.append({
                    "Drive ID": drive_id[:8].upper(),
                    "Company": drive.get("company"),
                    "Role": drive.get("role") or drive.get("jobRole"),
                    "Status": drive.get("status"),
                    "Deadline": deadline.strftime("%Y-%m-%d") if hasattr(deadline, "strftime") else (str(deadline) if deadline else "N/A"),
                    "Eligible Count": drive.get("eligibleCount") or "—",
                    "Applicant Count": applicant_count,
                    "Shortlisted Count": shortlisted,
                    "Selected Count": selected,
                })

        # CDC DIRECTOR REPORTS
        elif report_id == "dept_placement_summary":
            pipeline = [
                {"$group": {"_id": {"$ifNull": ["$branch", "$programCode"]}, "total": {"$sum": 1}}},
                {"$sort": {"total": -1}},
                {"$limit": 20},
            ]
            for group in profiles.aggregate(pipeline):
                dept = group.get("_id") or "Unknown"
                total = group.get("total") or 0
                placed = applications.count_documents({
                    "status": {"$in": ["selected", "offered"]},
                    "$or": [{"branch": dept}, {"programCode": dept}],
                })
                rate = f"{(100.0 * placed / total):.1f}%" if total else "0%"
                results.append({
                    "Department": dept,
                    "Total Students": total,
                    "Overall Placement Rate": rate,
                })

        elif report_id == "company_performance_analytics":
            cursor = drives.aggregate([
                {"$group": {"_id": "$company", "drives": {"$sum": 1}}}
            ])
            for group in cursor:
                company = group.get("_id") or "Unknown"
                company_drives = list(drives.find({"company": company}, {"_id": 1}))
                ids = [str(d["_id"]) for d in company_drives]
                applied = applications.count_documents({"driveId": {"$in": ids}}) if ids else 0
                selected = applications.count_documents({
                    "driveId": {"$in": ids},
                    "status": {"$in": ["selected", "offered"]},
                }) if ids else 0
                results.append({
                    "Company": company,
                    "Drives Conducted": group["drives"],
                    "Total Applied": applied,
                    "Total Selected": selected,
                    "Avg Package (LPA)": "—",
                })

        elif report_id == "drive_approval_log":
            for drive in drives.find({"approvalHistory": {"$exists": True}}).limit(100):
                history = drive.get("approvalHistory") or []
                last = history[-1] if history else {}
                results.append({
                    "Drive ID": str(drive.get("_id"))[:8].upper(),
                    "Company": drive.get("company"),
                    "Job Role": drive.get("role") or drive.get("jobRole"),
                    "Submitted By": drive.get("announcedBy") or drive.get("createdBy"),
                    "Submitted At": str(last.get("submittedAt") or drive.get("createdAt") or ""),
                    "Decision At": str(last.get("decidedAt") or ""),
                    "Status": drive.get("status"),
                })

        # HOD / counselor scoped student report
        elif report_id == "dept_overall_student_report":
            query = {}
            if branch:
                query["$or"] = [{"branch": branch}, {"programCode": branch}]
            if section:
                query["section"] = section
            if role == "counselor":
                # Scope to assigned students only via counselor email
                query["counselorEmail"] = current_user.get("email")
            cursor = profiles.find(query).limit(100)
            for p in cursor:
                email = p.get("email")
                applied = applications.count_documents({"email": email}) if email else 0
                results.append({
                    "Roll Number": p.get("rollNumber") or p.get("rollNo") or "N/A",
                    "Name": f"{p.get('firstName', '')} {p.get('lastName', '')}".strip(),
                    "Section": p.get("section", "A"),
                    "CGPA": p.get("cgpa", 0),
                    "Placement Status": "Placed" if p.get("isPlaced") else "Active",
                    "Applied Drives": applied,
                    "Counselor Name": p.get("counselorEmail") or "—",
                })

        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown or unsupported report_id: {report_id}. Use /reports/meta for available ids.",
            )

        return json.loads(JSONEncoder().encode({
            "report_id": report_id,
            "results": results,
            "generated_at": datetime.now().isoformat(),
            "generated_by": current_user.get("email"),
            "dataSource": "live",
        }))

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error generating report: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

