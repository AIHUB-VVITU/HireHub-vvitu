# Run this in your backend
from shared.core.database import applications, drives
from bson import ObjectId

def migrate_existing_applications():
    """Add roundProgress to all existing applications"""
    
    # Get all applications
    all_apps = list(applications.find({}))
    
    print(f"Found {len(all_apps)} applications to migrate")
    
    updated_count = 0
    
    for app in all_apps:
        # Skip if already has roundProgress
        if app.get("roundProgress"):
            continue
            
        drive_id = app.get("driveId")
        if not drive_id:
            continue
            
        # Get the drive
        try:
            drive = drives.find_one({"_id": ObjectId(drive_id)})
        except:
            print(f"  ❌ Invalid driveId: {drive_id}")
            continue
            
        if not drive:
            print(f"  ❌ Drive not found: {drive_id}")
            continue
            
        # Get selection process
        selection_process = drive.get("selectionProcess", [])
        if isinstance(selection_process, str):
            selection_process = [
                stage.strip()
                for stage in selection_process.split("→")
                if stage.strip()
            ]
        
        # Default if empty
        if not selection_process:
            selection_process = ["Online Test", "Technical Interview", "HR Interview"]
        
        # Get current status
        current_status = app.get("status", "applied")
        normalized = current_status.lower()
        
        # Determine rounds based on status
        rounds_cleared = 0
        if normalized in ["shortlisted"]:
            rounds_cleared = 1
        elif normalized in ["interview", "interview_scheduled"]:
            rounds_cleared = 2
        elif normalized in ["selected"]:
            rounds_cleared = len(selection_process)
        elif normalized in ["rejected"]:
            rounds_cleared = len(selection_process) - 1
            # If rejected early, set to appropriate round
            if rounds_cleared < 0:
                rounds_cleared = 0
        
        # Build roundProgress
        round_progress = []
        for idx, round_name in enumerate(selection_process):
            if idx < rounds_cleared:
                result = "Cleared"
            elif idx == rounds_cleared:
                if normalized in ["selected"]:
                    result = "Selected"
                elif normalized in ["rejected"]:
                    result = "Rejected"
                else:
                    result = "Appeared"
            else:
                result = "Not Applied"
            
            round_progress.append({
                "roundIndex": idx,
                "roundName": round_name,
                "result": result
            })
        
        # Update the application
        applications.update_one(
            {"_id": app["_id"]},
            {"$set": {"roundProgress": round_progress}}
        )
        
        updated_count += 1
        print(f"  ✅ Updated: {app.get('studentName', 'Unknown')} - {drive.get('company', 'Unknown')} - Status: {current_status}")
    
    print(f"\n✅ Migration complete! Updated {updated_count} applications")

# Run it
if __name__ == "__main__":
    migrate_existing_applications()