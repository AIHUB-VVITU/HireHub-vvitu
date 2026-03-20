"""
Re-sync Student Data
Creates user accounts for existing student profiles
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


def resync_student_data():
    """Create user accounts for all existing student profiles"""
    
    print("🔄 Re-syncing student data...")
    
    # Get all profiles that don't have corresponding user accounts
    all_profiles = profiles.find({})
    default_password = hash_password("student123")
    
    created_count = 0
    updated_count = 0
    
    for profile in all_profiles:
        email = profile.get("email")
        if not email:
            continue
        
        # Check if user account exists
        existing_user = users.find_one({"email": email})
        
        if not existing_user:
            # Create new user account
            user_account = {
                "name": f"{profile.get('firstName', '')} {profile.get('lastName', '')}".strip() or "Student",
                "email": email,
                "phone": profile.get("phone", "N/A"),
                "rollNumber": profile.get("rollno", "N/A"),
                "branch": profile.get("branch", "N/A"),
                "password": default_password,
                "role": "student",
                "isActive": True,
                "createdAt": profile.get("createdAt", datetime.utcnow()),
                "updatedAt": datetime.utcnow()
            }
            
            result = users.insert_one(user_account)
            created_count += 1
            
            # Link profile to user
            profiles.update_one(
                {"_id": profile["_id"]},
                {"$set": {"userId": result.inserted_id}}
            )
            print(f"  ✓ Created user account for: {email}")
        else:
            # Link existing profile to user if not linked
            if not profile.get("userId"):
                profiles.update_one(
                    {"_id": profile["_id"]},
                    {"$set": {"userId": existing_user["_id"]}}
                )
                updated_count += 1
                print(f"  ✓ Linked profile to user: {email}")
    
    print(f"\n✅ Re-sync complete!")
    print(f"   Created {created_count} new user accounts")
    print(f"   Linked {updated_count} existing profiles")
    print(f"   Default password for all students: student123")


if __name__ == "__main__":
    resync_student_data()
