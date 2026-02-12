"""
Seed data script for CDC Member Dashboard
Creates test data: CDC members, job notifications, students, and applications
"""
import asyncio
import sys
from pathlib import Path
from datetime import datetime, timedelta
import random

# Add parent directory to path to import app modules
sys.path.append(str(Path(__file__).parent.parent))

from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.middleware.auth_middleware import get_password_hash
from bson import ObjectId


async def seed_database():
    """Seed the database with test data"""
    print("🌱 Starting database seeding...")
    
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DATABASE_NAME]
    
    try:
        # Clear existing data
        print("🗑️  Clearing existing data...")
        await db.cdc_members.delete_many({})
        await db.job_notifications.delete_many({})
        await db.applications.delete_many({})
        await db.students.delete_many({})
        print("✅ Existing data cleared")
        
        # Create CDC Members
        print("\n👥 Creating CDC members...")
        cdc_members = [
            {
                "name": "Dr. Rajesh Kumar",
                "email": "rajesh@vvit.edu",
                "hashed_password": get_password_hash("admin123"),
                "department": "Computer Science",
                "designation": "Professor & CDC Head",
                "phone": "+91 9876543210",
                "createdAt": datetime.now(),
                "updatedAt": datetime.now()
            },
            {
                "name": "Dr. Priya Sharma",
                "email": "priya@vvit.edu",
                "hashed_password": get_password_hash("admin123"),
                "department": "Information Technology",
                "designation": "Associate Professor",
                "phone": "+91 9876543211",
                "createdAt": datetime.now(),
                "updatedAt": datetime.now()
            },
            {
                "name": "Prof. Anil Reddy",
                "email": "anil@vvit.edu",
                "hashed_password": get_password_hash("admin123"),
                "department": "Electronics",
                "designation": "Assistant Professor",
                "phone": "+91 9876543212",
                "createdAt": datetime.now(),
                "updatedAt": datetime.now()
            }
        ]
        
        result = await db.cdc_members.insert_many(cdc_members)
        cdc_member_ids = result.inserted_ids
        print(f"✅ Created {len(cdc_member_ids)} CDC members")
        print(f"   Login credentials: rajesh@vvit.edu / admin123")
        
        # Create Students
        print("\n👨‍🎓 Creating students...")
        branches = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL"]
        students = []
        
        for i in range(1, 51):  # 50 students
            students.append({
                "rollNo": f"20B81A0{i:03d}",
                "name": f"Student {i}",
                "email": f"student{i}@vvit.net",
                "phone": f"+91 9876{random.randint(100000, 999999)}",
                "branch": random.choice(branches),
                "cgpa": round(random.uniform(6.5, 9.5), 2),
                "graduationYear": 2024,
                "hasActiveBacklogs": random.choice([True, False]),
                "createdAt": datetime.now()
            })
        
        result = await db.students.insert_many(students)
        student_ids = result.inserted_ids
        print(f"✅ Created {len(student_ids)} students")
        
        # Create Job Notifications
        print("\n💼 Creating job notifications...")
        
        companies = [
            {"name": "TechCorp Solutions", "location": "Hyderabad", "salary": "₹6-8 LPA"},
            {"name": "InfoSys Ltd", "location": "Bangalore", "salary": "₹5-7 LPA"},
            {"name": "Wipro Technologies", "location": "Chennai", "salary": "₹4-6 LPA"},
            {"name": "Cognizant", "location": "Mumbai", "salary": "₹5-7 LPA"},
            {"name": "Accenture", "location": "Pune", "salary": "₹6-9 LPA"},
            {"name": "Amazon Web Services", "location": "Hyderabad", "salary": "₹12-15 LPA"},
            {"name": "Microsoft India", "location": "Bangalore", "salary": "₹15-20 LPA"},
            {"name": "Google India", "location": "Bangalore", "salary": "₹18-25 LPA"},
            {"name": "Flipkart", "location": "Bangalore", "salary": "₹10-14 LPA"},
            {"name": "TCS Digital", "location": "Delhi", "salary": "₹7-9 LPA"},
            {"name": "Deloitte India", "location": "Hyderabad", "salary": "₹8-11 LPA"},
            {"name": "PhonePe", "location": "Bangalore", "salary": "₹12-16 LPA"},
            {"name": "Paytm", "location": "Noida", "salary": "₹8-12 LPA"},
            {"name": "Zomato", "location": "Gurugram", "salary": "₹9-13 LPA"},
            {"name": "Swiggy", "location": "Bangalore", "salary": "₹10-14 LPA"}
        ]
        
        job_roles = [
            "Software Engineer",
            "Full Stack Developer",
            "Backend Developer",
            "Frontend Developer",
            "Data Analyst",
            "DevOps Engineer",
            "QA Engineer",
            "Product Manager"
        ]
        
        job_types = ["Full-time", "Internship", "Contract"]
        statuses = ["Active", "Active", "Active", "Active", "Closed", "Draft"]  # More active
        
        notifications = []
        for i, company in enumerate(companies):
            days_offset = random.randint(-30, 60)  # Some in past, most in future
            deadline = datetime.now() + timedelta(days=days_offset)
            posted_date = datetime.now() - timedelta(days=random.randint(1, 10))
            
            notification = {
                "company": company["name"],
                "jobRole": random.choice(job_roles),
                "jobDescription": f"We are looking for talented individuals to join our team at {company['name']}. The role involves working on cutting-edge technologies and contributing to innovative projects that impact millions of users.",
                "jobType": random.choice(job_types),
                "requiredSkills": random.sample([
                    "React", "Node.js", "Python", "Java", "MongoDB", "PostgreSQL",
                    "AWS", "Docker", "Kubernetes", "Git", "REST APIs", "GraphQL",
                    "TypeScript", "JavaScript", "FastAPI", "Django", "Spring Boot"
                ], k=random.randint(3, 6)),
                "benefits": random.sample([
                    "Health Insurance", "Work from Home", "Flexible Hours",
                    "Performance Bonus", "Learning Budget", "Free Meals",
                    "Gym Membership", "Stock Options"
                ], k=random.randint(2, 4)),
                "eligibilityCriteria": "B.Tech/B.E. in CSE/IT/ECE/EEE with minimum 7.0 CGPA and no active backlogs",
                "requiredDocuments": "Resume, Photo ID, Academic Transcripts, No Objection Certificate from University",
                "selectionProcess": "1. Online Assessment → 2. Technical Interview Round 1 → 3. Technical Interview Round 2 → 4. HR Interview → 5. Final Offer",
                "salaryRange": company["salary"],
                "applicationDeadline": deadline,
                "location": company["location"],
                "contactDetails": f"hr@{company['name'].lower().replace(' ', '')}.com\n+91 9876543{random.randint(100, 999)}",
                "contactName": f"HR Team - {company['name']}",
                "contactDesignation": "Recruitment Manager",
                "contactEmail": f"hr@{company['name'].lower().replace(' ', '')}.com",
                "contactPhone": f"+91 9876543{random.randint(100, 999)}",
                "contactOfficeHours": "9:00 AM - 6:00 PM (Mon-Fri)",
                "cdcMember": cdc_members[i % len(cdc_members)]["name"],
                "cdcMemberId": str(cdc_member_ids[i % len(cdc_member_ids)]),
                "status": random.choice(statuses),
                "applicants": 0,  # Will be updated after creating applications
                "postedDate": posted_date,
                "createdAt": posted_date,
                "updatedAt": datetime.now(),
                "updates": []
            }
            
            # Add some updates/announcements for older notifications
            if random.random() > 0.6:  # 40% chance
                notification["updates"] = [
                    {
                        "_id": str(ObjectId()),
                        "title": "Important Update",
                        "description": "The technical interview round has been rescheduled to next week.",
                        "postedBy": notification["cdcMember"],
                        "type": "announcement",
                        "timestamp": posted_date + timedelta(days=random.randint(1, 5))
                    }
                ]
            
            notifications.append(notification)
        
        result = await db.job_notifications.insert_many(notifications)
        notification_ids = result.inserted_ids
        print(f"✅ Created {len(notification_ids)} job notifications")
        
        # Create Applications
        print("\n📝 Creating student applications...")
        applications = []
        application_statuses = ["pending", "shortlisted", "selected", "rejected"]
        
        # Each notification gets random applications
        for i, notification_id in enumerate(notification_ids):
            notification = notifications[i]
            
            # Only active notifications get applications
            if notification["status"] == "Active":
                num_applicants = random.randint(5, 20)
                selected_students = random.sample(range(len(students)), num_applicants)
                
                for student_idx in selected_students:
                    student = students[student_idx]
                    applied_date = notification["postedDate"] + timedelta(days=random.randint(0, 5))
                    
                    applications.append({
                        "notificationId": str(notification_id),
                        "studentId": str(student_ids[student_idx]),
                        "studentName": student["name"],
                        "rollNo": student["rollNo"],
                        "email": student["email"],
                        "phone": student["phone"],
                        "cgpa": student["cgpa"],
                        "branch": student["branch"],
                        "status": random.choice(application_statuses),
                        "currentRound": random.choice([
                            "Online Assessment",
                            "Technical Interview 1",
                            "Technical Interview 2",
                            "HR Interview"
                        ]),
                        "appliedDate": applied_date,
                        "createdAt": applied_date,
                        "updatedAt": datetime.now()
                    })
                
                # Update applicants count in notification
                await db.job_notifications.update_one(
                    {"_id": notification_id},
                    {"$set": {"applicants": num_applicants}}
                )
        
        if applications:
            await db.applications.insert_many(applications)
            print(f"✅ Created {len(applications)} applications")
        
        # Print summary
        print("\n" + "="*60)
        print("🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!")
        print("="*60)
        print(f"\n📊 Summary:")
        print(f"   • CDC Members: {len(cdc_member_ids)}")
        print(f"   • Students: {len(student_ids)}")
        print(f"   • Job Notifications: {len(notification_ids)}")
        print(f"   • Applications: {len(applications)}")
        
        print(f"\n🔐 Test Login Credentials:")
        for member in cdc_members:
            print(f"   • {member['email']} / admin123")
        
        print(f"\n🚀 Start the server with: python main.py")
        print(f"📖 API Docs: http://localhost:{settings.API_PORT}/docs")
        print(f"🌐 Frontend: {settings.FRONTEND_URL}")
        print("\n" + "="*60)
        
    except Exception as e:
        print(f"\n❌ Error during seeding: {e}")
        raise
    finally:
        client.close()


if __name__ == "__main__":
    asyncio.run(seed_database())
