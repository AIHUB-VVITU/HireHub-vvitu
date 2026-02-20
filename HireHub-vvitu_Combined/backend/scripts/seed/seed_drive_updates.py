from datetime import datetime, timedelta
from shared.core.database import drive_updates, drives, placement_contacts
from bson import ObjectId

def seed_drive_updates():
    """Seed sample placement team updates for drives"""
    
    # Check if already seeded
    existing_count = drive_updates.count_documents({})
    if existing_count > 0:
        print(f"✓ Drive updates already exist ({existing_count} updates), skipping seed...")
        return
    
    # Get existing drives
    infosys_drive = drives.find_one({"driveCode": "DRIVE001"})
    tcs_drive = drives.find_one({"driveCode": "DRIVE002"})
    
    if not infosys_drive and not tcs_drive:
        print("✗ No drives found. Please seed drives first.")
        return
    
    # Get placement contact for posting updates
    placement_officer = placement_contacts.find_one({"role": "Placement Officer"})
    if not placement_officer:
        # Create a default placement officer if not exists
        placement_officer = {
            "name": "Dr. Rajesh Kumar",
            "email": "rajesh.kumar@college.edu",
            "role": "Placement Officer",
            "department": "Training & Placement Cell",
            "phone": "+91-9876500001",
            "isAvailable": True
        }
        placement_contacts.insert_one(placement_officer)
    
    sample_updates = []
    
    # Updates for Infosys Drive (DRIVE001)
    if infosys_drive:
        infosys_id = str(infosys_drive["_id"])
        sample_updates.extend([
            {
                "driveId": infosys_id,
                "driveCode": "DRIVE001",
                "content": """🎯 Important Update - Registration Deadline Extended!

Due to overwhelming response, we've extended the registration deadline by 2 days. Students can now apply until January 5, 2025.

Make sure to submit your applications along with:
- Updated Resume
- 10th & 12th Mark Sheets
- Degree Consolidated Mark Sheet

Don't miss this opportunity!""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(hours=2),
                "updatedAt": datetime.utcnow() - timedelta(hours=2)
            },
            {
                "driveId": infosys_id,
                "driveCode": "DRIVE001",
                "content": """📝 Aptitude Test Schedule Announced

The online aptitude test for Infosys will be conducted on:

📅 Date: January 8, 2025
⏰ Time: 10:00 AM - 12:00 PM
💻 Platform: Infosys Assessment Portal

Test link will be shared via email 24 hours before the test. Please check your registered email regularly.

Topics covered:
• Quantitative Aptitude
• Logical Reasoning
• Verbal Ability
• Technical MCQs (Data Structures, DBMS, OS)

All the best! 🎯""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(days=1, hours=5),
                "updatedAt": datetime.utcnow() - timedelta(days=1, hours=5)
            },
            {
                "driveId": infosys_id,
                "driveCode": "DRIVE001",
                "content": """✅ Shortlisting Results - First Round

Congratulations to all shortlisted candidates!

Total Applications: 145
Shortlisted for Technical Interview: 68

Shortlisted students have been notified via email. Technical interviews will be scheduled next week.

Interview Format:
• Round 1: Technical Interview (DSA, Problem Solving)
• Round 2: HR Interview

Detailed schedule will be shared soon. Stay tuned!""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(days=2, hours=8),
                "updatedAt": datetime.utcnow() - timedelta(days=2, hours=8)
            },
            {
                "driveId": infosys_id,
                "driveCode": "DRIVE001",
                "content": """🏢 Technical Interview Schedule - UPDATED

Technical interviews will be conducted:

📅 Dates: January 12-13, 2025
📍 Venue: Computer Lab - Block A, 2nd Floor
⏰ Time Slots: 9:00 AM onwards

Interview timings have been sent to individual candidates via email.

Important Instructions:
✓ Report 15 minutes before your slot
✓ Carry ID card, resume (3 copies)
✓ Formal attire mandatory
✓ Be prepared with your projects and internships

For any queries, contact the placement cell during office hours.

Good luck to all candidates! 💪""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(days=3, hours=3),
                "updatedAt": datetime.utcnow() - timedelta(days=3, hours=3)
            },
            {
                "driveId": infosys_id,
                "driveCode": "DRIVE001",
                "content": """🎊 Drive Kickoff Announcement

We're excited to announce the Infosys campus recruitment drive for batch 2025!

Infosys is one of the leading IT service companies globally, and this is an excellent opportunity for our students.

Eligible Branches: CSE, IT, ECE
Minimum CGPA: 7.0
No Active Backlogs

Role: System Engineer
Package: ₹4.5 LPA

Registration is now open. Apply before the deadline and prepare well!

#PlacementSeason2025 #Infosys""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(days=5),
                "updatedAt": datetime.utcnow() - timedelta(days=5)
            }
        ])
    
    # Updates for TCS Drive (DRIVE002)
    if tcs_drive:
        tcs_id = str(tcs_drive["_id"])
        sample_updates.extend([
            {
                "driveId": tcs_id,
                "driveCode": "DRIVE002",
                "content": """🚀 TCS National Qualifier Test (NQT) Details

Dear Students,

TCS NQT will be conducted online:

📅 Date: January 15, 2025
⏰ Time: 2:00 PM - 5:00 PM
💻 Mode: Online (TCS iON Platform)

Test Sections:
1. Numerical Ability
2. Reasoning Ability
3. Verbal Ability
4. Programming Logic

NQT scores will be used for role allocation. Higher scores may lead to Digital roles (₹7 LPA).

Test link will be emailed 48 hours in advance. Ensure stable internet connection.

Happy Preparing! 📚""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(hours=6),
                "updatedAt": datetime.utcnow() - timedelta(hours=6)
            },
            {
                "driveId": tcs_id,
                "driveCode": "DRIVE002",
                "content": """📢 Important: Mock Test Available

TCS has provided access to a mock test on their platform to help you prepare.

Access the mock test here: https://tcs-ion.com/mock-test

The mock test includes:
• Sample questions from all sections
• Time-bound practice
• Instant score and analysis

We highly recommend all registered students to attempt the mock test at least twice before the actual NQT.

Practice makes perfect! 🎯""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(days=1, hours=10),
                "updatedAt": datetime.utcnow() - timedelta(days=1, hours=10)
            },
            {
                "driveId": tcs_id,
                "driveCode": "DRIVE002",
                "content": """🎓 TCS Drive Now Open!

Tata Consultancy Services (TCS) recruitment drive is now live!

Position: Graduate Trainee
Package: ₹3.6 LPA (Ninja) / ₹7 LPA (Digital)

Eligibility:
✓ All branches eligible
✓ Minimum 60% throughout (10th, 12th, Degree)
✓ No standing backlogs
✓ 2025 passout

Application Deadline: January 10, 2025

This is a golden opportunity. Register now and start preparing!

For queries, visit the placement cell (Room 201, Admin Block).""",
                "postedBy": {
                    "email": placement_officer.get("email"),
                    "name": placement_officer.get("name"),
                    "role": placement_officer.get("role")
                },
                "createdAt": datetime.utcnow() - timedelta(days=4),
                "updatedAt": datetime.utcnow() - timedelta(days=4)
            }
        ])
    
    # Insert updates only if they don't already exist
    try:
        existing_count = drive_updates.count_documents({})
        if existing_count > 0:
            print(f"✓ Drive updates already exist ({existing_count} updates), skipping seed...")
            return
        
        if sample_updates:
            result = drive_updates.insert_many(sample_updates)
            print(f"✓ Seeded {len(result.inserted_ids)} drive updates successfully!")
            print(f"  • Infosys updates: {len([u for u in sample_updates if u.get('driveCode') == 'DRIVE001'])}")
            print(f"  • TCS updates: {len([u for u in sample_updates if u.get('driveCode') == 'DRIVE002'])}")
        else:
            print("✗ No updates to seed")
    except Exception as e:
        print(f"✗ Error seeding drive updates: {str(e)}")
