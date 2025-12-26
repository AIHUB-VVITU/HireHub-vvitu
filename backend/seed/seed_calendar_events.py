from datetime import datetime, timedelta
from core.database import calendar_events

def seed_calendar_events():
    if calendar_events.count_documents({}) == 0:
        calendar_events.insert_many([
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
                "description": "Last date to apply"
            },
            {
                "email": "ramkrishna@gmail.com",
                "title": "TCS Registration Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=30),
                "endTime": datetime.utcnow() + timedelta(days=2, hours=1),
                "description": "Last date to apply"
            },
            {
                "email": "ramkrishna@gmail.com",
                "title": "Infosys Registration Deadline",
                "type": "Deadline",
                "startTime": datetime.utcnow() + timedelta(days=30),
                "endTime": datetime.utcnow() + timedelta(days=2, hours=1),
                "description": "Last date to apply"
            }
        ])
