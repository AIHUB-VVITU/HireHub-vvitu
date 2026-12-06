"""
Seed Test Users for Role-Based Authentication
Creates demo accounts for Student, CDC Member, and CDC Director
"""
from shared.core.database import users, profiles
from datetime import datetime
import bcrypt


def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


def seed_test_users():
    """Create test users for each role"""
    
    # Test password for all demo accounts
    test_password = hash_password("password123")
    
    test_users = [
        {
            "firstName": "Test",
            "lastName": "Student",
            "email": "student@vvit.net",
            "phone": "9876543210",
            "rollNumber": "21CS001",
            "branch": "Computer Science",
            "password": test_password,
            "role": "student",
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "name": "Test CDC Member",
            "email": "cdc@vvit.net",
            "phone": "9876543211",
            "department": "Placement Cell",
            "designation": "Placement Officer",
            "password": test_password,
            "role": "cdc_member",
            "onboardingStatus": "active",
            "isOnboardingComplete": True,
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "name": "Dr. Test Director",
            "email": "director@vvit.net",
            "phone": "9876543212",
            "department": "Career Development Cell",
            "designation": "CDC Director",
            "password": hash_password("director123"),  # Different password for security
            "role": "cdc_director",
            "onboardingStatus": "active",
            "isOnboardingComplete": True,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "name": "Dr. Director (Typo Email)",
            "email": "directoor@vvit.net",
            "phone": "9876543212",
            "department": "Career Development Cell",
            "designation": "CDC Director",
            "password": hash_password("director123"),  # Same password
            "role": "cdc_director",
            "onboardingStatus": "active",
            "isOnboardingComplete": True,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        },
        # Additional CDC Members for realistic data
        {
            "name": "Dr. Rajesh Kumar",
            "email": "rajesh.kumar@vvit.net",
            "phone": "9876543213",
            "department": "Computer Science",
            "designation": "Placement Coordinator",
            "password": test_password,
            "role": "cdc_member",
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "name": "Prof. Sunita Sharma",
            "email": "sunita.sharma@vvit.net",
            "phone": "9876543214",
            "department": "Electronics",
            "designation": "Assistant Coordinator",
            "password": test_password,
            "role": "cdc_member",
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "name": "Mr. Anil Verma",
            "email": "anil.verma@vvit.net",
            "phone": "9876543215",
            "department": "Mechanical",
            "designation": "Placement Officer",
            "password": test_password,
            "role": "cdc_member",
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        # HOD Test Account
        {
            "firstName": "Dr. Ramesh",
            "lastName": "Kumar",
            "name": "Dr. Ramesh Kumar",
            "email": "hod@vvit.net",
            "phone": "9876543216",
            "department": "Computer Science",
            "employeeId": "HOD001",
            "password": test_password,
            "role": "hod",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        },
        # Counselor Test Account
        {
            "firstName": "Dr. Priya",
            "lastName": "Sharma",
            "name": "Dr. Priya Sharma",
            "email": "counselor@vvit.net",
            "phone": "9876543217",
            "department": "Career Counseling",
            "employeeId": "COUN001",
            "specialization": "Career Guidance",
            "assignedStudents": ["student@vvit.net", "21CS002@vvit.net", "21CS003@vvit.net"],
            "password": test_password,
            "role": "counselor",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        },
        # Alumni Test Accounts
        {
            "firstName": "Rahul",
            "lastName": "Patel",
            "email": "alumni@vvit.net",
            "phone": "9876543218",
            "password": test_password,
            "role": "alumni",
            "graduationYear": 2020,
            "branch": "Computer Science",
            "company": "Google",
            "position": "Software Engineer",
            "isVerified": True,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "firstName": "Priya",
            "lastName": "Singh",
            "email": "priya.singh.alumni@vvit.net",
            "phone": "9876543219",
            "password": test_password,
            "role": "alumni",
            "graduationYear": 2019,
            "branch": "Electronics",
            "company": "Microsoft",
            "position": "Senior Developer",
            "isVerified": True,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "firstName": "Amit",
            "lastName": "Sharma",
            "email": "amit.sharma.alumni@vvit.net",
            "phone": "9876543220",
            "password": test_password,
            "role": "alumni",
            "graduationYear": 2021,
            "branch": "Mechanical",
            "company": "Amazon",
            "position": "Product Manager",
            "isVerified": True,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        }
    ]
    
    # Insert users if they don't exist
    for user_data in test_users:
        existing_user = users.find_one({"email": user_data["email"]})
        if not existing_user:
            users.insert_one(user_data)
            print(f"✅ Created {user_data['role']} account: {user_data['email']}")
        else:
            # Update existing user to ensure role is correct
            users.update_one(
                {"email": user_data["email"]},
                {"$set": {"role": user_data["role"]}}  # Fix role if it was incorrect
            )
            print(f"ℹ️  {user_data['role']} account already exists: {user_data['email']}")
    
    # Create or update student profile for test student account
    test_student_email = "student@vvit.net"
    existing_profile = profiles.find_one({"email": test_student_email})
    
    student_profile = {
        "email": test_student_email,
        "firstName": "Test",
        "lastName": "Student",
        "rollno": "21CS001",
        "branch": "CSE",
        "year": "Final Year",
        "currentYear": "4th Year",
        "cgpa": 8.5,
        "tenthMarks": 90.0,
        "twelfthMarks": 85.0,
        "activeBacklogs": 0,
        "backlogs": 0,
        "phone": "+91-9876543210",
        "dateOfBirth": "2003-01-15",
        "gender": "Male",
        "resumeUrl": "/uploads/documents/test_student_resume.pdf",
        "skills": ["Python", "Java", "React", "Node.js"],
        "placementStatus": "Active",
        "updatedAt": datetime.utcnow()
    }
    
    if not existing_profile:
        student_profile["createdAt"] = datetime.utcnow()
        profiles.insert_one(student_profile)
        print(f"✅ Created student profile for: {test_student_email}")
    else:
        # Update existing profile to ensure all required fields are present
        profiles.update_one(
            {"email": test_student_email},
            {"$set": student_profile}
        )
        print(f"✅ Updated student profile for: {test_student_email}")


if __name__ == "__main__":
    print("🌱 Seeding test users for role-based authentication...")
    seed_test_users()
    print("✅ Test users seeded successfully!")
    print("\n📝 Demo Credentials:")
    print("   Student: student@vvit.net / password123")
    print("   CDC Member: cdc@vvit.net / password123")
    print("   CDC Director: director@vvit.net / director123")
    print("   Alumni: alumni@vvit.net / password123")
    print("   HOD: hod@vvit.net / password123")
    print("   Counselor: counselor@vvit.net / password123")
    print("   Additional CDC Members: password123")
