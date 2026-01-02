from datetime import datetime, timedelta
from core.database import announcements


def seed_announcements():
    if announcements.count_documents({}) == 0:
        announcements.insert_many([
            {
                "title": "Infosys Drive – Aptitude Test Scheduled",
                "content": "Infosys aptitude test will be conducted online. Please prepare accordingly.",
                "priority": "High",
                "updateStatus": "Initial",
                "version": 1,
                "isOutdated": False,
                "createdAt": datetime.utcnow() - timedelta(days=1),
                "audience": "students",
                "isRead": False,
                "relatedDrive": "DRIVE001",
                "attachments": [
                    {
                        "name": "Aptitude_Syllabus.pdf",
                        "url": "https://example.com/aptitude.pdf"
                    }
                ]
            },
            {
                "title": "TCS Drive Registration Closing Soon",
                "content": "Last date to apply for TCS Graduate Trainee is approaching.",
                "priority": "Medium",
                "updateStatus": "Final",
                "version": 1,
                "isOutdated": False,
                "createdAt": datetime.utcnow() - timedelta(days=2),
                "audience": "students",
                "isRead": False,
                "attachments": []
            }
        ])
