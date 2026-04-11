"""
HOD Calendar Routes
Handles department events, drive schedules, and interview management
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime, timedelta, timezone
from bson import ObjectId
import re

from shared.core.database import db
from shared.middleware.auth import require_hod

router = APIRouter(prefix="/calendar", tags=["HOD Calendar"])

# Collections
calendar_events = db["calendar_events"]
profiles = db["profiles"]
users = db["users"]
drives = db["drives"]
applications = db["applications"]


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
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
        return to_naive_utc(parsed)
    except Exception:
        return None


def normalize_event_type(raw_type: object) -> str:
    value = str(raw_type or "").lower().strip()
    if value in {"interview", "session"}:
        return "Interview"
    if value in {"deadline", "blocked"}:
        return "Deadline"
    if value in {"meeting", "drive"}:
        return "Drive"
    if value in {"important", "announcement"}:
        return "Announcement"
    return "Announcement"


def normalize_status(status: str) -> str:
    return str(status or "").strip().lower().replace("-", "_").replace(" ", "_")


def is_within_range(value, start_date: Optional[datetime], end_date: Optional[datetime]) -> bool:
    when = parse_datetime(value)
    if not when:
        return False
    if start_date and when < start_date:
        return False
    if end_date and when > end_date:
        return False
    return True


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


def _regexes_for(values: list[str]) -> list[dict]:
    patterns = []
    for value in values:
        escaped = re.escape(_normalize_text(value))
        patterns.append(re.compile(f"^{escaped}$", re.IGNORECASE))
    return patterns


def _department_match_query(department: str) -> dict:
    variants = _department_variants(department)
    regexes = _regexes_for(variants)
    return {
        "$or": [
            {"department": {"$in": regexes}},
            {"branch": {"$in": regexes}},
        ]
    }


def _drive_department_query(department: str) -> dict:
    variants = _department_variants(department)
    regexes = _regexes_for(variants)
    return {
        "$or": [
            {"department": {"$in": regexes}},
            {"branch": {"$in": regexes}},
            {"eligibleBranches": {"$in": regexes}},
            {"eligibilityCriteria.branches": {"$in": regexes}},
            {"eligibleBranches": {"$exists": False}},
            {"eligibilityCriteria.branches": {"$exists": False}},
            {"eligibleBranches": []},
            {"eligibilityCriteria.branches": []},
        ]
    }

@router.get("/events")
async def get_hod_events(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    event_type: Optional[str] = None,
    current_user: dict = Depends(require_hod)
):
    """
    Get all calendar events for the HOD's department
    Includes interviews, deadlines, meetings, and important dates
    """
    try:
        department = current_user.get("department", "")
        start_dt = parse_datetime(start_date) if start_date else None
        end_dt = parse_datetime(end_date) if end_date else None

        # Build query
        query = _department_match_query(department)

        # Add date range filter if provided
        if start_dt and end_dt:
            query["startTime"] = {
                "$gte": start_dt,
                "$lte": end_dt,
            }

        # Fetch events
        events = list(calendar_events.find(query).sort("startTime", 1))

        # Add derived student interview/deadline events for department students
        department_students = list(profiles.find(_department_match_query(department), {"email": 1, "firstName": 1, "lastName": 1}))
        drive_cache = {}
        derived_events = []

        for student in department_students:
            student_email = str(student.get("email") or "").strip().lower()
            if not student_email:
                continue

            student_name = f"{student.get('firstName', '')} {student.get('lastName', '')}".strip() or student_email
            student_apps = list(applications.find(build_application_match_query(student_email)).sort("appliedDate", -1))

            for app in student_apps:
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

                status_value = normalize_status(app.get("status"))
                if status_value in {"interview", "interview_scheduled", "interviewed"}:
                    interview_time = (
                        app.get("interviewDate")
                        or (drive or {}).get("interviewDate")
                        or app.get("appliedDate")
                    )
                    if is_within_range(interview_time, start_dt, end_dt):
                        dt = parse_datetime(interview_time)
                        if dt:
                            derived_events.append({
                                "_id": f"derived-hod-interview-{str(app.get('_id'))}",
                                "title": f"Interview Update - {company_name}",
                                "description": f"{student_name} is in interview stage",
                                "eventType": "interview",
                                "type": "interview",
                                "companyName": company_name,
                                "startTime": dt,
                                "endTime": dt,
                                "studentEmail": student_email,
                                "studentName": student_name,
                                "driveId": str(drive_id) if drive_id else None,
                                "source": "application",
                            })

                deadline_time = (drive or {}).get("lastDate") or (drive or {}).get("deadline")
                if deadline_time and is_within_range(deadline_time, start_dt, end_dt):
                    dt = parse_datetime(deadline_time)
                    if dt:
                        derived_events.append({
                            "_id": f"derived-hod-deadline-{str(app.get('_id'))}",
                            "title": f"Application Deadline - {company_name}",
                            "description": f"Deadline relevant for {student_name}",
                            "eventType": "deadline",
                            "type": "deadline",
                            "companyName": company_name,
                            "startTime": dt,
                            "endTime": dt,
                            "studentEmail": student_email,
                            "studentName": student_name,
                            "driveId": str(drive_id) if drive_id else None,
                            "source": "application",
                        })

        deduped = {}
        for event in derived_events:
            event_id = str(event.get("_id"))
            if event_id:
                deduped[event_id] = event

        events.extend(deduped.values())
        events = sorted(events, key=lambda e: parse_datetime(e.get("startTime")) or datetime.max)

        allowed_types = {normalize_event_type(event_type)} if event_type else {
            "Interview",
            "Drive",
            "Deadline",
            "Announcement",
        }

        events = [
            event for event in events
            if normalize_event_type(event.get("eventType") or event.get("type")) in allowed_types
        ]

        # Convert ObjectId to string and enrich with drive info
        for event in events:
            event["_id"] = str(event["_id"])
            normalized_type = normalize_event_type(event.get("eventType") or event.get("type"))
            event["type"] = normalized_type
            event["eventType"] = normalized_type.lower()
            if "driveId" in event and event["driveId"]:
                drive = drives.find_one({"_id": ObjectId(event["driveId"])})
                if drive:
                    event["driveName"] = drive.get("companyName", "")
                    event["companyName"] = drive.get("companyName", "")
                    event["driveStatus"] = drive.get("status", "")

        return {
            "success": True,
            "events": events,
            "total": len(events),
            "department": department
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/events")
async def create_department_event(
    event_data: dict,
    current_user: dict = Depends(require_hod)
):
    """
    Create a new department event
    """
    try:
        hod_id = current_user.get("sub")
        department = current_user.get("department", "")
        hod_name = current_user.get("email", "HOD")

        # Validate required fields
        required_fields = ["title", "startTime", "endTime", "eventType"]
        for field in required_fields:
            if field not in event_data:
                raise HTTPException(status_code=400, detail=f"Missing required field: {field}")

        # Parse dates
        start_time = datetime.fromisoformat(event_data["startTime"])
        end_time = datetime.fromisoformat(event_data["endTime"])

        # Validate time range
        if end_time <= start_time:
            raise HTTPException(status_code=400, detail="End time must be after start time")

        # Check for conflicts with same event type
        conflicts = calendar_events.find_one({
            "department": department,
            "eventType": event_data["eventType"],
            "$or": [
                {
                    "startTime": {"$lt": end_time},
                    "endTime": {"$gt": start_time}
                }
            ]
        })

        if conflicts:
            raise HTTPException(
                status_code=409,
                detail="Time slot conflicts with existing event"
            )

        # Create event document
        event = {
            "department": department,
            "hodId": hod_id,
            "hodName": hod_name,
            "title": event_data["title"],
            "description": event_data.get("description", ""),
            "eventType": event_data["eventType"],  # interview, deadline, meeting, important
            "startTime": start_time,
            "endTime": end_time,
            "location": event_data.get("location", ""),
            "driveId": event_data.get("driveId", None),
            "companyName": event_data.get("companyName", ""),
            "interviewType": event_data.get("interviewType", ""),  # written, group discussion, technical, hr
            "interviewRound": event_data.get("interviewRound", ""),
            "venues": event_data.get("venues", []),
            "coordinators": event_data.get("coordinators", []),
            "status": "scheduled",  # scheduled, completed, cancelled, postponed
            "notes": event_data.get("notes", ""),
            "attachments": event_data.get("attachments", []),
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }

        # Insert into database
        result = calendar_events.insert_one(event)
        event["_id"] = str(result.inserted_id)

        return {
            "success": True,
            "message": "Event created successfully",
            "event": event
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/events/{event_id}")
async def update_department_event(
    event_id: str,
    event_data: dict,
    current_user: dict = Depends(require_hod)
):
    """
    Update an existing department event
    """
    try:
        department = current_user.get("department", "")

        # Find existing event
        event = calendar_events.find_one({
            "_id": ObjectId(event_id),
            "department": department
        })

        if not event:
            raise HTTPException(status_code=404, detail="Event not found")

        # Update fields
        update_data = {
            "updatedAt": datetime.utcnow()
        }

        if "title" in event_data:
            update_data["title"] = event_data["title"]
        if "description" in event_data:
            update_data["description"] = event_data["description"]
        if "startTime" in event_data:
            update_data["startTime"] = datetime.fromisoformat(event_data["startTime"])
        if "endTime" in event_data:
            update_data["endTime"] = datetime.fromisoformat(event_data["endTime"])
        if "location" in event_data:
            update_data["location"] = event_data["location"]
        if "status" in event_data:
            update_data["status"] = event_data["status"]
        if "venues" in event_data:
            update_data["venues"] = event_data["venues"]
        if "coordinators" in event_data:
            update_data["coordinators"] = event_data["coordinators"]
        if "notes" in event_data:
            update_data["notes"] = event_data["notes"]

        # Update in database
        calendar_events.update_one(
            {"_id": ObjectId(event_id)},
            {"$set": update_data}
        )

        return {
            "success": True,
            "message": "Event updated successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/events/{event_id}")
async def delete_department_event(
    event_id: str,
    current_user: dict = Depends(require_hod)
):
    """
    Delete a department event
    """
    try:
        department = current_user.get("department", "")

        # Find and delete event
        result = calendar_events.delete_one({
            "_id": ObjectId(event_id),
            "department": department
        })

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Event not found")

        return {
            "success": True,
            "message": "Event deleted successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/drives-with-schedules")
async def get_drives_with_schedules(
    current_user: dict = Depends(require_hod)
):
    """
    Get all active drives with their interview schedules for the department
    """
    try:
        department = current_user.get("department", "")

        # Get active drives for the department
        active_drives = list(drives.find({
            "$and": [
                _drive_department_query(department),
                {"status": {"$regex": "^(active|open|in_progress|interview_phase)$", "$options": "i"}},
                {"isExpired": {"$ne": True}},
            ]
        }).sort("createdAt", -1))

        # Enrich with calendar events
        drives_with_events = []
        for drive in active_drives:
            drive["_id"] = str(drive["_id"])

            # Get associated calendar events
            events = list(calendar_events.find({
                "$and": [
                    {"driveId": str(drive["_id"])},
                    _department_match_query(department),
                ]
            }).sort("startTime", 1))

            # Convert ObjectIds in events
            for event in events:
                event["_id"] = str(event["_id"])

            drive["events"] = events
            drive["eventCount"] = len(events)
            drives_with_events.append(drive)

        return {
            "success": True,
            "drives": drives_with_events,
            "total": len(drives_with_events),
            "department": department
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/deadlines")
async def get_upcoming_deadlines(
    days: int = 30,
    current_user: dict = Depends(require_hod)
):
    """
    Get upcoming deadlines for the next N days
    """
    try:
        department = current_user.get("department", "")
        now = datetime.utcnow()
        future_date = now + timedelta(days=days)

        # Get upcoming deadlines
        deadlines = list(calendar_events.find({
            "$and": [
                _department_match_query(department),
                {"eventType": {"$regex": "^deadline$", "$options": "i"}},
                {"startTime": {"$gte": now, "$lte": future_date}},
            ]
        }).sort("startTime", 1))

        # Convert ObjectIds
        for deadline in deadlines:
            deadline["_id"] = str(deadline["_id"])
            if "driveId" in deadline and deadline["driveId"]:
                drive = drives.find_one({"_id": ObjectId(deadline["driveId"])})
                if drive:
                    deadline["companyName"] = drive.get("companyName", "")

        return {
            "success": True,
            "deadlines": deadlines,
            "total": len(deadlines),
            "days": days
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats")
async def get_calendar_stats(
    current_user: dict = Depends(require_hod)
):
    """
    Get calendar statistics for HOD dashboard
    """
    try:
        department = current_user.get("department", "")
        now = datetime.utcnow()

        # Upcoming interviews (next 7 days)
        upcoming_interviews = calendar_events.count_documents({
            "$and": [
                _department_match_query(department),
                {"eventType": {"$regex": "^interview$", "$options": "i"}},
                {"startTime": {"$gte": now, "$lte": now + timedelta(days=7)}},
                {"status": {"$regex": "^scheduled$", "$options": "i"}},
            ]
        })

        # Upcoming deadlines (next 7 days)
        upcoming_deadlines = calendar_events.count_documents({
            "$and": [
                _department_match_query(department),
                {"eventType": {"$regex": "^deadline$", "$options": "i"}},
                {"startTime": {"$gte": now, "$lte": now + timedelta(days=7)}},
            ]
        })

        # Active drives
        active_drives = drives.count_documents({
            "$and": [
                _drive_department_query(department),
                {"status": {"$regex": "^(active|open|in_progress|interview_phase)$", "$options": "i"}},
                {"isExpired": {"$ne": True}},
            ]
        })

        # Completed interviews this month
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        completed_interviews = calendar_events.count_documents({
            "$and": [
                _department_match_query(department),
                {"eventType": {"$regex": "^interview$", "$options": "i"}},
                {"startTime": {"$gte": month_start}},
                {"status": {"$regex": "^completed$", "$options": "i"}},
            ]
        })

        return {
            "success": True,
            "upcomingInterviews": upcoming_interviews,
            "upcomingDeadlines": upcoming_deadlines,
            "activeDrives": active_drives,
            "completedInterviewsThisMonth": completed_interviews
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
