"""
Fix lowercase status values in drives collection
Converts 'pending approval' -> 'Pending Approval', 'active' -> 'Active', etc.
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.database import drives

def capitalize_status(status):
    """Capitalize status values properly"""
    if not status:
        return "Active"
    
    # Handle common statuses
    status_map = {
        "active": "Active",
        "pending approval": "Pending Approval",
        "closed": "Closed",
        "draft": "Draft",
        "rejected": "Rejected",
        "expired": "Expired"
    }
    
    # Return mapped value or title case
    return status_map.get(status.lower(), status.title())

def fix_status_capitalization():
    print("=" * 80)
    print("FIXING STATUS CAPITALIZATION IN DRIVES")
    print("=" * 80)
    
    # Find all drives with lowercase or mixed case statuses
    all_drives = list(drives.find({}))
    
    fixed_count = 0
    
    for drive in all_drives:
        old_status = drive.get("status")
        if not old_status:
            # Set default status if missing
            new_status = "Active"
            drives.update_one(
                {"_id": drive["_id"]},
                {"$set": {"status": new_status}}
            )
            print(f"✅ Fixed drive {drive.get('company', 'Unknown')}: None -> {new_status}")
            fixed_count += 1
        elif old_status != capitalize_status(old_status):
            # Fix capitalization
            new_status = capitalize_status(old_status)
            drives.update_one(
                {"_id": drive["_id"]},
                {"$set": {"status": new_status}}
            )
            print(f"✅ Fixed drive {drive.get('company', 'Unknown')}: '{old_status}' -> '{new_status}'")
            fixed_count += 1
    
    print(f"\n📊 Total drives fixed: {fixed_count}")
    
    # Show updated status counts
    print("\n📋 Updated Status Distribution:")
    statuses = ["Active", "Pending Approval", "Closed", "Draft", "Rejected"]
    for status in statuses:
        count = drives.count_documents({"status": status})
        if count > 0:
            print(f"   {status}: {count}")
    
    print("\n" + "=" * 80)
    print("✨ STATUS CAPITALIZATION FIX COMPLETE!")
    print("=" * 80)

if __name__ == "__main__":
    fix_status_capitalization()
