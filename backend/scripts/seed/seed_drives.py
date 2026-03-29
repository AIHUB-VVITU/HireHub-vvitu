# seed_drives.py
from datetime import datetime, timedelta
from shared.core.database import drives


def seed_drives():
    """
    Seed the drives collection in an idempotent way.
    - If a drive (company + role) already exists, it will NOT be duplicated.
    - New drives you add to this list will be inserted on the next run.
    """

    seed_data = [
        # -------------------------------
        # DRIVE 1 – INFOSYS
        # -------------------------------
        {
            "driveCode": "DRIVE001",  # Unique drive code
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
            "responsibilities": [
                "Design and develop software applications",
                "Write clean, maintainable code",
                "Participate in code reviews",
                "Collaborate with cross-functional teams",
                "Debug and troubleshoot application issues"
            ],
            "requiredSkills": ["Java", "Python", "SQL", "Problem Solving", "Communication Skills"],
            "preferredSkills": ["Spring Boot", "React", "Git", "Agile Methodologies"],
            "announcedBy": "priya.coordinator@college.edu",  # Placement Coordinator who announced this drive
            "status": "Active",
            "viewCount": 0,
            "isExpired": False
        },

        # -------------------------------
        # DRIVE 2 – TCS
        # -------------------------------
        {
            "driveCode": "DRIVE002",  # Unique drive code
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
            "responsibilities": [
                "Develop and maintain software solutions",
                "Work on multiple client projects",
                "Follow Agile/Scrum methodologies",
                "Participate in client communication",
                "Document technical specifications"
            ],
            "requiredSkills": ["C", "C++", "Java", "Communication Skills", "Analytical Thinking"],
            "preferredSkills": ["HTML", "CSS", "JavaScript", "SQL", "Basic Cloud Knowledge"],
            "announcedBy": "tpo@college.edu",  # TPO who announced this drive
            "status": "Active",
            "viewCount": 0,
            "isExpired": False
        },

        # -------------------------------
        # DRIVE 3 – GOOGLE (STRICT ELIGIBILITY TEST SCENARIO)
        # -------------------------------
        {
            "driveCode": "DRIVE003",  # Unique drive code
            "company": "Google",
            "role": "Software Engineer L3",
            "purpose": "Premium placement drive for top performers. Strict eligibility criteria to test the ineligibility message system.",
            "ctc": 45.0,
            "ctcBreakdown": {
                "base": 38.0,
                "bonus": 7.0
            },
            "location": ["Bangalore", "Hyderabad", "Gurgaon"],
            "deadline": datetime.utcnow() + timedelta(days=30),
            "postedDate": datetime.utcnow(),
            "description": "Google is hiring exceptional Software Engineers with strong academic records and coding skills. This drive has strict eligibility criteria.",
            "selectionProcess": [
                "Online Coding Assessment (2 rounds)",
                "Technical Interview Round 1",
                "Technical Interview Round 2", 
                "Hiring Manager Round",
                "HR Interview"
            ],
            "requiredDocuments": [
                "Resume",
                "10th Marksheet",
                "12th Marksheet",
                "All Semester Marksheets",
                "No Backlogs Certificate"
            ],
            "eligibilityCriteria": {
                "branches": ["CSE", "IT"],  # Only CSE and IT
                "minCGPA": 8.5,  # High CGPA requirement
                "maxBacklogs": 0,  # No backlogs allowed
                "maxActiveBacklogs": 0,  # No active backlogs
                "year": ["Final Year"]  # Only final year
            },
            "responsibilities": [
                "Design scalable systems and architectures",
                "Write high-performance, production-ready code",
                "Mentor junior engineers and conduct code reviews",
                "Lead technical discussions and design reviews",
                "Participate in on-call rotations",
                "Contribute to open-source projects"
            ],
            "requiredSkills": ["Data Structures", "Algorithms", "System Design", "Python", "Java", "C++", "Problem Solving"],
            "preferredSkills": ["Distributed Systems", "Cloud (GCP/AWS)", "Kubernetes", "Go", "Machine Learning", "Microservices"],
            "announcedBy": "tpo@college.edu",  # TPO who announced this premium drive
            "status": "Active",
            "viewCount": 0,
            "isExpired": False
        },

        # -------------------------------
        # DRIVE 4 – AMAZON (MODERATE ELIGIBILITY)
        # -------------------------------
        {
            "driveCode": "DRIVE004",  # Unique drive code
            "company": "Amazon",
            "role": "SDE-1",
            "purpose": "Software Development Engineer position for fresh graduates with good academic background.",
            "ctc": 28.5,
            "ctcBreakdown": {
                "base": 24.0,
                "bonus": 4.5
            },
            "location": ["Bangalore", "Chennai", "Hyderabad"],
            "deadline": datetime.utcnow() + timedelta(days=20),
            "postedDate": datetime.utcnow(),
            "description": "Amazon is hiring SDE-1 for multiple teams across India.",
            "selectionProcess": [
                "Online Assessment",
                "Technical Interview 1",
                "Technical Interview 2",
                "Bar Raiser Round"
            ],
            "requiredDocuments": [
                "Resume",
                "Academic Transcripts",
                "Government ID"
            ],
            "eligibilityCriteria": {
                "branches": ["CSE", "IT", "ECE", "EEE"],
                "minCGPA": 7.5,
                "maxBacklogs": 0,
                "maxActiveBacklogs": 0,
                "year": ["Final Year", "Pre-Final Year"]
            },
            "responsibilities": [
                "Build and scale distributed systems",
                "Write efficient, testable, and maintainable code",
                "Participate in on-call rotations",
                "Design RESTful APIs and microservices",
                "Collaborate with product managers and designers"
            ],
            "requiredSkills": ["Java", "Python", "Data Structures", "Algorithms", "System Design", "OOP"],
            "preferredSkills": ["AWS", "Docker", "Microservices", "NoSQL", "React", "Kubernetes"],
            "announcedBy": "amit.coordinator@college.edu",  # Placement Coordinator who announced this drive
            "status": "Active",
            "viewCount": 0,
            "isExpired": False
        }
    ]

    # Idempotent upsert using driveCode as unique identifier
    inserted_count = 0
    updated_count = 0
    
    for drive in seed_data:
        # Use upsert with driveCode as unique identifier
        result = drives.update_one(
            {"driveCode": drive["driveCode"]},  # Find by driveCode
            {"$set": drive},  # Update/insert the entire drive
            upsert=True  # Insert if doesn't exist
        )
        
        if result.upserted_id:
            inserted_count += 1
        elif result.modified_count > 0:
            updated_count += 1
    
    if inserted_count > 0:
        print(f"✓ Seeded {inserted_count} new drives successfully!")
    if updated_count > 0:
        print(f"✓ Updated {updated_count} existing drives")
    if inserted_count == 0 and updated_count == 0:
        print("[INFO] Drives already seeded, no changes needed")
