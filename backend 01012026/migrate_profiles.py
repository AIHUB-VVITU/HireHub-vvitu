"""
Database Migration Script for Profile Compatibility
===================================================
This script updates old profile records to ensure compatibility with new eligibility system.

Updates:
1. Adds 'rollno' field (copy from 'rollNumber') if missing
2. Sets 'year' to None if missing (forces users to complete profile)
3. Sets 'cgpa' to None if it's 0 (forces users to enter actual CGPA)
4. Adds missing fields for consistency

Run this script ONCE after deploying the new code.
"""

from core.database import profiles
from datetime import datetime

def migrate_profiles():
    """
    Migrate old profile records to new format
    """
    print("Starting profile migration...")
    
    # Find all profiles
    all_profiles = list(profiles.find({}))
    total_count = len(all_profiles)
    updated_count = 0
    
    print(f"Found {total_count} profiles to check")
    
    for profile in all_profiles:
        updates = {}
        needs_update = False
        
        # 1. Add rollno if missing (copy from rollNumber)
        if not profile.get('rollno') and profile.get('rollNumber'):
            updates['rollno'] = profile['rollNumber']
            needs_update = True
            print(f"  Adding rollno for {profile.get('email')}")
        
        # 2. Set year to None if missing (requires user completion)
        if 'year' not in profile or profile.get('year') == '':
            updates['year'] = None
            needs_update = True
            print(f"  Setting year=None for {profile.get('email')}")
        
        # 3. Set cgpa to None if it's 0 (requires user completion)
        if profile.get('cgpa') == 0:
            updates['cgpa'] = None
            needs_update = True
            print(f"  Setting cgpa=None for {profile.get('email')}")
        
        # 4. Add currentYear field if missing
        if 'currentYear' not in profile:
            updates['currentYear'] = profile.get('year')
            needs_update = True
        
        # 5. Ensure activeBacklogs exists
        if 'activeBacklogs' not in profile:
            updates['activeBacklogs'] = profile.get('backlogs', 0)
            needs_update = True
        
        # 6. Add firstName and lastName from user if missing
        if not profile.get('firstName'):
            # Could fetch from users collection but skip for now
            pass
        
        # 7. Add placementStatus if missing
        if 'placementStatus' not in profile:
            updates['placementStatus'] = 'Active'
            needs_update = True
        
        # 8. Update timestamp
        if needs_update:
            updates['updatedAt'] = datetime.utcnow()
        
        # Apply updates
        if needs_update:
            profiles.update_one(
                {"_id": profile["_id"]},
                {"$set": updates}
            )
            updated_count += 1
    
    print(f"\nMigration complete!")
    print(f"Total profiles: {total_count}")
    print(f"Updated profiles: {updated_count}")
    print(f"Unchanged profiles: {total_count - updated_count}")
    
    # Show statistics
    profiles_with_rollno = profiles.count_documents({"rollno": {"$exists": True, "$ne": None}})
    profiles_with_year = profiles.count_documents({"year": {"$exists": True, "$ne": None}})
    profiles_with_cgpa = profiles.count_documents({"cgpa": {"$exists": True, "$ne": None}})
    
    print(f"\nPost-migration statistics:")
    print(f"  Profiles with rollno: {profiles_with_rollno}/{total_count}")
    print(f"  Profiles with year: {profiles_with_year}/{total_count}")
    print(f"  Profiles with CGPA: {profiles_with_cgpa}/{total_count}")
    print(f"  Complete profiles (eligible for drives): {min(profiles_with_rollno, profiles_with_year, profiles_with_cgpa)}/{total_count}")

if __name__ == "__main__":
    try:
        migrate_profiles()
    except Exception as e:
        print(f"ERROR: Migration failed - {str(e)}")
        import traceback
        traceback.print_exc()
