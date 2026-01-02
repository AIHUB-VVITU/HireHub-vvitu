from core.database import drives
from datetime import datetime, timedelta

# Create an expired drive for testing
expired_drive = {
    "company": "Microsoft",
    "role": "Software Developer",
    "description": "This drive has expired for testing purposes",
    "ctc": 18.0,
    "location": ["Bangalore"],
    "deadline": (datetime.utcnow() - timedelta(days=10)).isoformat(),  # 10 days ago
    "postedDate": (datetime.utcnow() - timedelta(days=30)).isoformat(),  # 30 days ago
    "isExpired": True,
    "code": "MSFT-EXPIRED",
    "announcedBy": "admin@vvit.edu",
    "eligibilityCriteria": {
        "branches": ["CSE", "IT"],
        "minCGPA": 7.0,
        "maxBacklogs": 0,
        "year": ["Final Year"]
    },
    "requiredDocuments": ["Resume", "Grade Sheet"],
    "selectionProcess": ["Online Test", "Technical Interview", "HR Interview"],
    "stipend": 50000,
    "bondDetails": "None",
    "viewCount": 15
}

# Insert the expired drive
result = drives.insert_one(expired_drive)
print(f"Created expired drive: Microsoft - ID: {result.inserted_id}")

# Verify
expired_count = drives.count_documents({"isExpired": True})
active_count = drives.count_documents({"isExpired": False})
print(f"\nNow you have:")
print(f"  Expired drives: {expired_count}")
print(f"  Active drives: {active_count}")
