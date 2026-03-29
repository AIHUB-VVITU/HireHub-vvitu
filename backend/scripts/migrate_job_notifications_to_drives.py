"""
Migration script to sync job_notifications to drives collection
This establishes single source of truth for placement drives
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from shared.core.database import db, drives, job_notifications, applications, profiles, notifications
from datetime import datetime
from bson import ObjectId
import random
import string


def extract_ctc_from_salary_range(salary_range):
    """Extract CTC from salary range string like '12-15 LPA'"""
    if not salary_range:
        return 0.0
    
    try:
        # Remove 'LPA' and split by '-'
        parts = salary_range.replace("LPA", "").replace("lpa", "").strip().split("-")
        if len(parts) >= 2:
            # Return max value
            return float(parts[1].strip())
        elif len(parts) == 1:
            return float(parts[0].strip())
        return 0.0
    except:
        return 0.0


def extract_selection_process(requirements):
    """Extract selection process from requirements text"""
    # Default process
    default_process = ["Resume Screening", "Technical Interview", "HR Interview"]
    
    # Handle requirements being a list or string
    if isinstance(requirements, list):
        requirements_str = " ".join(str(r) for r in requirements)
    elif isinstance(requirements, str):
        requirements_str = requirements
    else:
        requirements_str = ""
    
    # You can enhance this with NLP if needed
    if requirements_str and "test" in requirements_str.lower():
        return ["Online Test", "Technical Interview", "HR Interview"]
    
    return default_process


def generate_drive_code(company, existing_codes):
    """Generate unique drive code"""
    if not company:
        company = "DRV"
    
    company_prefix = company[:3].upper().replace(" ", "")
    
    # Try to create unique code
    for _ in range(100):
        random_suffix = ''.join(random.choices(string.digits, k=4))
        code = f"{company_prefix}{random_suffix}"
        if code not in existing_codes:
            return code
    
    # Fallback
    return f"DRV{random.randint(1000, 9999)}"


def transform_job_notification_to_drive(job_notif, existing_codes):
    """Transform job_notification document to drives format"""
    
    # Map fields from job_notification to drive schema
    drive = {
        # Core fields (direct mapping)
        "company": job_notif.get("company", "Unknown Company"),
        "role": job_notif.get("jobRole", "Position"),
        "description": job_notif.get("jobDescription", ""),
        "location": [job_notif.get("location")] if job_notif.get("location") else ["Not Specified"],
        "deadline": job_notif.get("applicationDeadline"),
        "postedDate": job_notif.get("postedDate", job_notif.get("createdAt", datetime.now())),
        
        # CTC calculation (from salaryRange string like "12-15 LPA")
        "ctc": extract_ctc_from_salary_range(job_notif.get("salaryRange", "0")),
        "ctcBreakdown": {
            "base": extract_ctc_from_salary_range(job_notif.get("salaryRange", "0")),
            "bonus": 0,
            "other": 0
        },
        
        # Eligibility criteria
        "eligibilityCriteria": job_notif.get("eligibilityCriteria", {}),
        
        # Job details
        "selectionProcess": extract_selection_process(job_notif.get("requirements", "")),
        "requiredDocuments": ["Resume", "ID Card"],
        "responsibilities": [],
        "requiredSkills": (
            job_notif.get("requirements", "").split(",") 
            if isinstance(job_notif.get("requirements"), str) and job_notif.get("requirements")
            else job_notif.get("requirements", [])
            if isinstance(job_notif.get("requirements"), list)
            else []
        ),
        "preferredSkills": [],
        
        # Status and tracking (handle potential list/non-string status)
        "status": (
            "active" 
            if (
                isinstance(job_notif.get("status"), str) 
                and job_notif.get("status", "Active").lower() == "active"
            ) 
            or job_notif.get("status") == "Active"
            else "closed" if (
                isinstance(job_notif.get("status"), str)
                and job_notif.get("status").lower() in ["closed", "expired"]
            )
            else "active"  # Default to active
        ),
        "isExpired": (
            isinstance(job_notif.get("status"), str) 
            and job_notif.get("status").lower() in ["closed", "expired"]
        ),
        "viewCount": 0,
        
        # Applicant count
        "applicantCount": (
            len(job_notif.get("applicants", [])) 
            if isinstance(job_notif.get("applicants"), list) 
            else job_notif.get("applicants", 0)
        ),
        
        # CDC member info
        "announcedBy": job_notif.get("cdcMember", "cdc@college.edu"),
        "createdBy": job_notif.get("cdcMember", "cdc@college.edu"),
        
        # Drive code (generate unique)
        "driveCode": generate_drive_code(job_notif.get("company"), existing_codes),
        
        # Purpose
        "purpose": "Campus Placement",
        
        # Updates (preserve CDC updates)
        "updates": job_notif.get("updates", []),
        
        # Timestamps
        "createdAt": job_notif.get("createdAt", datetime.now()),
        "updatedAt": job_notif.get("updatedAt", datetime.now()),
        
        # Original notification ID for reference tracking
        "_migrated_from": str(job_notif["_id"])
    }
    
    return drive


def update_application_references():
    """Update applications to reference drives instead of job_notifications"""
    
    print("\n🔗 Updating application references...")
    print("-" * 60)
    
    # Get all applications
    apps = list(applications.find())
    updated_count = 0
    skipped_count = 0
    
    for app in apps:
        # If application has notificationId, find corresponding drive
        if "notificationId" in app:
            try:
                notif_id = str(app["notificationId"])
                
                # Find the drive that was migrated from this notification
                drive = drives.find_one({"_migrated_from": notif_id})
                
                if drive:
                    # Update application to reference drive
                    applications.update_one(
                        {"_id": app["_id"]},
                        {
                            "$set": {"driveId": str(drive["_id"])},
                            "$unset": {"notificationId": ""}
                        }
                    )
                    updated_count += 1
                else:
                    skipped_count += 1
            except Exception as e:
                print(f"   ⚠️  Could not update application {app['_id']}: {e}")
                skipped_count += 1
    
    print(f"   ✅ Updated {updated_count} application references")
    print(f"   ⏭️  Skipped {skipped_count} applications (no matching drive)")


def migrate_job_notifications():
    """Migrate all job_notifications to drives collection"""
    
    print("=" * 60)
    print("🔄 MIGRATION SCRIPT - JOB NOTIFICATIONS → DRIVES")
    print("=" * 60)
    print()
    
    # Get existing drive codes to avoid duplicates
    existing_drives = list(drives.find({}, {"driveCode": 1}))
    existing_codes = {d["driveCode"] for d in existing_drives if "driveCode" in d}
    print(f"📊 Found {len(existing_codes)} existing drive codes")
    
    # Get all job notifications
    job_notifs = list(job_notifications.find())
    print(f"📊 Found {len(job_notifs)} job notifications to migrate")
    print()
    
    if len(job_notifs) == 0:
        print("✅ No job notifications to migrate")
        return
    
    print("🔄 Starting migration...")
    print("-" * 60)
    
    migrated_count = 0
    skipped_count = 0
    
    for job_notif in job_notifs:
        try:
            # Transform to drive format
            drive = transform_job_notification_to_drive(job_notif, existing_codes)
            
            # Check if already migrated
            existing = drives.find_one({
                "$or": [
                    {"_migrated_from": str(job_notif["_id"])},
                    {
                        "company": drive["company"],
                        "role": drive["role"],
                        "postedDate": drive["postedDate"]
                    }
                ]
            })
            
            if existing:
                print(f"   ⏭️  Skipped: {drive['company']} - {drive['role']} (already exists)")
                skipped_count += 1
                continue
            
            # Add drive code to existing codes
            existing_codes.add(drive["driveCode"])
            
            # Insert into drives
            result = drives.insert_one(drive)
            print(f"   ✅ Migrated: {drive['company']} - {drive['role']} [{drive['driveCode']}]")
            migrated_count += 1
            
        except Exception as e:
            print(f"   ❌ Error migrating {job_notif.get('company', 'Unknown')}: {e}")
            import traceback
            traceback.print_exc()  # Print full traceback for debugging
    
    print()
    print("=" * 60)
    print("📊 MIGRATION SUMMARY")
    print("=" * 60)
    print(f"   ✅ Migrated: {migrated_count}")
    print(f"   ⏭️  Skipped: {skipped_count}")
    print(f"   📋 Total: {len(job_notifs)}")
    print()
    
    # Update application references
    update_application_references()
    
    print()
    print("=" * 60)
    print("✅ MIGRATION COMPLETE")
    print("=" * 60)
    print()
    print("📌 NEXT STEPS:")
    print("   1. Verify migrated data in MongoDB")
    print("   2. Test CDC dashboard (should see all drives)")
    print("   3. Test Student view (should see all drives)")
    print("   4. Update CDC backend routes to use 'drives' collection")
    print()


if __name__ == "__main__":
    try:
        # Run backup first
        print("📦 Creating backup before migration...")
        from backup_collections import backup_collections
        backup_collections()
        print()
        
        # Confirm migration
        response = input("⚠️  Proceed with migration? (yes/no): ")
        if response.lower() != "yes":
            print("❌ Migration cancelled")
            sys.exit(0)
        
        print()
        
        # Run migration
        migrate_job_notifications()
        
    except Exception as e:
        print(f"\n❌ Migration failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
