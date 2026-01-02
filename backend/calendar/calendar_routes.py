from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime, timedelta
from typing import List

from auth.auth_middleware import student_auth, admin_auth
from core.database import calendar_events, applications, drives
from notifications.notification_routes import create_notification

router = APIRouter(prefix="/calendar", tags=["Calendar"])


def serialize_event(event):
    return {
        "id": str(event["_id"]),
        "title": event.get("title"),
        "description": event.get("description"),
        "eventType": event.get("eventType"),  # interview, test, deadline, general
        "startTime": event.get("startTime"),
        "endTime": event.get("endTime"),
        "location": event.get("location"),
        "isOnline": event.get("isOnline", False),
        "meetingLink": event.get("meetingLink"),
        "relatedDriveId": event.get("relatedDriveId"),
        "relatedApplicationId": event.get("relatedApplicationId"),
        "attendees": event.get("attendees", []),
        "hasConflict": event.get("hasConflict", False),
        "conflictingEvents": event.get("conflictingEvents", []),
        "createdBy": event.get("createdBy"),
        "createdAt": event.get("createdAt")
    }


# ----------------------------------
# HELPER: DETECT CONFLICTS
# ----------------------------------
def detect_conflicts(email, start_time, end_time, exclude_event_id=None):
    """Detect if a time slot conflicts with existing events"""
    query = {
        "attendees": email,
        "startTime": {"$lt": end_time},
        "endTime": {"$gt": start_time}
    }
    
    if exclude_event_id:
        query["_id"] = {"$ne": ObjectId(exclude_event_id)}
    
    conflicting = list(calendar_events.find(query))
    return conflicting


# ----------------------------------
# GET MY EVENTS
# ----------------------------------
@router.get("/events")
def get_my_events(user=Depends(student_auth)):
    """Get all calendar events for the current user"""
    email = user.get("email")
    
    events = calendar_events.find({
        "attendees": email
    }).sort("startTime", 1)
    
    return [serialize_event(e) for e in events]


# ----------------------------------
# GET EVENTS IN DATE RANGE
# ----------------------------------
@router.get("/events/range")
def get_events_in_range(
    start: str,
    end: str,
    user=Depends(student_auth)
):
    """Get events within a date range"""
    email = user.get("email")
    
    try:
        start_date = datetime.fromisoformat(start.replace('Z', '+00:00'))
        end_date = datetime.fromisoformat(end.replace('Z', '+00:00'))
    except:
        raise HTTPException(400, "Invalid date format. Use ISO format.")
    
    events = calendar_events.find({
        "attendees": email,
        "startTime": {"$gte": start_date},
        "endTime": {"$lte": end_date}
    }).sort("startTime", 1)
    
    return [serialize_event(e) for e in events]


# ----------------------------------
# CREATE EVENT (ADMIN)
# ----------------------------------
@router.post("/events")
def create_event(data: dict, admin=Depends(admin_auth)):
    """Admin creates a calendar event"""
    title = data.get("title")
    description = data.get("description", "")
    event_type = data.get("eventType", "general")
    start_time = datetime.fromisoformat(data.get("startTime").replace('Z', '+00:00'))
    end_time = datetime.fromisoformat(data.get("endTime").replace('Z', '+00:00'))
    location = data.get("location", "")
    is_online = data.get("isOnline", False)
    meeting_link = data.get("meetingLink", "")
    attendees = data.get("attendees", [])  # List of email addresses
    related_drive_id = data.get("relatedDriveId")
    related_application_id = data.get("relatedApplicationId")
    
    # Check for conflicts for each attendee
    conflicts_detected = []
    for attendee_email in attendees:
        conflicts = detect_conflicts(attendee_email, start_time, end_time)
        if conflicts:
            conflicts_detected.append({
                "attendee": attendee_email,
                "conflictCount": len(conflicts)
            })
    
    event = {
        "title": title,
        "description": description,
        "eventType": event_type,
        "startTime": start_time,
        "endTime": end_time,
        "location": location,
        "isOnline": is_online,
        "meetingLink": meeting_link,
        "relatedDriveId": related_drive_id,
        "relatedApplicationId": related_application_id,
        "attendees": attendees,
        "hasConflict": len(conflicts_detected) > 0,
        "conflictingAttendees": conflicts_detected,
        "createdBy": admin.get("email"),
        "createdAt": datetime.utcnow()
    }
    
    result = calendar_events.insert_one(event)
    event_id = str(result.inserted_id)
    
    # Notify all attendees
    for attendee in attendees:
        conflict_warning = " ⚠️ This event conflicts with your existing schedule!" if any(c["attendee"] == attendee for c in conflicts_detected) else ""
        create_notification(
            email=attendee,
            title=f"New Event: {title}",
            message=f"{event_type.capitalize()} scheduled for {start_time.strftime('%b %d, %Y at %I:%M %p')}.{conflict_warning}",
            notification_type="warning" if conflict_warning else "info",
            category="calendar",
            related_id=event_id,
            action_url="/calendar"
        )
    
    return {
        "message": "Event created successfully",
        "id": event_id,
        "conflictsDetected": len(conflicts_detected),
        "conflicts": conflicts_detected
    }


