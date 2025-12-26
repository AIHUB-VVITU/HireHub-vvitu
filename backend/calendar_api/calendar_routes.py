# calendar_api/calendar_routes.py

from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from pydantic import BaseModel

from auth.auth_middleware import student_auth
from core.database import calendar_events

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
        "attendees": event.get("attendees", [])
    }


# ---------------------------
# GET EVENTS
# ---------------------------
@router.get("/events")
def get_events(payload=Depends(student_auth)):
    events = calendar_events.find({"email": payload["email"]})
    return [serialize_event(e) for e in events]


# ---------------------------
# RSVP SCHEMA
# ---------------------------
class RSVPRequest(BaseModel):
    response: str  # accepted | declined | tentative


# ---------------------------
# UPDATE RSVP
# ---------------------------
@router.post("/events/{event_id}/rsvp")
def update_rsvp(
    event_id: str,
    body: RSVPRequest,
    payload=Depends(student_auth)
):
    # ✅ Validate ObjectId
    try:
        event_oid = ObjectId(event_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid event ID")

    event = calendar_events.find_one({"_id": event_oid})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    attendees = event.get("attendees", [])
    updated = False

    for attendee in attendees:
        if attendee["id"] == payload["id"]:
            attendee["response"] = body.response
            attendee["respondedAt"] = datetime.utcnow()
            updated = True

    if not updated:
        attendees.append({
            "id": payload["id"],
            "name": payload.get("firstName", "Student"),
            "response": body.response,
            "respondedAt": datetime.utcnow()
        })

    calendar_events.update_one(
        {"_id": event_oid},
        {"$set": {"attendees": attendees}}
    )

    return {"message": "RSVP updated successfully"}
