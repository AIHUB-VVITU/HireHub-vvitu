"""
Seed Extended Parent Accounts
Creates parent accounts for all seeded students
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


def seed_parents_extended():
    """Create parent accounts linked to all seeded students"""
    
    # Parent-Student mappings (parent_email, child_email, first_name, last_name, phone)
    parent_mappings = [
        ("parent.rahul@example.com", "rahul.sharma@college.edu", "Rajesh", "Sharma", "+91-9876500001"),
        ("parent.priya@example.com", "priya.patel@college.edu", "Mahesh", "Patel", "+91-9876500002"),
        ("parent.amit@example.com", "amit.kumar@college.edu", "Suresh", "Kumar", "+91-9876500003"),
        ("parent.sneha@example.com", "sneha.reddy@college.edu", "Venkat", "Reddy", "+91-9876500004"),
        ("parent.vikram@example.com", "vikram.singh@college.edu", "Harjeet", "Singh", "+91-9876500005"),
        ("parent.ananya@example.com", "ananya.iyer@college.edu", "Ramesh", "Iyer", "+91-9876500006"),
        ("parent.rohit@example.com", "rohit.verma@college.edu", "Anil", "Verma", "+91-9876500007"),
        ("parent.neha@example.com", "neha.gupta@college.edu", "Vikas", "Gupta", "+91-9876500008"),
        ("parent.karthik@example.com", "karthik.rao@college.edu", "Mohan", "Rao", "+91-9876500009"),
        ("parent.divya@example.com", "divya.nair@college.edu", "Kumar", "Nair", "+91-9876500010"),
        ("parent@example.com", "student@vvit.net", "Parent", "Demo", "+91-9876543220"),  # Keep existing parent
    ]
    
    # Default password for all parents
    default_password = hash_password("password123")
    
    created_count = 0
    skipped_count = 0
    
    for parent_email, child_email, first_name, last_name, phone in parent_mappings:
        # Check if parent already exists
        existing_parent = users.find_one({"email": parent_email})
        if existing_parent:
            print(f"⏭️  Parent already exists: {parent_email}")
            skipped_count += 1
            continue
        
        # Verify child/student exists
        child_exists = profiles.find_one({"email": child_email})
        if not child_exists:
            child_user = users.find_one({"email": child_email, "role": "student"})
            if not child_user:
                print(f"⚠️  Warning: Child not found for {parent_email} (child: {child_email})")
                continue
        
        # Create parent user
        parent_user = {
            "firstName": first_name,
            "lastName": last_name,
            "email": parent_email,
            "phone": phone,
            "password": default_password,
            "role": "parent",
            "childEmail": child_email,  # Link to child
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "isActive": True
        }
        
        try:
            result = users.insert_one(parent_user)
            if result.inserted_id:
                print(f"✅ Created parent: {parent_email} → linked to {child_email}")
                created_count += 1
        except Exception as e:
            print(f"❌ Failed to create parent {parent_email}: {str(e)}")
    
    print(f"\n📊 Parent Seeding Summary:")
    print(f"   ✅ Created: {created_count}")
    print(f"   ⏭️  Skipped (already exist): {skipped_count}")
    print(f"   📧 Total parent accounts now available: {created_count + skipped_count}")
    print(f"\n🔑 All parent accounts use password: password123")


if __name__ == "__main__":
    print("🚀 Seeding Extended Parent Accounts...")
    seed_parents_extended()
    print("✅ Done!")
