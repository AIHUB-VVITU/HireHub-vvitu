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
        query = {
            "$or": [
                {"department": department},
                {"branch": department},
            ]
        }

        # Add date range filter if provided
        if start_dt and end_dt:
            query["startTime"] = {
                "$gte": start_dt,
                "$lte": end_dt,
            }

        # Fetch events
        events = list(calendar_events.find(query).sort("startTime", 1))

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
            "department": department,
            "status": {"$in": ["open", "in_progress", "interview_phase"]}
        }).sort("createdAt", -1))

        # Enrich with calendar events
        drives_with_events = []
        for drive in active_drives:
            drive["_id"] = str(drive["_id"])

            # Get associated calendar events
            events = list(calendar_events.find({
                "driveId": str(drive["_id"]),
                "department": department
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
            "department": department,
            "eventType": "deadline",
            "startTime": {"$gte": now, "$lte": future_date}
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
            "department": department,
            "eventType": "interview",
            "startTime": {"$gte": now, "$lte": now + timedelta(days=7)},
            "status": "scheduled"
        })

        # Upcoming deadlines (next 7 days)
        upcoming_deadlines = calendar_events.count_documents({
            "department": department,
            "eventType": "deadline",
            "startTime": {"$gte": now, "$lte": now + timedelta(days=7)}
        })

        # Active drives
        active_drives = drives.count_documents({
            "department": department,
            "status": {"$in": ["open", "in_progress", "interview_phase"]}
        })

        # Completed interviews this month
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        completed_interviews = calendar_events.count_documents({
            "department": department,
            "eventType": "interview",
            "startTime": {"$gte": month_start},
            "status": "completed"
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
