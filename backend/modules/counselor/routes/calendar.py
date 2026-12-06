"""
Counselor Calendar Routes
Handles counseling session scheduling and calendar management
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime, timedelta
from bson import ObjectId
from datetime import timezone
import re

from shared.core.database import db
from shared.middleware.auth import require_counselor
from shared.utils.application_status import normalize_application_status

router = APIRouter(prefix="/calendar", tags=["Counselor Calendar"])

# Collections
counselor_events = db["counselor_events"]
calendar_events = db["calendar_events"]
profiles = db["profiles"]
users = db["users"]
applications = db["applications"]
drives = db["drives"]


def normalize_status(status: str) -> str:
    return normalize_application_status(status)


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


@router.get("/events")
async def get_counselor_events(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: dict = Depends(require_counselor)
):
    """
    Get all calendar events for the counselor
    Optionally filter by date range
    """
    try:
        counselor_id = current_user.get("sub")
        counselor_email = current_user.get("email")

        # Add date range filter if provided
        start_dt = parse_datetime(start_date) if start_date else None
        end_dt = parse_datetime(end_date) if end_date else None

        counselor = users.find_one({"_id": ObjectId(counselor_id)})
        assigned_emails = counselor.get("assignedStudents", []) if counselor else []
        assigned_emails = [str(e).strip().lower() for e in assigned_emails if str(e).strip()]

        # Add derived student interview/deadline events from applications.
        derived_events = []
        drive_cache = {}
        for student_email in assigned_emails:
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
                student_name = app.get("studentName") or student_email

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
                                "_id": f"derived-interview-{str(app.get('_id'))}",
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
                            "_id": f"derived-deadline-{str(app.get('_id'))}",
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
        events = sorted(deduped.values(), key=lambda e: parse_datetime(e.get("startTime")) or datetime.max)

        # Convert ObjectId to string
        for event in events:
            event["_id"] = str(event.get("_id"))
            if "studentId" in event and event.get("studentId"):
                # Get student details
                student = profiles.find_one({"_id": ObjectId(event.get("studentId"))})
                if student:
                    event["studentName"] = f"{student.get('firstName', '')} {student.get('lastName', '')}"
                    event["studentEmail"] = student.get("email", "")

        return {
            "success": True,
            "events": events,
            "total": len(events)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/events")
async def create_counseling_session(
    event_data: dict,
    current_user: dict = Depends(require_counselor)
):
    """
    Create a new counseling session or event
    """
    try:
        counselor_id = current_user.get("sub")
        counselor_name = current_user.get("email", "Counselor")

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

        # Check for conflicts
        conflicts = calendar_events.find_one({
            "counselorId": counselor_id,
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
            "counselorId": counselor_id,
            "counselorName": counselor_name,
            "title": event_data["title"],
            "description": event_data.get("description", ""),
            "eventType": event_data["eventType"],  # session, meeting, blocked
            "startTime": start_time,
            "endTime": end_time,
            "location": event_data.get("location", ""),
            "isOnline": event_data.get("isOnline", False),
            "meetingLink": event_data.get("meetingLink", ""),
            "studentId": event_data.get("studentId", None),
            "studentEmail": event_data.get("studentEmail", None),
            "status": "scheduled",  # scheduled, completed, cancelled
            "notes": event_data.get("notes", ""),
            "reminders": event_data.get("reminders", []),
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }

        # Insert into database
        result = calendar_events.insert_one(event)
        event["_id"] = str(result.inserted_id)

        # If student is assigned, add to their calendar too
        if event.get("studentId"):
            student_event = event.copy()
            student_event["_id"] = ObjectId()
            student_event["role"] = "student"
            student_event["source"] = "counselor"
            calendar_events.insert_one(student_event)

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
async def update_counseling_session(
    event_id: str,
    event_data: dict,
    current_user: dict = Depends(require_counselor)
):
    """
    Update an existing counseling session
    """
    try:
        counselor_id = current_user.get("sub")

        # Find existing event
        event = calendar_events.find_one({
            "_id": ObjectId(event_id),
            "counselorId": counselor_id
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
        if "meetingLink" in event_data:
            update_data["meetingLink"] = event_data["meetingLink"]
        if "status" in event_data:
            update_data["status"] = event_data["status"]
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
async def delete_counseling_session(
    event_id: str,
    current_user: dict = Depends(require_counselor)
):
    """
    Delete a counseling session
    """
    try:
        counselor_id = current_user.get("sub")

        # Find and delete event
        result = calendar_events.delete_one({
            "_id": ObjectId(event_id),
            "counselorId": counselor_id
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


@router.get("/availability")
async def get_counselor_availability(
    date: str,
    current_user: dict = Depends(require_counselor)
):
    """
    Get counselor's availability for a specific date
    Returns free time slots
    """
    try:
        counselor_id = current_user.get("sub")
        target_date = datetime.fromisoformat(date).date()

        # Get all events for the day
        start_of_day = datetime.combine(target_date, datetime.min.time())
        end_of_day = datetime.combine(target_date, datetime.max.time())

        booked_events = list(calendar_events.find({
            "counselorId": counselor_id,
            "startTime": {"$gte": start_of_day, "$lte": end_of_day}
        }).sort("startTime", 1))

        # Define working hours (9 AM to 5 PM)
        working_start = datetime.combine(target_date, datetime.strptime("09:00", "%H:%M").time())
        working_end = datetime.combine(target_date, datetime.strptime("17:00", "%H:%M").time())

        # Calculate free slots (30-minute intervals)
        free_slots = []
        current_time = working_start

        for event in booked_events:
            event_start = event["startTime"]

            # Add free time before this event
            while current_time < event_start:
                slot_end = current_time + timedelta(minutes=30)
                if slot_end <= event_start:
                    free_slots.append({
                        "start": current_time.isoformat(),
                        "end": slot_end.isoformat()
                    })
                current_time = slot_end

            # Skip to end of this event
            current_time = max(current_time, event["endTime"])

        # Add remaining free time after last event
        while current_time < working_end:
            slot_end = min(current_time + timedelta(minutes=30), working_end)
            free_slots.append({
                "start": current_time.isoformat(),
                "end": slot_end.isoformat()
            })
            current_time = slot_end

        return {
            "success": True,
            "date": date,
            "freeSlots": free_slots,
            "bookedEvents": len(booked_events)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/students")
async def get_assigned_students(
    current_user: dict = Depends(require_counselor)
):
    """
    Get list of students assigned to this counselor
    For use in session scheduling dropdown
    """
    try:
        counselor_id = current_user.get("sub")

        counselor = users.find_one({"_id": ObjectId(counselor_id)})
        assigned_emails = counselor.get("assignedStudents", []) if counselor else []
        assigned_emails = [str(e).strip().lower() for e in assigned_emails if str(e).strip()]

        # Get assigned students
        students = list(profiles.find({
            "$or": [
                {"counselorId": counselor_id},
                {"email": {"$in": assigned_emails}},
            ]
        }).sort("firstName", 1))

        # Format for dropdown
        student_list = []
        for student in students:
            student_list.append({
                "id": str(student["_id"]),
                "name": f"{student.get('firstName', '')} {student.get('lastName', '')}",
                "email": student.get("email", ""),
                "rollNumber": student.get("rollNumber", ""),
                "branch": student.get("branch", ""),
                "placementStatus": student.get("placementStatus", "")
            })

        return {
            "success": True,
            "students": student_list,
            "total": len(student_list)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats")
async def get_calendar_stats(
    current_user: dict = Depends(require_counselor)
):
    """
    Get calendar statistics for counselor dashboard
    """
    try:
        counselor_id = current_user.get("sub")
        now = datetime.utcnow()

        # Upcoming sessions (next 7 days)
        upcoming = calendar_events.count_documents({
            "counselorId": counselor_id,
            "startTime": {"$gte": now, "$lte": now + timedelta(days=7)},
            "status": "scheduled"
        })

        # Pending sessions (overdue)
        pending = calendar_events.count_documents({
            "counselorId": counselor_id,
            "endTime": {"$lt": now},
            "status": "scheduled"
        })

        # Total sessions this month
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        total_month = calendar_events.count_documents({
            "counselorId": counselor_id,
            "startTime": {"$gte": month_start}
        })

        # Completed sessions this month
        completed_month = calendar_events.count_documents({
            "counselorId": counselor_id,
            "startTime": {"$gte": month_start},
            "status": "completed"
        })

        return {
            "success": True,
            "upcomingSessions": upcoming,
            "pendingSessions": pending,
            "totalSessionsThisMonth": total_month,
            "completedSessionsThisMonth": completed_month
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
