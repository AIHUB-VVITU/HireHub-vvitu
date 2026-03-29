"""
Quick diagnostic script to check drives in Pending Approval status
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.database import drives

def check_pending_drives():
    print("=" * 80)
    print("CHECKING DRIVES IN DATABASE")
    print("=" * 80)
    
    # Count total drives
    total_drives = drives.count_documents({})
    print(f"\n📊 Total drives in database: {total_drives}")
    
    # Count by status
    print("\n📋 Drives by Status:")
    statuses = ["Active", "Pending Approval", "Closed", "Draft", "Rejected"]
    for status in statuses:
        count = drives.count_documents({"status": status})
        print(f"   {status}: {count}")
    
    # Show all statuses in database
    print("\n🔍 All unique statuses in database:")
    all_statuses = drives.distinct("status")
    for status in all_statuses:
        count = drives.count_documents({"status": status})
        print(f"   '{status}': {count}")
    
    # Show pending approval drives details
    print("\n" + "=" * 80)
    print("PENDING APPROVAL DRIVES DETAILS")
    print("=" * 80)
    
    pending_drives = list(drives.find({"status": "Pending Approval"}))
    
    if pending_drives:
        for idx, drive in enumerate(pending_drives, 1):
            print(f"\n🔔 Drive #{idx}:")
            print(f"   ID: {drive.get('_id')}")
            print(f"   Company: {drive.get('company')}")
            print(f"   Role: {drive.get('role')}")
            print(f"   Status: '{drive.get('status')}'")
            print(f"   Created By: {drive.get('createdBy')}")
            print(f"   Created At: {drive.get('createdAt')}")
    else:
        print("\n❌ No drives with status 'Pending Approval' found")
        
        # Check for similar status strings
        print("\n🔎 Checking for similar status values...")
        all_drives = list(drives.find({}, {"status": 1, "company": 1, "role": 1}))
        for drive in all_drives:
            status = drive.get('status', '')
            if 'pending' in status.lower() or 'approval' in status.lower():
                print(f"   Found: '{status}' - {drive.get('company')} - {drive.get('role')}")
    
    print("\n" + "=" * 80)

if __name__ == "__main__":
    check_pending_drives()