# ----------------------------------
# UPDATE EVENT (ADMIN)
# ----------------------------------
@router.put("/events/{event_id}")
def update_event(event_id: str, data: dict, admin=Depends(admin_auth)):
    """Admin updates a calendar event"""
    event = calendar_events.find_one({"_id": ObjectId(event_id)})
    
    if not event:
        raise HTTPException(404, "Event not found")
    
    # Extract update fields
    update_fields = {}
    if "title" in data:
        update_fields["title"] = data["title"]
    if "description" in data:
        update_fields["description"] = data["description"]
    if "startTime" in data:
        update_fields["startTime"] = datetime.fromisoformat(data["startTime"].replace('Z', '+00:00'))
    if "endTime" in data:
        update_fields["endTime"] = datetime.fromisoformat(data["endTime"].replace('Z', '+00:00'))
    if "location" in data:
        update_fields["location"] = data["location"]
    if "meetingLink" in data:
        update_fields["meetingLink"] = data["meetingLink"]
    
    update_fields["updatedAt"] = datetime.utcnow()
    
    calendar_events.update_one(
        {"_id": ObjectId(event_id)},
        {"$set": update_fields}
    )
    
    # Notify attendees about the update
    for attendee in event.get("attendees", []):
        create_notification(
            email=attendee,
            title=f"Event Updated: {event.get('title')}",
            message=f"The event details have been updated. Please check your calendar.",
            notification_type="info",
            category="calendar",
            related_id=event_id,
            action_url="/calendar"
        )
    
    return {"message": "Event updated successfully"}


# ----------------------------------
# DELETE EVENT (ADMIN)
# ----------------------------------
@router.delete("/events/{event_id}")
def delete_event(event_id: str, admin=Depends(admin_auth)):
    """Admin deletes a calendar event"""
    event = calendar_events.find_one({"_id": ObjectId(event_id)})
    
    if not event:
        raise HTTPException(404, "Event not found")
    
    # Notify attendees about cancellation
    for attendee in event.get("attendees", []):
        create_notification(
            email=attendee,
            title=f"Event Cancelled: {event.get('title')}",
            message=f"This event has been cancelled. Please check for alternative schedules.",
            notification_type="warning",
            category="calendar",
            related_id=None,
            action_url="/calendar"
        )
    
    calendar_events.delete_one({"_id": ObjectId(event_id)})
    
    return {"message": "Event deleted successfully"}


# ----------------------------------
# CHECK CONFLICTS FOR TIME SLOT
# ----------------------------------
@router.post("/conflicts/check")
def check_time_slot_conflicts(data: dict, user=Depends(student_auth)):
    """Check if a proposed time slot has conflicts"""
    email = user.get("email")
    
    try:
        start_time = datetime.fromisoformat(data.get("startTime").replace('Z', '+00:00'))
        end_time = datetime.fromisoformat(data.get("endTime").replace('Z', '+00:00'))
    except:
        raise HTTPException(400, "Invalid date format")
    
    conflicts = detect_conflicts(email, start_time, end_time)
    
    return {
        "hasConflict": len(conflicts) > 0,
        "conflictCount": len(conflicts),
        "conflicts": [serialize_event(c) for c in conflicts]
    }


# ----------------------------------
# SUGGEST ALTERNATIVE SLOTS
# ----------------------------------
@router.post("/conflicts/suggest")
def suggest_alternative_slots(data: dict, admin=Depends(admin_auth)):
    """Suggest alternative time slots for an event with conflicts"""
    attendees = data.get("attendees", [])
    duration_minutes = data.get("durationMinutes", 60)
    preferred_date = datetime.fromisoformat(data.get("preferredDate").replace('Z', '+00:00'))
    
    # Generate time slots for the day (9 AM to 6 PM)
    suggestions = []
    start_hour = 9
    end_hour = 18
    
    for hour in range(start_hour, end_hour):
        slot_start = preferred_date.replace(hour=hour, minute=0, second=0)
        slot_end = slot_start + timedelta(minutes=duration_minutes)
        
        # Check if slot is free for all attendees
        is_free_for_all = True
        for attendee in attendees:
            conflicts = detect_conflicts(attendee, slot_start, slot_end)
            if conflicts:
                is_free_for_all = False
                break
        
        if is_free_for_all:
            suggestions.append({
                "startTime": slot_start.isoformat(),
                "endTime": slot_end.isoformat(),
                "available": True
            })
    
    return {
        "suggestedSlots": suggestions[:5],  # Return top 5 suggestions
        "totalAvailableSlots": len(suggestions)
    }
