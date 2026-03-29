from datetime import datetime, timedelta
from shared.core.database import calendar_events

def seed_calendar_events():
    if calendar_events.count_documents({}) == 0:
        calendar_events.insert_many([
            # rajak@gmail.com events
            {
                "email": "rajak@gmail.com",
                "title": "Infosys Interview Round 1",
                "type": "Interview",
                "startTime": datetime.utcnow() + timedelta(days=1),
                "endTime": datetime.utcnow() + timedelta(days=1, hours=1),
                "location": "Online",
                "company": "Infosys",
                "description": "Technical interview",
                "attendees": []
            },
            {
                "email": "rajak@gmail.com",
                "title": "TCS Registration Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=2),
                "endTime": datetime.utcnow() + timedelta(days=2, hours=1),
                "company": "TCS",
                "description": "Last date to apply",
                "attendees": []
            },
            
            # ramkrishna@gmail.com events
            {
                "email": "ramkrishna@gmail.com",
                "title": "TCS Registration Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=30),
                "endTime": datetime.utcnow() + timedelta(days=30, hours=1),
                "company": "TCS",
                "description": "Last date to apply",
                "attendees": []
            },
            {
                "email": "ramkrishna@gmail.com",
                "title": "Infosys Registration Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=30),
                "endTime": datetime.utcnow() + timedelta(days=30, hours=1),
                "company": "Infosys",
                "description": "Last date to apply",
                "attendees": []
            },
            
            # papai@gmail.com events
            {
                "email": "papai@gmail.com",
                "title": "Placement Cell Announcement",
                "type": "Announcement",
                "startTime": datetime.utcnow() + timedelta(hours=2),
                "endTime": datetime.utcnow() + timedelta(hours=3),
                "description": "Important update regarding placement season 2026",
                "attendees": []
            },
            {
                "email": "papai@gmail.com",
                "title": "TCS Registration Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(hours=5),
                "endTime": datetime.utcnow() + timedelta(hours=6),
                "company": "TCS",
                "description": "Last date to register for TCS Digital drive",
                "attendees": []
            },
            {
                "email": "papai@gmail.com",
                "title": "Google Drive - Technical Round",
                "type": "Drive",
                "startTime": datetime.utcnow() + timedelta(hours=8),
                "endTime": datetime.utcnow() + timedelta(hours=10),
                "location": "Online",
                "company": "Google",
                "description": "On-campus placement drive for SDE role",
                "attendees": [],
                "driveId": None
            },
            {
                "email": "papai@gmail.com",
                "title": "Microsoft Interview - Round 1",
                "type": "Interview",
                "startTime": datetime.utcnow() + timedelta(hours=12),
                "endTime": datetime.utcnow() + timedelta(hours=13),
                "location": "Teams Meeting",
                "company": "Microsoft",
                "description": "Technical coding interview",
                "attendees": [],
                "onlineMeeting": {
                    "provider": "teams",
                    "joinUrl": "https://teams.microsoft.com/meet/sample"
                }
            },
            {
                "email": "papai@gmail.com",
                "title": "Amazon Application Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=7),
                "endTime": datetime.utcnow() + timedelta(days=7, hours=1),
                "company": "Amazon",
                "description": "Last date to apply for Amazon SDE-1 position",
                "attendees": []
            },
            {
                "email": "papai@gmail.com",
                "title": "Wipro Technical Interview",
                "type": "Interview",
                "startTime": datetime.utcnow() + timedelta(days=10),
                "endTime": datetime.utcnow() + timedelta(days=10, hours=1.5),
                "location": "Zoom Meeting",
                "company": "Wipro",
                "description": "Technical interview for Wipro WILP program",
                "attendees": [],
                "onlineMeeting": {
                    "provider": "zoom",
                    "joinUrl": "https://zoom.us/j/sample"
                }
            },
            {
                "email": "papai@gmail.com",
                "title": "Infosys Resume Submission Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=14),
                "endTime": datetime.utcnow() + timedelta(days=14, hours=1),
                "company": "Infosys",
                "description": "Final date for resume submission",
                "attendees": []
            }
        ])
        print(f"✓ Seeded {calendar_events.count_documents({})} calendar events")
