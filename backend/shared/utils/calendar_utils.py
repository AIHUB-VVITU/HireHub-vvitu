# utils/calendar_utils.py
"""
Utility functions for automatic calendar event creation
"""
from datetime import datetime, timedelta
from shared.core.database import calendar_events, profiles
from shared.utils.eligibility import is_eligible
from typing import List, Dict


def create_calendar_events_for_drive(drive_data: Dict, eligible_student_emails: List[str] = None):
    """
    Automatically create calendar events for a placement drive
    Creates 2 events per eligible student:
    1. Drive Opening/Posted Date event
    2. Application Deadline event
    
    Args:
        drive_data: Dictionary containing drive information
        eligible_student_emails: List of student emails who are eligible. 
                                If None, will fetch all profiles matching criteria
    """
    
    drive_id = str(drive_data.get("_id"))
    company = drive_data.get("company")
    role = drive_data.get("role")
    deadline = drive_data.get("deadline")
    posted_date = drive_data.get("postedDate")
    
    # Get eligible students if not provided
    if eligible_student_emails is None:
        eligible_student_emails = get_eligible_students(drive_data.get("eligibilityCriteria", {}))
    
    if not eligible_student_emails:
        print(f"⚠️  No eligible students found for {company} drive")
        return
    
    events_to_create = []
    
    for student_email in eligible_student_emails:
        # Event 1: Drive Posted/Opening Event
        if posted_date:
            events_to_create.append({
                "email": student_email,
                "title": f"{company} Drive - {role}",
                "type": "Drive",
                "startTime": posted_date,
                "endTime": posted_date + timedelta(hours=1),
                "company": company,
                "description": f"New placement drive opened for {role} position at {company}",
                "driveId": drive_id,
                "attendees": []
            })
        
        # Event 2: Application Deadline Event  
        if deadline:
            events_to_create.append({
                "email": student_email,
                "title": f"{company} Application Deadline",
                "type": "Deadline",
                "startTime": deadline,
                "endTime": deadline + timedelta(hours=1),
                "company": company,
                "description": f"Last date to apply for {role} position at {company}",
                "driveId": drive_id,
                "attendees": []
            })
    
    # Bulk insert events
    if events_to_create:
        result = calendar_events.insert_many(events_to_create)
        print(f"✓ Created {len(result.inserted_ids)} calendar events for {company} drive")
        print(f"  - {len(eligible_student_emails)} eligible students")
        print(f"  - 2 events per student (Drive + Deadline)")
        return result.inserted_ids
    
    return []


def get_eligible_students(eligibility_criteria: Dict) -> List[str]:
    """
    A2 — same eligibility rules as student apply (shared is_eligible),
    including gender / years / branch aliases. Placement status must be active.
    """
    candidates = list(profiles.find({
        "$or": [
            {"rollNo": {"$exists": True, "$nin": [None, ""]}},
            {"rollno": {"$exists": True, "$nin": [None, ""]}},
            {"email": {"$exists": True, "$nin": [None, ""]}},
        ]
    }))

    emails = []
    for profile in candidates:
        placement = str(profile.get("placementStatus") or "active").strip().lower()
        if placement not in {"active", "unplaced", ""}:
            continue
        if is_eligible(profile, eligibility_criteria or {}):
            email = profile.get("email")
            if email:
                emails.append(email)
    return emails


def create_interview_calendar_event(student_email: str, interview_data: Dict, drive_data: Dict):
    """
    Create a calendar event for an interview
    
    Args:
        student_email: Student's email
        interview_data: Dict with interview details (date, time, location, link)
        drive_data: Dict with drive information
    """
    company = drive_data.get("company")
    role = drive_data.get("role")
    drive_id = str(drive_data.get("_id"))
    
    event = {
        "email": student_email,
        "title": f"{company} Interview - {interview_data.get('round', 'Round 1')}",
        "type": "Interview",
        "startTime": interview_data.get("dateTime"),
        "endTime": interview_data.get("dateTime") + timedelta(hours=1),
        "location": interview_data.get("location", "TBD"),
        "company": company,
        "description": f"Interview for {role} position at {company}",
        "driveId": drive_id,
        "attendees": [],
        "onlineMeeting": interview_data.get("onlineMeeting")
    }
    
    result = calendar_events.insert_one(event)
    print(f"✓ Created interview calendar event for {student_email}")
    return result.inserted_id


def delete_drive_calendar_events(drive_id: str):
    """
    Delete all calendar events associated with a drive
    (When drive is cancelled or deleted)
    """
    result = calendar_events.delete_many({"driveId": drive_id})
    print(f"✓ Deleted {result.deleted_count} calendar events for drive {drive_id}")
    return result.deleted_count


def update_drive_deadline_events(drive_id: str, new_deadline: datetime, company: str):
    """
    Update all deadline events when drive deadline is changed
    """
    result = calendar_events.update_many(
        {"driveId": drive_id, "type": "Deadline"},
        {"$set": {
            "startTime": new_deadline,
            "endTime": new_deadline + timedelta(hours=1),
            "description": f"Updated deadline for {company} drive"
        }}
    )
    print(f"✓ Updated {result.modified_count} deadline events for drive {drive_id}")
    return result.modified_count
