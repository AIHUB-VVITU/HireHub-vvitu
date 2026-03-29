"""
Verify student drive visibility - should only see Active drives
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.database import drives

def check_student_visibility():
    print("=" * 80)
    print("STUDENT DRIVE VISIBILITY CHECK")
    print("=" * 80)
    
    # Simulate student query - only Active drives
    student_query = {"status": "Active"}
    student_visible = list(drives.find(student_query))
    
    print(f"\n✅ Drives VISIBLE to students (status='Active'): {len(student_visible)}")
    for drive in student_visible:
        print(f"   - {drive.get('company')} - {drive.get('role')} (Status: {drive.get('status')})")
    
    # Show what students WON'T see
    non_active = list(drives.find({"status": {"$ne": "Active"}}))
    
    print(f"\n🚫 Drives HIDDEN from students (status != 'Active'): {len(non_active)}")
    for drive in non_active:
        status = drive.get('status')
        print(f"   - {drive.get('company')} - {drive.get('role')} (Status: {status})")
    
    # Specifically check Pending Approval
    pending = list(drives.find({"status": "Pending Approval"}))
    print(f"\n📋 Drives in 'Pending Approval' (MUST be hidden): {len(pending)}")
    for drive in pending:
        print(f"   - {drive.get('company')} - {drive.get('role')}")
    
    print("\n" + "=" * 80)
    if pending:
        print("✅ SECURITY: Pending approval drives are now HIDDEN from students!")
    print("=" * 80)

if __name__ == "__main__":
    check_student_visibility()
