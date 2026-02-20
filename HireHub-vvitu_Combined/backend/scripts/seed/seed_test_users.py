"""
Seed Test Users for Role-Based Authentication
Creates demo accounts for Student and CDC Member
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
            "createdAt": datetime.utcnow()
        },
        {
            "firstName": "Test",
            "lastName": "CDC",
            "email": "cdc@vvit.net",
            "phone": "9876543211",
            "rollNumber": "CDC001",
            "branch": "Placement Cell",
            "password": test_password,
            "role": "cdc_member",
            "createdAt": datetime.utcnow()
        }
    ]
    
    # Insert users if they don't exist
    for user_data in test_users:
        existing_user = users.find_one({"email": user_data["email"]})
        if not existing_user:
            users.insert_one(user_data)
            print(f"✅ Created {user_data['role']} account: {user_data['email']}")
        else:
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
