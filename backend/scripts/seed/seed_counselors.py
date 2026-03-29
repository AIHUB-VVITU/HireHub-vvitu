"""
Seed Counselor Accounts
Creates counselor accounts with assigned students for career guidance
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


def seed_counselors():
    """Create counselor accounts with student assignments"""
    
    # Counselor details with assigned students
    counselor_data = [
        {
            "email": "counselor1@vvit.net",
            "firstName": "Ms. Anjali",
            "lastName": "Mehta",
            "name": "Ms. Anjali Mehta",
            "department": "Career Counseling",
            "employeeId": "COUN001",
            "phone": "+91-9876700001",
            "specialization": "Career Guidance & Personal Development",
            "assignedStudents": [
                "rahul.sharma@college.edu",
                "priya.patel@college.edu",
                "amit.kumar@college.edu",
                "student@vvit.net"
            ]
        },
        {
            "email": "counselor2@vvit.net",
            "firstName": "Mr. Rajesh",
            "lastName": "Iyer",
            "name": "Mr. Rajesh Iyer",
            "department": "Career Counseling",
            "employeeId": "COUN002",
            "phone": "+91-9876700002",
            "specialization": "Technical Career Planning",
            "assignedStudents": [
                "sneha.reddy@college.edu",
                "vikram.singh@college.edu",
                "ananya.iyer@college.edu"
            ]
        },
        {
            "email": "counselor3@vvit.net",
            "firstName": "Dr. Kavita",
            "lastName": "Desai",
            "name": "Dr. Kavita Desai",
            "department": "Career Counseling",
            "employeeId": "COUN003",
            "phone": "+91-9876700003",
            "specialization": "Resume Building & Interview Preparation",
            "assignedStudents": [
                "rohit.verma@college.edu",
                "neha.gupta@college.edu",
                "karthik.rao@college.edu",
                "divya.nair@college.edu"
            ]
        },
        {
            "email": "counselor4@vvit.net",
            "firstName": "Ms. Pooja",
            "lastName": "Sharma",
            "name": "Ms. Pooja Sharma",
            "department": "Career Counseling",
            "employeeId": "COUN004",
            "phone": "+91-9876700004",
            "specialization": "Industry Connections & Placement Strategy",
            "assignedStudents": [
                "21CS002@vvit.net",
                "21CS003@vvit.net"
            ]
        }
    ]
    
    # Default password for all counselors
    default_password = hash_password("password123")
    
    created_count = 0
    updated_count = 0
    validation_warnings = []
    
    for counselor in counselor_data:
        # Validate assigned students exist
        valid_students = []
        for student_email in counselor["assignedStudents"]:
            student = profiles.find_one({"email": student_email})
            if student:
                valid_students.append(student_email)
            else:
                validation_warnings.append(
                    f"⚠️  Student {student_email} not found (assigned to {counselor['email']})"
                )
        
        if not valid_students:
            print(f"⚠️  Skipping {counselor['email']} - no valid students assigned")
            continue
        
        # Check if counselor already exists
        existing_counselor = users.find_one({"email": counselor["email"]})
        
        if existing_counselor:
            # Update existing counselor's assignments and data
            users.update_one(
                {"email": counselor["email"]},
                {
                    "$set": {
                        "role": "counselor",
                        "department": counselor["department"],
                        "employeeId": counselor.get("employeeId"),
                        "specialization": counselor.get("specialization"),
                        "assignedStudents": valid_students,
                        "updatedAt": datetime.utcnow()
                    }
                }
            )
            print(f"🔄 Updated counselor: {counselor['email']} ({len(valid_students)} students)")
            updated_count += 1
            continue
        
        # Create new counselor user
        counselor_user = {
            "firstName": counselor["firstName"],
            "lastName": counselor["lastName"],
            "name": counselor["name"],
            "email": counselor["email"],
            "phone": counselor["phone"],
            "department": counselor["department"],
            "employeeId": counselor["employeeId"],
            "specialization": counselor.get("specialization"),
            "assignedStudents": valid_students,
            "password": default_password,
            "role": "counselor",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        }
        
        try:
            result = users.insert_one(counselor_user)
            if result.inserted_id:
                print(f"✅ Created counselor: {counselor['email']} - {counselor['name']}")
                print(f"   📋 Assigned {len(valid_students)} students:")
                for student_email in valid_students:
                    print(f"      • {student_email}")
                created_count += 1
        except Exception as e:
            print(f"❌ Failed to create counselor {counselor['email']}: {str(e)}")
    
    # Show validation warnings if any
    if validation_warnings:
        print(f"\n⚠️  Validation Warnings:")
        for warning in validation_warnings:
            print(f"   {warning}")
    
    # Calculate total students assigned
    total_students_assigned = 0
    unique_students = set()
    for counselor in counselor_data:
        if users.find_one({"email": counselor["email"]}):
            for student in counselor["assignedStudents"]:
                if profiles.find_one({"email": student}):
                    total_students_assigned += 1
                    unique_students.add(student)
    
    print(f"\n📊 Counselor Seeding Summary:")
    print(f"   ✅ Created: {created_count}")
    print(f"   🔄 Updated: {updated_count}")
    print(f"   👥 Total counselor accounts: {created_count + updated_count}")
    print(f"   📚 Total student assignments: {total_students_assigned}")
    print(f"   🎓 Unique students covered: {len(unique_students)}")
    print(f"\n🔑 All counselor accounts use password: password123")
    
    # Show counselor-student distribution
    print(f"\n📋 Counselor-Student Distribution:")
    for counselor in counselor_data:
        if users.find_one({"email": counselor["email"]}):
            valid_count = sum(
                1 for s in counselor["assignedStudents"] 
                if profiles.find_one({"email": s})
            )
            print(f"   • {counselor['email']}: {valid_count} students ({counselor['specialization']})")


if __name__ == "__main__":
    print("🚀 Seeding Counselor Accounts...")
    seed_counselors()
    print("✅ Done!")
