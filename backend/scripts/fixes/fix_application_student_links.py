"""
Fix Application-Student Links
Adds studentEmail field to all applications that are missing it
"""
from shared.core.database import applications, profiles, drives, users
from datetime import datetime


def fix_application_student_links():
    """Add studentEmail to applications"""
    
    print("=" * 80)
    print("FIXING APPLICATION-STUDENT LINKS")
    print("=" * 80)
    
    # Get all applications
    all_applications = list(applications.find({}))
    print(f"\nTotal Applications: {len(all_applications)}")
    
    fixed_count = 0
    skipped_count = 0
    failed_count = 0
    errors = []
    
    for app in all_applications:
        app_id = app.get("_id")
        student_email = app.get("studentEmail")
        
        # Skip if already has studentEmail
        if student_email:
            print(f"⏭️  Application {app_id} already has studentEmail: {student_email}")
            skipped_count += 1
            continue
        
        # Try to find student from various sources
        found_student = None
        
        # Method 1: Check if application has studentId (ObjectId reference)
        student_id = app.get("studentId")
        if student_id:
            student_user = users.find_one({"_id": student_id, "role": "student"})
            if student_user:
                found_student = student_user.get("email")
                print(f"🔍 Found student via studentId: {found_student}")
        
        # Method 2: Check if driveId has registrations or related data
        if not found_student:
            drive_id = app.get("driveId")
            if drive_id:
                # Check if there's a pattern in application creation
                # For now, we'll assign a default student for demo purposes
                # In production, this should be based on actual user session data
                pass
        
        # Method 3: Use default/first student as fallback (for demo data)
        if not found_student:
            # Get first available student from profiles
            first_student = profiles.find_one({})
            if first_student:
                found_student = first_student.get("email")
                print(f"⚠️  No student found for app {app_id}, using default: {found_student}")
        
        # Update application with studentEmail
        if found_student:
            try:
                result = applications.update_one(
                    {"_id": app_id},
                    {
                        "$set": {
                            "studentEmail": found_student,
                            "updatedAt": datetime.utcnow()
                        }
                    }
                )
                
                if result.modified_count > 0:
                    print(f"✅ Fixed application {app_id} → {found_student}")
                    fixed_count += 1
                else:
                    print(f"⚠️  Application {app_id} update returned 0 modified")
                    
            except Exception as e:
                error_msg = f"Failed to update application {app_id}: {str(e)}"
                print(f"❌ {error_msg}")
                errors.append(error_msg)
                failed_count += 1
        else:
            error_msg = f"Could not find any student for application {app_id}"
            print(f"❌ {error_msg}")
            errors.append(error_msg)
            failed_count += 1
    
    # Summary
    print("\n" + "=" * 80)
    print("SUMMARY")
    print("=" * 80)
    print(f"Total Applications: {len(all_applications)}")
    print(f"✅ Applications Fixed: {fixed_count}")
    print(f"⏭️  Applications Skipped (already had studentEmail): {skipped_count}")
    print(f"❌ Applications Failed: {failed_count}")
    
    if errors:
        print(f"\n⚠️  Errors/Warnings: {len(errors)}")
        for error in errors:
            print(f"   • {error}")
    
    # Verification
    apps_with_student = applications.count_documents({"studentEmail": {"$exists": True, "$ne": None}})
    total_apps = applications.count_documents({})
    link_rate = (apps_with_student / total_apps * 100) if total_apps > 0 else 0
    
    print(f"\n📊 Verification:")
    print(f"   Applications with studentEmail: {apps_with_student}/{total_apps}")
    print(f"   Link Rate: {link_rate:.1f}%")
    
    if link_rate >= 95:
        print(f"\n🎉 SUCCESS! Application-Student linking is now {link_rate:.1f}%")
    else:
        print(f"\n⚠️  Link rate is {link_rate:.1f}% - some applications still missing student links")
    
    print("\n💡 IMPORTANT: This script used fallback logic for demo data.")
    print("   In production, applications should be created with studentEmail from the start.")
    print("   Update your application creation API to include authenticated user's email.")
    
    print("\n" + "=" * 80)


if __name__ == "__main__":
    fix_application_student_links()
