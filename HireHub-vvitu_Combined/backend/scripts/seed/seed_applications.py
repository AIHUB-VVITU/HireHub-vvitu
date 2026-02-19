from datetime import datetime, timedelta
from shared.core.database import applications, drives, profiles
from bson import ObjectId

def seed_sample_applications():
    """Seed sample applications to demonstrate 'hasApplied' status in eligible students list"""
    
    # CRITICAL FIX: Delete all applications with None/null emails (corrupted data)
    corrupt_count = applications.delete_many({"email": None}).deleted_count
    if corrupt_count > 0:
        print(f"🔧 Cleaned up {corrupt_count} corrupt applications (null emails)")
    
    # Check if already seeded
    existing_count = applications.count_documents({})
    if existing_count > 0:
        print(f"✓ Applications already exist ({existing_count} applications), skipping seed...")
        return
    
    # Get drives
    infosys_drive = drives.find_one({"driveCode": "DRIVE001"})
    tcs_drive = drives.find_one({"driveCode": "DRIVE002"})
    
    if not infosys_drive or not tcs_drive:
        print("✗ Drives not found. Please seed drives first.")
        return
    
    infosys_id = str(infosys_drive["_id"])
    tcs_id = str(tcs_drive["_id"])
    
    # Get some student profiles
    students = list(profiles.find({}).limit(8))
    
    if len(students) < 3:
        print("✗ Not enough student profiles. Please seed profiles first.")
        return
    
    sample_applications = []
    
    # Applications for Infosys Drive
    # Student 1 - Priya Patel applies to Infosys
    if len(students) > 1:
        sample_applications.append({
            "driveId": infosys_id,
            "driveCode": "DRIVE001",
            "email": students[1].get("email"),
            "rollno": students[1].get("rollno"),
            "company": "Infosys",
            "position": "System Engineer",
            "package": "4.5 LPA",
            "status": "applied",
            "appliedDate": datetime.utcnow() - timedelta(days=3),
            "appliedAt": datetime.utcnow() - timedelta(days=3),
            "resumeUrl": students[1].get("resumeUrl"),
            "coverLetter": "I am excited to apply for the System Engineer position at Infosys.",
            "createdAt": datetime.utcnow() - timedelta(days=3),
            "updatedAt": datetime.utcnow() - timedelta(days=3)
        })
    
    # Student 2 - Amit Kumar applies to Infosys
    if len(students) > 2:
        sample_applications.append({
            "driveId": infosys_id,
            "driveCode": "DRIVE001",
            "email": students[2].get("email"),
            "rollno": students[2].get("rollno"),
            "company": "Infosys",
            "position": "System Engineer",
            "package": "4.5 LPA",
            "status": "shortlisted",
            "appliedDate": datetime.utcnow() - timedelta(days=4),
            "appliedAt": datetime.utcnow() - timedelta(days=4),
            "resumeUrl": students[2].get("resumeUrl"),
            "coverLetter": "Looking forward to contributing to Infosys team.",
            "createdAt": datetime.utcnow() - timedelta(days=4),
            "updatedAt": datetime.utcnow() - timedelta(days=1)
        })
    
    # Student 3 - Vikram Singh applies to Infosys
    if len(students) > 4:
        sample_applications.append({
            "driveId": infosys_id,
            "driveCode": "DRIVE001",
            "email": students[4].get("email"),
            "rollno": students[4].get("rollno"),
            "company": "Infosys",
            "position": "System Engineer",
            "package": "4.5 LPA",
            "status": "applied",
            "appliedDate": datetime.utcnow() - timedelta(days=2),
            "appliedAt": datetime.utcnow() - timedelta(days=2),
            "resumeUrl": students[4].get("resumeUrl"),
            "coverLetter": "Eager to join Infosys and work on cutting-edge technologies.",
            "createdAt": datetime.utcnow() - timedelta(days=2),
            "updatedAt": datetime.utcnow() - timedelta(days=2)
        })
    
    # Applications for TCS Drive
    # Student 0 - Rahul Sharma applies to TCS
    if len(students) > 0:
        sample_applications.append({
            "driveId": tcs_id,
            "driveCode": "DRIVE002",
            "email": students[0].get("email"),
            "rollno": students[0].get("rollno"),
            "company": "TCS",
            "position": "Graduate Trainee",
            "package": "3.6 LPA",
            "status": "applied",
            "appliedDate": datetime.utcnow() - timedelta(days=5),
            "appliedAt": datetime.utcnow() - timedelta(days=5),
            "resumeUrl": students[0].get("resumeUrl"),
            "coverLetter": "I am interested in the Graduate Trainee position at TCS.",
            "createdAt": datetime.utcnow() - timedelta(days=5),
            "updatedAt": datetime.utcnow() - timedelta(days=5)
        })
    
    # Student 5 - Ananya Iyer applies to TCS
    if len(students) > 5:
        sample_applications.append({
            "driveId": tcs_id,
            "driveCode": "DRIVE002",
            "email": students[5].get("email"),
            "rollno": students[5].get("rollno"),
            "company": "TCS",
            "position": "Graduate Trainee",
            "package": "3.6 LPA",
            "status": "applied",
            "appliedDate": datetime.utcnow() - timedelta(days=4),
            "appliedAt": datetime.utcnow() - timedelta(days=4),
            "resumeUrl": students[5].get("resumeUrl"),
            "coverLetter": "Excited to start my career with TCS.",
            "createdAt": datetime.utcnow() - timedelta(days=4),
            "updatedAt": datetime.utcnow() - timedelta(days=4)
        })
    
    # Student 7 - Neha Gupta applies to TCS
    if len(students) > 7:
        sample_applications.append({
            "driveId": tcs_id,
            "driveCode": "DRIVE002",
            "email": students[7].get("email"),
            "rollno": students[7].get("rollno"),
            "company": "TCS",
            "position": "Graduate Trainee",
            "package": "3.6 LPA",
            "status": "applied",
            "appliedDate": datetime.utcnow() - timedelta(days=3),
            "appliedAt": datetime.utcnow() - timedelta(days=3),
            "resumeUrl": students[7].get("resumeUrl"),
            "coverLetter": "Looking forward to being part of TCS family.",
            "createdAt": datetime.utcnow() - timedelta(days=3),
            "updatedAt": datetime.utcnow() - timedelta(days=3)
        })
    
    try:
        existing_count = applications.count_documents({})
        if existing_count > 0:
            print(f"✓ Applications already exist ({existing_count} applications), skipping seed...")
            return
        
        if sample_applications:
            result = applications.insert_many(sample_applications)
            print(f"✓ Seeded {len(result.inserted_ids)} sample applications successfully!")
            print(f"  • Infosys applications: {len([a for a in sample_applications if a.get('driveCode') == 'DRIVE001'])}")
            print(f"  • TCS applications: {len([a for a in sample_applications if a.get('driveCode') == 'DRIVE002'])}")
        else:
            print("✗ No applications to seed")
    except Exception as e:
        print(f"✗ Error seeding applications: {str(e)}")
