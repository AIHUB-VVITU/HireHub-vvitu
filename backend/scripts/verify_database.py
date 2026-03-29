"""
Database Verification Script
Checks for data integrity issues in the profiles collection
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.database import profiles, users
from collections import Counter


def verify_database():
    """Run comprehensive database verification checks"""

    print("\n" + "="*60)
    print("DATABASE VERIFICATION REPORT")
    print("="*60 + "\n")

    # Get all profiles
    all_profiles = list(profiles.find({}))
    total_profiles = len(all_profiles)

    print(f"Total Student Profiles: {total_profiles}\n")

    # ============================================
    # CHECK 1: Missing Branch Field
    # ============================================
    print("-" * 60)
    print("CHECK 1: Branch Field Verification")
    print("-" * 60)

    missing_branch = [p for p in all_profiles if not p.get("branch")]
    empty_branch = [p for p in all_profiles if p.get("branch") == ""]
    has_branch = [p for p in all_profiles if p.get("branch") and p.get("branch") != ""]

    print(f"[OK] Students with valid branch: {len(has_branch)}")
    print(f"[WARN] Students with missing branch: {len(missing_branch)}")
    print(f"[WARN] Students with empty branch: {len(empty_branch)}")

    if missing_branch or empty_branch:
        print("\n[WARNING] Students without branch field:")
        for p in (missing_branch + empty_branch)[:10]:  # Show first 10
            print(f"   - {p.get('firstName', 'N/A')} {p.get('lastName', 'N/A')} ({p.get('email', 'N/A')})")
        if len(missing_branch + empty_branch) > 10:
            print(f"   ... and {len(missing_branch + empty_branch) - 10} more")
    else:
        print("[OK] All students have valid branch field!\n")

    # ============================================
    # CHECK 2: Branch Distribution
    # ============================================
    print("\n" + "-" * 60)
    print("CHECK 2: Branch Distribution")
    print("-" * 60)

    branches = [p.get("branch") for p in all_profiles if p.get("branch")]
    branch_counts = Counter(branches)

    print("\nDepartment-wise student count:")
    for branch, count in sorted(branch_counts.items()):
        print(f"   {branch}: {count} students")

    # ============================================
    # CHECK 3: Missing Counselor Assignment
    # ============================================
    print("\n" + "-" * 60)
    print("CHECK 3: Counselor Assignment Verification")
    print("-" * 60)

    missing_counselor = [p for p in all_profiles if not p.get("counselorId")]
    has_counselor = [p for p in all_profiles if p.get("counselorId")]

    print(f"[OK] Students with assigned counselor: {len(has_counselor)}")
    print(f"[WARN] Students without counselor: {len(missing_counselor)}")

    if missing_counselor:
        print("\n[WARNING] Students without counselor assignment:")
        for p in missing_counselor[:10]:
            print(f"   - {p.get('firstName', 'N/A')} {p.get('lastName', 'N/A')} ({p.get('email', 'N/A')}) - {p.get('branch', 'No Branch')}")
        if len(missing_counselor) > 10:
            print(f"   ... and {len(missing_counselor) - 10} more")
    else:
        print("[OK] All students have assigned counselors!\n")

    # ============================================
    # CHECK 4: Invalid Counselor IDs
    # ============================================
    print("\n" + "-" * 60)
    print("CHECK 4: Valid Counselor ID Check")
    print("-" * 60)

    invalid_counselors = []
    for p in has_counselor:
        counselor_id = p.get("counselorId")
        if counselor_id:
            from bson import ObjectId
            try:
                # Check if counselor exists
                counselor = users.find_one({"_id": ObjectId(counselor_id), "role": "counselor"})
                if not counselor:
                    invalid_counselors.append(p)
            except:
                invalid_counselors.append(p)

    print(f"[OK] Students with valid counselor IDs: {len(has_counselor) - len(invalid_counselors)}")
    print(f"[WARN] Students with invalid counselor IDs: {len(invalid_counselors)}")

    if invalid_counselors:
        print("\n[WARNING] Students with invalid/deleted counselor IDs:")
        for p in invalid_counselors[:5]:
            print(f"   - {p.get('firstName', 'N/A')} {p.get('lastName', 'N/A')} - Counselor ID: {p.get('counselorId')}")

    # ============================================
    # CHECK 5: Placement Status
    # ============================================
    print("\n" + "-" * 60)
    print("CHECK 5: Placement Status Distribution")
    print("-" * 60)

    placement_statuses = [p.get("placementStatus", "unknown") for p in all_profiles]
    status_counts = Counter(placement_statuses)

    print("\nPlacement status breakdown:")
    for status, count in sorted(status_counts.items()):
        percentage = (count / total_profiles * 100) if total_profiles > 0 else 0
        print(f"   {status}: {count} students ({percentage:.1f}%)")

    # ============================================
    # CHECK 6: Counselor Workload Distribution
    # ============================================
    print("\n" + "-" * 60)
    print("CHECK 6: Counselor Workload Distribution")
    print("-" * 60)

    counselor_ids = [p.get("counselorId") for p in all_profiles if p.get("counselorId")]
    counselor_counts = Counter(counselor_ids)

    all_counselors = list(users.find({"role": "counselor"}))
    print(f"\nTotal Counselors in system: {len(all_counselors)}")
    print(f"Counselors with assigned students: {len(counselor_counts)}")

    if counselor_counts:
        print("\nStudents per counselor:")
        for counselor_id, count in sorted(counselor_counts.items(), key=lambda x: x[1], reverse=True):
            try:
                from bson import ObjectId
                counselor = users.find_one({"_id": ObjectId(counselor_id)})
                name = counselor.get("name", "Unknown") if counselor else "Unknown"
                print(f"   {name}: {count} students")
            except:
                print(f"   Invalid ID ({counselor_id}): {count} students")

    # ============================================
    # SUMMARY
    # ============================================
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)

    issues_found = []

    if missing_branch or empty_branch:
        issues_found.append(f"[ERROR] {len(missing_branch + empty_branch)} students missing branch field")

    if missing_counselor:
        issues_found.append(f"[WARNING] {len(missing_counselor)} students without counselor assignment")

    if invalid_counselors:
        issues_found.append(f"[ERROR] {len(invalid_counselors)} students with invalid counselor IDs")

    if issues_found:
        print("\n[WARNING] ISSUES DETECTED:\n")
        for issue in issues_found:
            print(f"   {issue}")
        print("\n[INFO] Recommendation: Run fix scripts to resolve these issues")
    else:
        print("\n[OK] NO CRITICAL ISSUES FOUND!")
        print("   Database integrity looks good!")

    print("\n" + "="*60)
    print("Verification Complete")
    print("="*60 + "\n")


if __name__ == "__main__":
    verify_database()
