# utils/ics_generator.py
"""
Generate .ics (iCalendar) files for calendar events
Compatible with Google Calendar, Outlook, Apple Calendar
"""
from datetime import datetime
from typing import Dict


def generate_ics_content(event: Dict) -> str:
    """
    Generate iCalendar (.ics) format content for an event
    
    Args:
        event: Dictionary containing event data
        
    Returns:
        String containing .ics file content
    """
    
    # Format datetime to iCalendar format (YYYYMMDDTHHMMSSZ)
    def format_datetime(dt):
        if isinstance(dt, str):
            dt = datetime.fromisoformat(dt.replace('Z', '+00:00'))
        return dt.strftime('%Y%m%dT%H%M%SZ')
    
    # Get event details
    title = event.get('title', 'Event')
    description = event.get('description', '')
    location = event.get('location', '')
    start_time = format_datetime(event.get('startTime'))
    end_time = format_datetime(event.get('endTime'))
    company = event.get('company', '')
    event_type = event.get('type', 'Other')
    
    # Add company to description if exists
    if company:
        description = f"Company: {company}\\n{description}"
    
    # Add online meeting link if exists
    if event.get('onlineMeeting'):
        meeting_url = event['onlineMeeting'].get('joinUrl', '')
        if meeting_url:
            description = f"{description}\\n\\nJoin Meeting: {meeting_url}"
            if not location:
                location = "Online Meeting"
    
    # Create unique UID
    event_id = event.get('id', str(event.get('_id', '')))
    uid = f"{event_id}@hirehub.placement"
    
    # Generate .ics content
    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//HireHub Placement System//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:{uid}
DTSTAMP:{format_datetime(datetime.utcnow())}
DTSTART:{start_time}
DTEND:{end_time}
SUMMARY:{title}
DESCRIPTION:{description}
LOCATION:{location}
STATUS:CONFIRMED
SEQUENCE:0
CATEGORIES:{event_type}
END:VEVENT
END:VCALENDAR"""
    
    return ics_content


def generate_ics_filename(event: Dict) -> str:
    """
    Generate a clean filename for the .ics file
    
    Args:
        event: Dictionary containing event data
        
    Returns:
        String filename (e.g., "google-interview-2026-01-10.ics")
    """
    company = event.get('company', 'event')
    title = event.get('title', 'event')
    start_time = event.get('startTime')
    
    if isinstance(start_time, str):
        start_time = datetime.fromisoformat(start_time.replace('Z', '+00:00'))
    
    date_str = start_time.strftime('%Y-%m-%d')
    
    # Clean company name for filename
    clean_company = company.lower().replace(' ', '-').replace('/', '-')
    
    # Get event type
    event_type = event.get('type', '').lower()
    
    filename = f"{clean_company}-{event_type}-{date_str}.ics"
    
    return filename
