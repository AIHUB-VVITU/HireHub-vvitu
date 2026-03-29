"""
Seed HOD (Head of Department) Accounts
Creates HOD accounts for all major departments
"""
from shared.core.database import users
from datetime import datetime
import bcrypt


def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


def seed_hods():
    """Create HOD accounts for all departments"""
    
    # HOD details (email, name, department, branch_code, employee_id, phone)
    hod_data = [
        {
            "email": "hod.cse@vvit.net",
            "firstName": "Dr. Ramesh",
            "lastName": "Kumar",
            "name": "Dr. Ramesh Kumar",
            "department": "Computer Science",
            "branchCode": "CSE",
            "employeeId": "HOD001",
            "phone": "+91-9876600001",
            "specialization": "Software Engineering & AI"
        },
        {
            "email": "hod.ece@vvit.net",
            "firstName": "Dr. Srinivas",
            "lastName": "Reddy",
            "name": "Dr. Srinivas Reddy",
            "department": "Electronics and Communication",
            "branchCode": "ECE",
            "employeeId": "HOD002",
            "phone": "+91-9876600002",
            "specialization": "Digital Signal Processing"
        },
        {
            "email": "hod.it@vvit.net",
            "firstName": "Dr. Lakshmi",
            "lastName": "Narayanan",
            "name": "Dr. Lakshmi Narayanan",
            "department": "Information Technology",
            "branchCode": "IT",
            "employeeId": "HOD003",
            "phone": "+91-9876600003",
            "specialization": "Cloud Computing & Cybersecurity"
        },
        {
            "email": "hod.eee@vvit.net",
            "firstName": "Dr. Venkatesh",
            "lastName": "Prasad",
            "name": "Dr. Venkatesh Prasad",
            "department": "Electrical and Electronics",
            "branchCode": "EEE",
            "employeeId": "HOD004",
            "phone": "+91-9876600004",
            "specialization": "Power Systems & Renewable Energy"
        },
        {
            "email": "hod.mech@vvit.net",
            "firstName": "Dr. Sunil",
            "lastName": "Sharma",
            "name": "Dr. Sunil Sharma",
            "department": "Mechanical Engineering",
            "branchCode": "MECH",
            "employeeId": "HOD005",
            "phone": "+91-9876600005",
            "specialization": "Thermal Engineering & Robotics"
        },
        {
            "email": "hod.civil@vvit.net",
            "firstName": "Dr. Pradeep",
            "lastName": "Singh",
            "name": "Dr. Pradeep Singh",
            "department": "Civil Engineering",
            "branchCode": "CIVIL",
            "employeeId": "HOD006",
            "phone": "+91-9876600006",
            "specialization": "Structural Engineering"
        }
    ]
    
    # Default password for all HODs
    default_password = hash_password("password123")
    
    created_count = 0
    updated_count = 0
    skipped_count = 0
    
    for hod in hod_data:
        # Check if HOD already exists
        existing_hod = users.find_one({"email": hod["email"]})
        
        if existing_hod:
            # Update existing HOD to ensure correct role and data
            users.update_one(
                {"email": hod["email"]},
                {
                    "$set": {
                        "role": "hod",
                        "department": hod["department"],
                        "branchCode": hod.get("branchCode"),
                        "employeeId": hod.get("employeeId"),
                        "specialization": hod.get("specialization"),
                        "updatedAt": datetime.utcnow()
                    }
                }
            )
            print(f"🔄 Updated existing HOD: {hod['email']} ({hod['department']})")
            updated_count += 1
            continue
        
        # Create new HOD user
        hod_user = {
            "firstName": hod["firstName"],
            "lastName": hod["lastName"],
            "name": hod["name"],
            "email": hod["email"],
            "phone": hod["phone"],
            "department": hod["department"],
            "branchCode": hod.get("branchCode"),
            "employeeId": hod["employeeId"],
            "specialization": hod.get("specialization"),
            "password": default_password,
            "role": "hod",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        }
        
        try:
            result = users.insert_one(hod_user)
            if result.inserted_id:
                print(f"✅ Created HOD: {hod['email']} - {hod['name']} ({hod['department']})")
                created_count += 1
        except Exception as e:
            print(f"❌ Failed to create HOD {hod['email']}: {str(e)}")
    
    print(f"\n📊 HOD Seeding Summary:")
    print(f"   ✅ Created: {created_count}")
    print(f"   🔄 Updated: {updated_count}")
    print(f"   📧 Total HOD accounts: {created_count + updated_count}")
    print(f"\n🏛️  Departments Covered:")
    for hod in hod_data:
        print(f"   • {hod['branchCode']}: {hod['department']} - {hod['email']}")
    print(f"\n🔑 All HOD accounts use password: password123")


if __name__ == "__main__":
    print("🚀 Seeding HOD Accounts...")
    seed_hods()
    print("✅ Done!")
