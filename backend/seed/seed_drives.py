# seed_drives.py
from datetime import datetime, timedelta
from core.database import drives


def seed_drives():
    if drives.count_documents({}) == 0:
        drives.insert_many([
            # -------------------------------
            # DRIVE 1 – INFOSYS
            # -------------------------------
            {
                "company": "Infosys",
                "role": "Software Engineer",
                "purpose": "Campus recruitment for fresher software engineers for 2025 batch. Focus on strong coding and problem-solving skills.",
                "ctc": 3.6,
                "ctcBreakdown": {
                    "base": 3.2,
                    "bonus": 0.4
                },
                "location": ["Hyderabad"],
                "deadline": datetime.utcnow() + timedelta(days=25),
                "postedDate": datetime.utcnow(),
                "description": "Infosys hiring Software Engineers for 2025 batch.",
                "selectionProcess": [
                    "Online Aptitude Test",
                    "Technical Interview",
                    "HR Interview"
                ],
                "requiredDocuments": [
                    "Resume",
                    "10th Marksheet",
                    "12th Marksheet"
                ],
                "eligibilityCriteria": {
                    "branches": ["CSE", "IT"],
                    "minCGPA": 6.0,
                    "maxBacklogs": 0,
                    "year": ["Final Year"]
                },
                "viewCount": 0,
                "isExpired": False
            },

            # -------------------------------
            # DRIVE 2 – TCS
            # -------------------------------
            {
                "company": "TCS",
                "role": "Graduate Trainee",
                "purpose": "Mass recruitment drive for entry-level positions across all engineering branches.",
                "ctc": 7.0,
                "ctcBreakdown": {
                    "base": 6.5,
                    "bonus": 0.5
                },
                "location": ["Bangalore", "Hyderabad"],
                "deadline": datetime.utcnow() + timedelta(days=25),
                "postedDate": datetime.utcnow(),
                "description": "TCS hiring Graduate Trainees across India.",
                "selectionProcess": [
                    "Online Test",
                    "Managerial Interview",
                    "HR Discussion"
                ],
                "requiredDocuments": [
                    "Resume",
                    "Graduation Marksheet",
                    "Aadhar Card"
                ],
                "eligibilityCriteria": {
                    "branches": ["CSE", "IT", "ECE"],
                    "minCGPA": 7.0,
                    "maxBacklogs": 1,
                    "year": ["Final Year"]
                },
                "viewCount": 0,
                "isExpired": False
            }
        ])
