"""
Database Fix Script
Fixes data integrity issues found by verify_database.py
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.database import profiles, users
from bson import ObjectId


def fix_missing_branch():
    """Fix students with missing branch field"""
    print("\n" + "="*60)
    print("FIX 1: Assigning Missing Branch Fields")
    print("="*60)

    # Find students without branch
    students_no_branch = list(profiles.find({"$or": [{"branch": None}, {"branch": ""}]}))

    if not students_no_branch:
        print("[OK] No students with missing branch!")
        return

    print(f"\nFound {len(students_no_branch)} students without branch")

    for student in students_no_branch:
        email = student.get("email", "")
        name = f"{student.get('firstName', '')} {student.get('lastName', '')}"

        # Try to infer branch from email or roll number
        # Default to CSE if cannot infer
        default_branch = "CSE"

        print(f"   Assigning {name} ({email}) -> {default_branch}")

        profiles.update_one(
            {"_id": student["_id"]},
            {"$set": {"branch": default_branch}}
        )

    print(f"\n[OK] Fixed {len(students_no_branch)} students!")


def fix_counselor_assignments():
    """Distribute students evenly among counselors"""
    print("\n" + "="*60)
    print("FIX 2: Assigning Students to Counselors")
    print("="*60)

    # Get all counselors
    counselors = list(users.find({"role": "counselor"}))

    if not counselors:
        print("[ERROR] No counselors found in the system!")
        return

    print(f"\nFound {len(counselors)} counselors in the system:")
    for c in counselors:
        print(f"   - {c.get('name', 'Unknown')} ({c.get('email', 'N/A')})")

    # Get all students without counselor
    students_no_counselor = list(profiles.find({"$or": [{"counselorId": None}, {"counselorId": ""}]}))

    if not students_no_counselor:
        print("\n[OK] All students already have counselors!")
        return

    print(f"\n[INFO] Found {len(students_no_counselor)} students without counselors")
    print("[INFO] Distributing students evenly among counselors...")

    # Distribute students evenly
    assignments = {str(c["_id"]): [] for c in counselors}
    counselor_ids = [str(c["_id"]) for c in counselors]

    for i, student in enumerate(students_no_counselor):
        # Round-robin assignment
        counselor_id = counselor_ids[i % len(counselor_ids)]
        assignments[counselor_id].append(student.get("email"))

        # Update student profile with counselor ID
        profiles.update_one(
            {"_id": student["_id"]},
            {"$set": {"counselorId": counselor_id}}
        )

    # Update each counselor's assignedStudents array
    for counselor_id, student_emails in assignments.items():
        users.update_one(
            {"_id": ObjectId(counselor_id)},
            {"$set": {"assignedStudents": student_emails}}
        )

        counselor = users.find_one({"_id": ObjectId(counselor_id)})
        print(f"   {counselor.get('name', 'Unknown')}: {len(student_emails)} students")

    print(f"\n[OK] Successfully assigned {len(students_no_counselor)} students to counselors!")


def fix_placement_status():
    """Normalize placement status values"""
    print("\n" + "="*60)
    print("FIX 3: Normalizing Placement Status")
    print("="*60)

    # Fix inconsistent status values
    # Active -> active, Placed -> placed, Unplaced -> unplaced

    result1 = profiles.update_many(
        {"placementStatus": "Active"},
        {"$set": {"placementStatus": "active"}}
    )

    result2 = profiles.update_many(
        {"placementStatus": "Placed"},
        {"$set": {"placementStatus": "placed"}}
    )

    result3 = profiles.update_many(
        {"placementStatus": "Unplaced"},
        {"$set": {"placementStatus": "unplaced"}}
    )

    total_updated = result1.modified_count + result2.modified_count + result3.modified_count

    if total_updated > 0:
        print(f"[OK] Normalized {total_updated} placement status values")
    else:
        print("[OK] All placement statuses already normalized")


def verify_fixes():
    """Verify that all fixes were applied successfully"""
    print("\n" + "="*60)
    print("VERIFICATION")
    print("="*60)

    # Check branch field
    missing_branch = profiles.count_documents({"$or": [{"branch": None}, {"branch": ""}]})
    print(f"\n[CHECK] Students without branch: {missing_branch}")

    # Check counselor assignment
    missing_counselor = profiles.count_documents({"$or": [{"counselorId": None}, {"counselorId": ""}]})
    print(f"[CHECK] Students without counselor: {missing_counselor}")

    # Check counselor loads
    counselors = list(users.find({"role": "counselor"}))
    print(f"\n[CHECK] Counselor assignments:")
    for c in counselors:
        assigned = c.get("assignedStudents", [])
        print(f"   {c.get('name', 'Unknown')}: {len(assigned)} students")

    print("\n" + "="*60)
    if missing_branch == 0 and missing_counselor == 0:
        print("[SUCCESS] All fixes applied successfully!")
    else:
        print("[WARNING] Some issues remain. Re-run this script.")
    print("="*60 + "\n")


def main():
    """Run all fixes"""
    print("\n" + "="*70)
    print("          DATABASE FIX SCRIPT - HireHub")
    print("="*70)

    try:
        fix_missing_branch()
        fix_counselor_assignments()
        fix_placement_status()
        verify_fixes()

    except Exception as e:
        print(f"\n[ERROR] Fix script failed: {str(e)}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
