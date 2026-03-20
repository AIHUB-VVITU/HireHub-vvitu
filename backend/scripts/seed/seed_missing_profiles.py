"""
Create Missing Student Profiles
Generates profiles for all student users who don't have profile records
"""
from shared.core.database import users, profiles
from datetime import datetime


def create_missing_profiles():
    """Create profiles for students without them"""
    
    print("=" * 80)
    print("CREATING MISSING STUDENT PROFILES")
    print("=" * 80)
    
    # Get all student users
    student_users = list(users.find({"role": "student"}))
    print(f"\nTotal Student Users: {len(student_users)}")
    
    # Check which ones have profiles
    profiles_created = 0
    profiles_skipped = 0
    errors = []
    
    for student in student_users:
        email = student.get("email")
        
        # Check if profile exists
        existing_profile = profiles.find_one({"email": email})
        
        if existing_profile:
            print(f"⏭️  Profile exists: {email}")
            profiles_skipped += 1
            continue
        
        # Extract data from user record
        first_name = student.get("firstName", "")
        last_name = student.get("lastName", "")
        phone = student.get("phone", "+91-0000000000")
        
        # Generate default data
        # Extract possible roll number from email (e.g., 21CS001 from 21cs001@vvit.net)
        rollno = None
        branch = "CSE"  # Default branch
        
        if email:
            # Try to extract roll number and branch from email
            email_prefix = email.split("@")[0]
            
            # Pattern: 21CS001 or similar
            if len(email_prefix) >= 7:
                # Try to extract year (21), branch (CS), and number (001)
                year_part = email_prefix[:2]
                branch_part = email_prefix[2:4].upper() if len(email_prefix) > 4 else None
                
                if year_part.isdigit():
                    rollno = email_prefix.upper()
                    
                    # Map branch codes
                    branch_map = {
                        "CS": "CSE",
                        "CE": "CSE",
                        "EC": "ECE",
                        "EE": "EEE",
                        "IT": "IT",
                        "ME": "MECH",
                        "CI": "CIVIL"
                    }
                    
                    if branch_part in branch_map:
                        branch = branch_map[branch_part]
        
        # Create profile
        profile_data = {
            "email": email,
            "firstName": first_name or "Student",
            "lastName": last_name or "User",
            "name": f"{first_name or 'Student'} {last_name or 'User'}",
            "rollno": rollno or f"AUTO{len(student_users) + profiles_created:03d}",
            "branch": branch,
            "year": datetime.utcnow().year,  # Current year
            "semester": 8,  # Final year default
            "cgpa": 7.5,  # Default CGPA
            "phone": phone,
            "tenthPercentage": 85.0,
            "twelfthPercentage": 82.0,
            "graduationCGPA": 7.5,
            "activeBacklogs": 0,
            "historyOfBacklogs": 0,
            "gapYears": 0,
            "isEligibleForPlacements": True,
            "placementStatus": "unplaced",
            "skills": [],
            "interests": [],
            "resumeUrl": None,
            "linkedinUrl": None,
            "githubUrl": None,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow()
        }
        
        try:
            result = profiles.insert_one(profile_data)
            if result.inserted_id:
                print(f"✅ Created profile: {email} - {branch} - {rollno}")
                profiles_created += 1
        except Exception as e:
            error_msg = f"Failed to create profile for {email}: {str(e)}"
            print(f"❌ {error_msg}")
            errors.append(error_msg)
    
    # Summary
    print("\n" + "=" * 80)
    print("SUMMARY")
    print("=" * 80)
    print(f"Total Student Users: {len(student_users)}")
    print(f"✅ Profiles Created: {profiles_created}")
    print(f"⏭️  Profiles Skipped (already exist): {profiles_skipped}")
    
    if errors:
        print(f"\n❌ Errors Encountered: {len(errors)}")
        for error in errors:
            print(f"   • {error}")
    
    # Verification
    total_profiles_now = profiles.count_documents({})
    sync_rate = (profiles_skipped + profiles_created) / len(student_users) * 100
    
    print(f"\n📊 Verification:")
    print(f"   Total Profiles in DB: {total_profiles_now}")
    print(f"   Student-Profile Sync Rate: {sync_rate:.1f}%")
    
    if sync_rate >= 95:
        print(f"\n🎉 SUCCESS! Student-Profile sync is now {sync_rate:.1f}%")
    else:
        print(f"\n⚠️  Sync rate is {sync_rate:.1f}% - some students still missing profiles")
    
    print("\n" + "=" * 80)


if __name__ == "__main__":
    create_missing_profiles()
