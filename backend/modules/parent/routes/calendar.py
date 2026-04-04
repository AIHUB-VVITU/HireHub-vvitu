"""
Parent Calendar Routes
Shows calendar events related to child's placement journey
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime, timedelta
from bson import ObjectId
import re
from datetime import timezone

from shared.core.database import db
from shared.middleware.auth import require_parent

router = APIRouter(prefix="/calendar", tags=["Parent Calendar"])

# Collections
calendar_events = db["calendar_events"]
profiles = db["profiles"]
users = db["users"]
applications = db["applications"]
drives = db["drives"]


def normalize_event_type(raw_type: str) -> str:
    value = str(raw_type or "").strip().lower()
    if value in {"interview"}:
        return "interview"
    if value in {"deadline"}:
        return "deadline"
    if value in {"important", "announcement"}:
        return "important"
    return "other"


def normalize_status(status: str) -> str:
    return str(status or "").strip().lower().replace("-", "_").replace(" ", "_")


def build_email_match_query(email: str):
    normalized = str(email or "").strip().lower()
    if not normalized:
        return {"email": "__missing__"}
    return {
        "$or": [
            {"email": normalized},
            {"email": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}},
        ]
    }


def build_application_match_query(email: str):
    normalized = str(email or "").strip().lower()
    if not normalized:
        return {"email": "__missing__"}
    return {
        "$or": [
            {"email": normalized},
            {"studentEmail": normalized},
            {"email": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}},
            {"studentEmail": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}},
        ]
    }


def parse_datetime(value):
    def to_naive_utc(dt: datetime) -> datetime:
        if dt.tzinfo is not None and dt.utcoffset() is not None:
            return dt.astimezone(timezone.utc).replace(tzinfo=None)
        return dt

    if isinstance(value, datetime):
        return to_naive_utc(value)
    if value is None:
        return None
    text = str(value).strip()
    if not text:
        return None
    try:
        # Handle ISO strings with Z suffix
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
        return to_naive_utc(parsed)
    except Exception:
        return None


def is_within_range(value, start_date: Optional[datetime], end_date: Optional[datetime]) -> bool:
    when = parse_datetime(value)
    if not when:
        return False
    if start_date and when < start_date:
        return False
    if end_date and when > end_date:
        return False
    return True

@router.get("/events")
async def get_parent_events(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: dict = Depends(require_parent)
):
    """
    Get calendar events related to parent's child
    Includes interviews, deadlines, and important placement events
    """
    try:
        child_email = current_user.get("childEmail")
        if not child_email:
            return {
                "success": True,
                "events": [],
                "total": 0,
                "message": "No child email found"
            }

        # Get child profile
        child = profiles.find_one(build_email_match_query(child_email))
        if not child:
            return {
                "success": True,
                "events": [],
                "total": 0,
                "message": "No child profile found"
            }

        child_id = str(child["_id"])
        student_name = f"{child.get('firstName', '')} {child.get('lastName', '')}"

        start_dt = parse_datetime(start_date) if start_date else None
        end_dt = parse_datetime(end_date) if end_date else None

        department_value = child.get("department") or child.get("branch") or ""

        # Build query - get events for this student's interviews and department deadlines
        query = {
            "$or": [
                {"studentId": child_id},  # Events specifically for this student
                {
                    "eventType": {"$in": ["deadline", "important"]},
                    "$or": [
                        {"department": department_value},
                        {"branch": department_value},
                    ]
                }
            ]
        }

        # Add date range filter if provided
        if start_dt and end_dt:
            query["startTime"] = {
                "$gte": start_dt,
                "$lte": end_dt
            }

        # Fetch events
        events = list(calendar_events.find(query).sort("startTime", 1))

        # Parent calendar should show only essential guidance events.
        events = [
            event for event in events
            if normalize_event_type(event.get("eventType") or event.get("type")) in {"interview", "deadline", "important"}
        ]

        # Derive calendar-friendly events from child applications and related drives
        drive_cache = {}
        derived_events = []
        child_apps = list(applications.find(build_application_match_query(child_email)).sort("appliedDate", -1))

        for app in child_apps:
            status_value = normalize_status(app.get("status"))
            drive = None
            drive_id = app.get("driveId")

            if drive_id:
                drive_key = str(drive_id)
                if drive_key in drive_cache:
                    drive = drive_cache[drive_key]
                else:
                    try:
                        drive = drives.find_one({"_id": ObjectId(drive_id)})
                    except Exception:
                        drive = None
                    drive_cache[drive_key] = drive

            company_name = (
                app.get("companyName")
                or app.get("company")
                or (drive or {}).get("company")
                or (drive or {}).get("companyName")
                or "Placement"
            )
            location = (drive or {}).get("location") or ""

            # Interview progress event derived from application status
            if status_value in {"interview", "interview_scheduled", "interviewed"}:
                interview_time = (
                    app.get("interviewDate")
                    or (drive or {}).get("interviewDate")
                    or (drive or {}).get("lastDate")
                    or (drive or {}).get("deadline")
                    or app.get("appliedDate")
                )
                if is_within_range(interview_time, start_dt, end_dt):
                    dt = parse_datetime(interview_time)
                    if dt:
                        derived_events.append({
                            "_id": f"derived-interview-{str(app.get('_id'))}",
                            "title": f"Interview Update - {company_name}",
                            "description": "Interview stage update from application progress",
                            "eventType": "interview",
                            "type": "interview",
                            "companyName": company_name,
                            "location": location,
                            "startTime": dt,
                            "endTime": dt,
                            "source": "application",
                            "driveId": str(drive_id) if drive_id else None,
                            "applicationId": str(app.get("_id")) if app.get("_id") else None,
                        })

            # Related drive deadline for context in parent calendar
            deadline_time = (drive or {}).get("lastDate") or (drive or {}).get("deadline")
            if deadline_time and is_within_range(deadline_time, start_dt, end_dt):
                dt = parse_datetime(deadline_time)
                if dt:
                    derived_events.append({
                        "_id": f"derived-deadline-{str(app.get('_id'))}",
                        "title": f"Application Deadline - {company_name}",
                        "description": "Drive deadline relevant to your child\'s application",
                        "eventType": "deadline",
                        "type": "deadline",
                        "companyName": company_name,
                        "location": location,
                        "startTime": dt,
                        "endTime": dt,
                        "source": "application",
                        "driveId": str(drive_id) if drive_id else None,
                        "applicationId": str(app.get("_id")) if app.get("_id") else None,
                    })

        events.extend(derived_events)

        # Deduplicate by event id and sort by start time
        deduped = {}
        for event in events:
            event_id = str(event.get("_id"))
            if not event_id:
                continue
            deduped[event_id] = event

        events = sorted(
            deduped.values(),
            key=lambda e: parse_datetime(e.get("startTime")) or datetime.max
        )

        # Convert ObjectId to string and format for parent view
        for event in events:
            event["_id"] = str(event.get("_id"))
            # Hide sensitive counselor/HOD details from parent
            event.pop("counselorId", None)
            event.pop("hodId", None)

        return {
            "success": True,
            "events": events,
            "total": len(events),
            "childName": student_name
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/upcoming")
async def get_upcoming_events(
    days: int = 30,
    current_user: dict = Depends(require_parent)
):
    """
    Get upcoming events for the next N days
    """
    try:
        parent_id = current_user.get("sub")

        child_email = current_user.get("childEmail")
        if not child_email:
            return {
                "success": True,
                "events": [],
                "total": 0,
                "message": "No child email found"
            }

        # Get child profile
        child = profiles.find_one({"email": child_email})
        if not child:
            return {
                "success": True,
                "upcomingEvents": [],
                "total": 0
            }

        child_id = str(child["_id"])
        now = datetime.utcnow()
        future_date = now + timedelta(days=days)

        # Get upcoming events
        query = {
            "$or": [
                {
                    "studentId": child_id,
                    "startTime": {"$gte": now, "$lte": future_date}
                },
                {
                    "eventType": {"$in": ["deadline", "important"]},
                    "department": child.get("department", ""),
                    "startTime": {"$gte": now, "$lte": future_date}
                }
            ]
        }

        events = list(calendar_events.find(query).sort("startTime", 1))

        # Keep upcoming feed concise and parent-relevant.
        events = [
            event for event in events
            if normalize_event_type(event.get("eventType") or event.get("type")) in {"interview", "deadline", "important"}
        ]

        # Convert ObjectIds
        for event in events:
            event["_id"] = str(event["_id"])
            event.pop("counselorId", None)
            event.pop("hodId", None)

        return {
            "success": True,
            "upcomingEvents": events,
            "total": len(events),
            "days": days
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats")
async def get_calendar_stats(
    current_user: dict = Depends(require_parent)
):
    """
    Get calendar statistics for parent dashboard
    """
    try:
        parent_id = current_user.get("sub")

        child_email = current_user.get("childEmail")
        if not child_email:
            return {
                "success": True,
                "events": [],
                "total": 0,
                "message": "No child email found"
            }

        # Get child profile
        child = profiles.find_one({"email": child_email})
        if not child:
            return {
                "success": True,
                "upcomingInterviews": 0,
                "upcomingDeadlines": 0,
                "completedInterviews": 0
            }

        child_id = str(child["_id"])
        now = datetime.utcnow()

        # Upcoming interviews (next 30 days)
        upcoming_interviews = calendar_events.count_documents({
            "studentId": child_id,
            "eventType": "interview",
            "startTime": {"$gte": now, "$lte": now + timedelta(days=30)},
            "status": "scheduled"
        })

        # Upcoming deadlines (next 30 days)
        upcoming_deadlines = calendar_events.count_documents({
            "department": child.get("department", ""),
            "eventType": "deadline",
            "startTime": {"$gte": now, "$lte": now + timedelta(days=30)}
        })

        # Completed interviews this month
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        completed_interviews = calendar_events.count_documents({
            "studentId": child_id,
            "eventType": "interview",
            "startTime": {"$gte": month_start},
            "status": "completed"
        })

        return {
            "success": True,
            "upcomingInterviews": upcoming_interviews,
            "upcomingDeadlines": upcoming_deadlines,
            "completedInterviews": completed_interviews
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
