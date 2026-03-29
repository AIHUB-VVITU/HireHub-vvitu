"""
Seed Parent User for Testing
Creates a demo parent account linked to test student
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


def seed_parent_user():
    """Create test parent user linked to student@vvit.net"""
    
    # Check if parent already exists
    existing_parent = users.find_one({"email": "parent@example.com"})
    if existing_parent:
        print("❌ Parent user already exists with email: parent@example.com")
        return
    
    # Verify student exists
    student = users.find_one({"email": "student@vvit.net", "role": "student"})
    if not student:
        print("❌ Student account not found. Please run seed_test_users.py first")
        return
    
    # Create parent user
    parent_user = {
        "firstName": "Parent",
        "lastName": "Demo",
        "email": "parent@example.com",
        "phone": "9876543220",
        "password": hash_password("password123"),
        "role": "parent",
        "childEmail": "student@vvit.net",  # Link to test student
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow(),
        "isActive": True
    }
    
    result = users.insert_one(parent_user)
    
    if result.inserted_id:
        print(f"✅ Parent user created successfully!")
        print(f"   Email: parent@example.com")
        print(f"   Password: password123")
        print(f"   Linked to child: student@vvit.net")
        print(f"   Parent ID: {result.inserted_id}")
    else:
        print("❌ Failed to create parent user")


if __name__ == "__main__":
    print("🚀 Seeding Parent User...")
    seed_parent_user()
    print("✅ Done!")
