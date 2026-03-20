"""
Migration Script: Create Calendar Events for Existing Drives
Run this once to backfill calendar events for drives created before calendar feature
"""

from shared.core.database import drives, profiles, calendar_events
from shared.utils.calendar_utils import create_calendar_events_for_drive
from datetime import datetime


def is_eligible(profile: dict, criteria) -> bool:
    """Check if student profile meets eligibility criteria"""
    
    # Handle case where criteria is a string or None
    if not criteria or isinstance(criteria, str):
        return True  # No valid criteria = all eligible
    
    # Branch check
    if criteria.get("branches"):
        if profile.get("branch") not in criteria["branches"]:
            return False
    
    # CGPA check
    if criteria.get("minCGPA"):
        profile_cgpa = profile.get("cgpa")
        if not profile_cgpa or float(profile_cgpa) < float(criteria["minCGPA"]):
            return False
    
    # Backlog check
    if "maxBacklogs" in criteria:
        profile_backlogs = profile.get("activeBacklogs", 0)
        if profile_backlogs > criteria["maxBacklogs"]:
            return False
    
    # Year check
    if criteria.get("year"):
        if profile.get("year") not in criteria["year"]:
            return False
    
    return True


def migrate_calendar_events():
    """
    Create calendar events for all existing drives
    This is a one-time migration script
    """
    
    print("🔄 Starting calendar events migration...")
    
    # Get all drives
    all_drives = list(drives.find({}))
    print(f"📊 Found {len(all_drives)} drives in database")
    
    if not all_drives:
        print("⚠️  No drives found. Nothing to migrate.")
        return
    
    # Get all student profiles
    all_profiles = list(profiles.find({
        "rollno": {"$exists": True, "$ne": ""},
        "email": {"$exists": True, "$ne": ""}
    }))
    print(f"👥 Found {len(all_profiles)} student profiles")
    
    if not all_profiles:
        print("⚠️  No student profiles found. Cannot create events.")
        return
    
    total_events_created = 0
    drives_processed = 0
    
    for drive in all_drives:
        drive_id = str(drive["_id"])
        company = drive.get("company", "Unknown")
        
        # Check if calendar events already exist for this drive
        existing_events = calendar_events.count_documents({"driveId": drive_id})
        if existing_events > 0:
            print(f"⏭️  Skipping {company} - {existing_events} events already exist")
            continue
        
        # Get eligible students
        eligible_emails = []
        criteria = drive.get("eligibilityCriteria", {})
        
        if criteria:
            # Apply eligibility criteria
            for profile in all_profiles:
                if is_eligible(profile, criteria):
                    email = profile.get("email")
                    if email:
                        eligible_emails.append(email)
        else:
            # No criteria - all students eligible
            eligible_emails = [p.get("email") for p in all_profiles if p.get("email")]
        
        if eligible_emails:
            try:
                # Create calendar events
                create_calendar_events_for_drive(drive, eligible_emails)
                events_count = len(eligible_emails) * 2  # 2 events per student
                total_events_created += events_count
                drives_processed += 1
                print(f"✅ {company}: Created {events_count} events for {len(eligible_emails)} students")
            except Exception as e:
                print(f"❌ Failed to create events for {company}: {str(e)}")
        else:
            print(f"⚠️  {company}: No eligible students found")
    
    print("\n" + "="*60)
    print(f"✅ Migration Complete!")
    print(f"   Drives Processed: {drives_processed}/{len(all_drives)}")
    print(f"   Total Events Created: {total_events_created}")
    print("="*60)


if __name__ == "__main__":
    migrate_calendar_events()
