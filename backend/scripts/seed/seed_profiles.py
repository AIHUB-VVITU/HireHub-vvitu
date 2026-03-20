from datetime import datetime, timedelta
from shared.core.database import profiles, users
import bcrypt

def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

def seed_student_profiles():
    """Seed realistic student profile data for demo purposes"""
    
    existing_count = profiles.count_documents({})
    if existing_count > 0:
        print(f"✓ Student profiles already exist ({existing_count} profiles), skipping seed...")
        return
    
    # Sample student profiles with realistic data
    student_profiles = [
        {
            "email": "rahul.sharma@college.edu",
            "firstName": "Rahul",
            "lastName": "Sharma",
            "rollno": "21CS001",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 8.5,
            "tenthMarks": 92.0,
            "twelfthMarks": 88.5,
            "activeBacklogs": 0,
            "phone": "+91-9876543210",
            "dateOfBirth": "2003-05-15",
            "gender": "Male",
            "resumeUrl": "/uploads/documents/rahul_resume.pdf",
            "skills": ["Python", "Java", "React", "Node.js", "MongoDB"],
            "linkedinUrl": "https://linkedin.com/in/rahulsharma",
            "githubUrl": "https://github.com/rahulsharma",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=180),
            "updatedAt": datetime.utcnow() - timedelta(days=5)
        },
        {
            "email": "priya.patel@college.edu",
            "firstName": "Priya",
            "lastName": "Patel",
            "rollno": "21CS002",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 9.2,
            "tenthMarks": 95.0,
            "twelfthMarks": 93.5,
            "activeBacklogs": 0,
            "phone": "+91-9876543211",
            "dateOfBirth": "2003-08-22",
            "gender": "Female",
            "resumeUrl": "/uploads/documents/priya_resume.pdf",
            "skills": ["Python", "Machine Learning", "Data Science", "TensorFlow"],
            "linkedinUrl": "https://linkedin.com/in/priyapatel",
            "githubUrl": "https://github.com/priyapatel",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=175),
            "updatedAt": datetime.utcnow() - timedelta(days=3)
        },
        {
            "email": "amit.kumar@college.edu",
            "firstName": "Amit",
            "lastName": "Kumar",
            "rollno": "21CS003",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 7.8,
            "tenthMarks": 85.0,
            "twelfthMarks": 82.0,
            "activeBacklogs": 0,
            "phone": "+91-9876543212",
            "dateOfBirth": "2003-11-10",
            "gender": "Male",
            "resumeUrl": "/uploads/documents/amit_resume.pdf",
            "skills": ["Java", "Spring Boot", "MySQL", "Angular"],
            "linkedinUrl": "https://linkedin.com/in/amitkumar",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=170),
            "updatedAt": datetime.utcnow() - timedelta(days=7)
        },
        {
            "email": "sneha.reddy@college.edu",
            "firstName": "Sneha",
            "lastName": "Reddy",
            "rollno": "21EC001",
            "branch": "ECE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 8.9,
            "tenthMarks": 91.0,
            "twelfthMarks": 89.0,
            "activeBacklogs": 0,
            "phone": "+91-9876543213",
            "dateOfBirth": "2003-03-18",
            "gender": "Female",
            "resumeUrl": "/uploads/documents/sneha_resume.pdf",
            "skills": ["Embedded Systems", "C", "C++", "IoT", "MATLAB"],
            "linkedinUrl": "https://linkedin.com/in/snehareddy",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=165),
            "updatedAt": datetime.utcnow() - timedelta(days=4)
        },
        {
            "email": "vikram.singh@college.edu",
            "firstName": "Vikram",
            "lastName": "Singh",
            "rollno": "21CS004",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 8.2,
            "tenthMarks": 88.0,
            "twelfthMarks": 86.5,
            "activeBacklogs": 0,
            "phone": "+91-9876543214",
            "dateOfBirth": "2003-07-25",
            "gender": "Male",
            "resumeUrl": "/uploads/documents/vikram_resume.pdf",
            "skills": ["JavaScript", "React", "Vue.js", "Express.js", "PostgreSQL"],
            "linkedinUrl": "https://linkedin.com/in/vikramsingh",
            "githubUrl": "https://github.com/vikramsingh",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=160),
            "updatedAt": datetime.utcnow() - timedelta(days=2)
        },
        {
            "email": "ananya.iyer@college.edu",
            "firstName": "Ananya",
            "lastName": "Iyer",
            "rollno": "21IT001",
            "branch": "IT",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 9.0,
            "tenthMarks": 94.0,
            "twelfthMarks": 91.0,
            "activeBacklogs": 0,
            "phone": "+91-9876543215",
            "dateOfBirth": "2003-01-30",
            "gender": "Female",
            "resumeUrl": "/uploads/documents/ananya_resume.pdf",
            "skills": ["Python", "Django", "REST APIs", "Docker", "AWS"],
            "linkedinUrl": "https://linkedin.com/in/ananyaiyer",
            "githubUrl": "https://github.com/ananyaiyer",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=155),
            "updatedAt": datetime.utcnow() - timedelta(days=1)
        },
        {
            "email": "rohit.verma@college.edu",
            "firstName": "Rohit",
            "lastName": "Verma",
            "rollno": "21CS005",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 7.5,
            "tenthMarks": 83.0,
            "twelfthMarks": 80.5,
            "activeBacklogs": 1,
            "phone": "+91-9876543216",
            "dateOfBirth": "2003-09-12",
            "gender": "Male",
            "resumeUrl": "/uploads/documents/rohit_resume.pdf",
            "skills": ["C++", "Data Structures", "Algorithms", "Git"],
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=150),
            "updatedAt": datetime.utcnow() - timedelta(days=8)
        },
        {
            "email": "neha.gupta@college.edu",
            "firstName": "Neha",
            "lastName": "Gupta",
            "rollno": "21CS006",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 8.7,
            "tenthMarks": 90.0,
            "twelfthMarks": 87.5,
            "activeBacklogs": 0,
            "phone": "+91-9876543217",
            "dateOfBirth": "2003-12-05",
            "gender": "Female",
            "resumeUrl": "/uploads/documents/neha_resume.pdf",
            "skills": ["Java", "Kotlin", "Android Development", "Firebase"],
            "linkedinUrl": "https://linkedin.com/in/nehagupta",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=145),
            "updatedAt": datetime.utcnow() - timedelta(days=6)
        },
        {
            "email": "karthik.rao@college.edu",
            "firstName": "Karthik",
            "lastName": "Rao",
            "rollno": "21ME001",
            "branch": "EEE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 8.0,
            "tenthMarks": 87.0,
            "twelfthMarks": 84.0,
            "activeBacklogs": 0,
            "phone": "+91-9876543218",
            "dateOfBirth": "2003-06-20",
            "gender": "Male",
            "resumeUrl": "/uploads/documents/karthik_resume.pdf",
            "skills": ["AutoCAD", "SolidWorks", "ANSYS", "CAD/CAM"],
            "linkedinUrl": "https://linkedin.com/in/karthikrao",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=140),
            "updatedAt": datetime.utcnow() - timedelta(days=9)
        },
        {
            "email": "divya.nair@college.edu",
            "firstName": "Divya",
            "lastName": "Nair",
            "rollno": "21CS007",
            "branch": "CSE",
            "year": "Final Year",
            "currentYear": "4th Year",
            "cgpa": 9.5,
            "tenthMarks": 96.0,
            "twelfthMarks": 95.0,
            "activeBacklogs": 0,
            "phone": "+91-9876543219",
            "dateOfBirth": "2003-04-08",
            "gender": "Female",
            "resumeUrl": "/uploads/documents/divya_resume.pdf",
            "skills": ["Python", "Deep Learning", "NLP", "PyTorch", "Computer Vision"],
            "linkedinUrl": "https://linkedin.com/in/divyanair",
            "githubUrl": "https://github.com/divyanair",
            "placementStatus": "Active",
            "createdAt": datetime.utcnow() - timedelta(days=135),
            "updatedAt": datetime.utcnow() - timedelta(days=1)
        }
    ]
    
    try:
        # First, create user accounts for all students
        default_password = hash_password("student123")  # Default password for all seeded students
        user_accounts = []
        email_to_user_id = {}
        
        for profile in student_profiles:
            # Check if user already exists
            existing_user = users.find_one({"email": profile["email"]})
            
            if not existing_user:
                user_account = {
                    "name": f"{profile['firstName']} {profile['lastName']}",
                    "email": profile["email"],
                    "phone": profile["phone"],
                    "rollNumber": profile["rollno"],
                    "branch": profile["branch"],
                    "password": default_password,
                    "role": "student",
                    "isActive": True,
                    "createdAt": profile["createdAt"],
                    "updatedAt": profile["updatedAt"]
                }
                user_accounts.append(user_account)
            else:
                # Store existing user ID for profile linking
                email_to_user_id[profile["email"]] = existing_user["_id"]
        
        # Insert user accounts in bulk
        if user_accounts:
            insert_result = users.insert_many(user_accounts)
            print(f"✓ Created {len(user_accounts)} student user accounts!")
            
            # Map inserted user IDs by email
            for i, user_account in enumerate(user_accounts):
                email_to_user_id[user_account["email"]] = insert_result.inserted_ids[i]
        
        # Link profiles to user IDs
        for profile in student_profiles:
            if profile["email"] in email_to_user_id:
                profile["userId"] = email_to_user_id[profile["email"]]
        
        # Insert profiles
        result = profiles.insert_many(student_profiles)
        print(f"✓ Seeded {len(result.inserted_ids)} student profiles successfully!")
        print(f"📝 Default password for all students: student123")
    except Exception as e:
        print(f"✗ Error seeding student profiles: {str(e)}")
