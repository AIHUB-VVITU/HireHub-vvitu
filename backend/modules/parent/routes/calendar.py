"""
Parent Calendar Routes
Shows calendar events related to child's placement journey
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime, timedelta
from bson import ObjectId

from shared.core.database import db
from shared.middleware.auth import require_parent

router = APIRouter(prefix="/calendar", tags=["Parent Calendar"])

# Collections
calendar_events = db["calendar_events"]
profiles = db["profiles"]
users = db["users"]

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
                "events": [],
                "total": 0,
                "message": "No child profile found"
            }

        child_id = str(child["_id"])
        student_name = f"{child.get('firstName', '')} {child.get('lastName', '')}"

        # Build query - get events for this student's interviews and department deadlines
        query = {
            "$or": [
                {"studentId": child_id},  # Events specifically for this student
                {
                    "eventType": {"$in": ["deadline", "important"]},
                    "department": child.get("department", "")  # Department-wide events
                }
            ]
        }

        # Add date range filter if provided
        if start_date and end_date:
            query["startTime"] = {
                "$gte": datetime.fromisoformat(start_date),
                "$lte": datetime.fromisoformat(end_date)
            }

        # Fetch events
        events = list(calendar_events.find(query).sort("startTime", 1))

        # Convert ObjectId to string and format for parent view
        for event in events:
            event["_id"] = str(event["_id"])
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
