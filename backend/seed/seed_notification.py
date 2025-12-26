from datetime import datetime, timedelta
from core.database import notifications


def seed_notifications():
    notifications.delete_many({})   # 🔥 IMPORTANT
    notifications.insert_many([
        {
            "email": "rajak@gmail.com",
            "title": "Profile Updated",
            "message": "Your profile was updated successfully.",
            "type": "success",
            "isRead": False,
            "createdAt": datetime.utcnow()
        },
        {
            "email": "rajak@gmail.com",  # 👈 SAME USER
            "title": "New Placement Drive",
            "message": "Infosys drive is now open.",
            "type": "info",
            "isRead": False,
            "createdAt": datetime.utcnow(),
            "relatedId": "DRIVE001"
        },
        {
            "email": "ramkrishna@gmail.com",  # 👈 SAME USER
            "title": "New Placement Drive",
            "message": "Infosys drive is now open.",
            "type": "info",
            "isRead": False,
            "createdAt": datetime.utcnow(),
            "relatedId": "DRIVE001"
        }
    ])

