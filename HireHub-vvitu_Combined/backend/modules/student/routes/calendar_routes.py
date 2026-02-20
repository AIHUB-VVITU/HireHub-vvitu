# calendar_api/calendar_routes.py

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from pydantic import BaseModel

from auth.auth_middleware import student_auth
from shared.core.database import calendar_events
from utils.ics_generator import generate_ics_content, generate_ics_filename

router = APIRouter(prefix="/calendar", tags=["Calendar"])


# ---------------------------
# SERIALIZER
# ---------------------------
def serialize_event(event):
    start = event["startTime"]

    return {
        "id": str(event["_id"]),
        "title": event.get("title"),
        "type": event.get("type", "other"),

        "startTime": start,
        "endTime": event.get("endTime"),

        "date": start.date().isoformat(),
        "time": start.strftime("%H:%M") if start else None,

        "location": event.get("location") or event.get("venue"),
        "company": event.get("company"),
        "description": event.get("description"),

        "onlineMeeting": event.get("onlineMeeting"),
        "isImportant": event.get("isImportant", False)
    }


# ---------------------------
# GET EVENTS
# ---------------------------
@router.get("/events")
def get_events(payload=Depends(student_auth)):
    events = calendar_events.find({"email": payload["email"]})
    return [serialize_event(e) for e in events]


# ---------------------------
# GET EVENTS BY DATE RANGE
# ---------------------------
@router.get("/events/range")
def get_events_by_range(
    start: str,
    end: str,
    payload=Depends(student_auth)
):
    """Get calendar events within a date range"""
    try:
        # Parse ISO format dates from query params
        start_date = datetime.fromisoformat(start.replace('Z', '+00:00'))
        end_date = datetime.fromisoformat(end.replace('Z', '+00:00'))
        
        # Remove timezone info for MongoDB comparison
        start_date = start_date.replace(tzinfo=None)
        end_date = end_date.replace(tzinfo=None)
        
        # Query events within range for this user
        events = calendar_events.find({
            "email": payload["email"],
            "startTime": {
                "$gte": start_date,
                "$lte": end_date
            }
        })
        
        return [serialize_event(e) for e in events]
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid date format: {str(e)}")
    except Exception as e:
        print(f"[ERROR] get_events_by_range failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch events: {str(e)}")


# ---------------------------
# TOGGLE IMPORTANT STATUS
# ---------------------------
class ToggleImportantRequest(BaseModel):
    isImportant: bool


@router.post("/events/{event_id}/toggle-important")
def toggle_important(
    event_id: str,
    body: ToggleImportantRequest,
    payload=Depends(student_auth)
):
    """Mark/unmark an event as important for the student"""
    try:
        event_oid = ObjectId(event_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid event ID")

    event = calendar_events.find_one({"_id": event_oid})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # Check if event belongs to this user
    if event.get("email") != payload["email"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    calendar_events.update_one(
        {"_id": event_oid},
        {"$set": {"isImportant": body.isImportant}}
    )

    return {
        "message": "Event marked as important" if body.isImportant else "Event unmarked as important",
        "isImportant": body.isImportant
    }


# ---------------------------
# EXPORT EVENT AS .ICS FILE
# ---------------------------
@router.get("/events/{event_id}/export")
def export_event_ics(
    event_id: str,
    payload=Depends(student_auth)
):
    """
    Export calendar event as .ics file for Google Calendar, Outlook, Apple Calendar
    """
    # Validate ObjectId
    try:
        event_oid = ObjectId(event_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid event ID")

    # Get event
    event = calendar_events.find_one({"_id": event_oid})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Check if event belongs to this user
    if event.get("email") != payload["email"]:
        raise HTTPException(status_code=403, detail="Not authorized to export this event")
    
    # Generate .ics content
    ics_content = generate_ics_content(serialize_event(event))
    filename = generate_ics_filename(serialize_event(event))
    
    # Return as downloadable file
    return Response(
        content=ics_content,
        media_type="text/calendar",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )
