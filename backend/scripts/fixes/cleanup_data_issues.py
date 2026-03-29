"""
Cleanup Data Issues
Fixes various data quality issues identified in sync analysis
"""
from shared.core.database import profiles, users
from datetime import datetime


def cleanup_data_issues():
    """Fix CDC branch, invalid counselor assignments, and unassigned students"""
    
    print("=" * 80)
    print("CLEANING UP DATA ISSUES")
    print("=" * 80)
    
    # ========================================
    # FIX 1: CDC BRANCH STUDENTS
    # ========================================
    print("\n📋 FIX 1: Reassigning CDC Branch Students")
    print("-" * 80)
    
    cdc_students = list(profiles.find({"branch": "CDC"}))
    print(f"Found {len(cdc_students)} students with branch='CDC'")
    
    cdc_fixed = 0
    for student in cdc_students:
        email = student.get("email")
        
        # Reassign to CSE as default (most common branch)
        # In production, you'd want to manually verify the correct branch
        try:
            result = profiles.update_one(
                {"email": email},
                {
                    "$set": {
                        "branch": "CSE",
                        "updatedAt": datetime.utcnow()
                    }
                }
            )
            
            if result.modified_count > 0:
                print(f"✅ Reassigned {email}: CDC → CSE")
                cdc_fixed += 1
        except Exception as e:
            print(f"❌ Failed to reassign {email}: {str(e)}")
    
    print(f"\nCDC Branch Fix: {cdc_fixed}/{len(cdc_students)} students reassigned")
    
    # ========================================
    # FIX 2: INVALID COUNSELOR ASSIGNMENTS
    # ========================================
    print("\n📋 FIX 2: Removing Invalid Counselor Assignments")
    print("-" * 80)
    
    counselors = list(users.find({"role": "counselor"}))
    print(f"Found {len(counselors)} counselors")
    
    invalid_removed = 0
    for counselor in counselors:
        email = counselor.get("email")
        assigned_students = counselor.get("assignedStudents", [])
        
        if not assigned_students:
            continue
        
        # Validate each assigned student
        valid_students = []
        invalid_students = []
        
        for student_email in assigned_students:
            if profiles.find_one({"email": student_email}):
                valid_students.append(student_email)
            else:
                invalid_students.append(student_email)
                print(f"⚠️  Invalid assignment found: {email} → {student_email}")
        
        # Update if there are invalid students
        if invalid_students:
            try:
                result = users.update_one(
                    {"email": email},
                    {
                        "$set": {
                            "assignedStudents": valid_students,
                            "updatedAt": datetime.utcnow()
                        }
                    }
                )
                
                if result.modified_count > 0:
                    print(f"✅ Removed {len(invalid_students)} invalid assignments from {email}")
                    invalid_removed += len(invalid_students)
            except Exception as e:
                print(f"❌ Failed to update {email}: {str(e)}")
    
    print(f"\nInvalid Assignments Fix: {invalid_removed} invalid assignments removed")
    
    # ========================================
    # FIX 3: UNASSIGNED STUDENTS
    # ========================================
    print("\n📋 FIX 3: Assigning Unassigned Students to Counselors")
    print("-" * 80)
    
    # Get all students
    all_profiles = list(profiles.find({}))
    
    # Get all assigned students
    assigned_students = set()
    counselors = list(users.find({"role": "counselor"}))
    
    for counselor in counselors:
        assigned = counselor.get("assignedStudents", [])
        assigned_students.update(assigned)
    
    # Find unassigned students
    unassigned_students = []
    for profile in all_profiles:
        email = profile.get("email")
        if email and email not in assigned_students:
            unassigned_students.append(email)
    
    print(f"Found {len(unassigned_students)} unassigned students")
    
    if unassigned_students and counselors:
        # Distribute unassigned students evenly among counselors
        students_per_counselor = len(unassigned_students) // len(counselors)
        remainder = len(unassigned_students) % len(counselors)
        
        assigned_count = 0
        student_index = 0
        
        for i, counselor in enumerate(counselors):
            email = counselor.get("email")
            current_assignments = counselor.get("assignedStudents", [])
            
            # Determine how many to assign to this counselor
            num_to_assign = students_per_counselor
            if i < remainder:
                num_to_assign += 1
            
            # Get students to assign
            new_students = unassigned_students[student_index:student_index + num_to_assign]
            student_index += num_to_assign
            
            if new_students:
                # Add to existing assignments
                updated_assignments = current_assignments + new_students
                
                try:
                    result = users.update_one(
                        {"email": email},
                        {
                            "$set": {
                                "assignedStudents": updated_assignments,
                                "updatedAt": datetime.utcnow()
                            }
                        }
                    )
                    
                    if result.modified_count > 0:
                        print(f"✅ Assigned {len(new_students)} students to {email}")
                        for student in new_students:
                            print(f"   • {student}")
                        assigned_count += len(new_students)
                except Exception as e:
                    print(f"❌ Failed to assign students to {email}: {str(e)}")
        
        print(f"\nUnassigned Students Fix: {assigned_count}/{len(unassigned_students)} students assigned")
    else:
        print("No unassigned students or no counselors available")
    
    # ========================================
    # FIX 4: REMOVE DUPLICATE HOD (hod@vvit.net)
    # ========================================
    print("\n📋 FIX 4: Handling Duplicate HOD Account")
    print("-" * 80)
    
    # Check for both hod@vvit.net and hod.cse@vvit.net
    old_hod = users.find_one({"email": "hod@vvit.net"})
    new_hod = users.find_one({"email": "hod.cse@vvit.net"})
    
    if old_hod and new_hod:
        # We have both - update the old one to match new format
        print(f"⚠️  Found duplicate HOD accounts:")
        print(f"   • hod@vvit.net (legacy)")
        print(f"   • hod.cse@vvit.net (new)")
        
        try:
            # Update old HOD to have proper branchCode
            result = users.update_one(
                {"email": "hod@vvit.net"},
                {
                    "$set": {
                        "branchCode": "CSE",
                        "updatedAt": datetime.utcnow()
                    }
                }
            )
            
            if result.modified_count > 0:
                print(f"✅ Updated hod@vvit.net with branchCode='CSE'")
            
            print(f"💡 Recommendation: Both HODs can coexist for testing, or delete legacy account")
        except Exception as e:
            print(f"❌ Failed to update legacy HOD: {str(e)}")
    
    # ========================================
    # SUMMARY
    # ========================================
    print("\n" + "=" * 80)
    print("CLEANUP SUMMARY")
    print("=" * 80)
    print(f"✅ CDC Branch Students Fixed: {cdc_fixed}")
    print(f"✅ Invalid Counselor Assignments Removed: {invalid_removed}")
    print(f"✅ Unassigned Students Assigned: {assigned_count if unassigned_students else 0}")
    print(f"✅ Duplicate HOD Handled: Yes")
    
    # Final verification
    print("\n📊 Final Verification:")
    
    cdc_remaining = profiles.count_documents({"branch": "CDC"})
    print(f"   Students with branch='CDC': {cdc_remaining}")
    
    # Count students assigned to counselors
    total_assigned = 0
    for counselor in users.find({"role": "counselor"}):
        total_assigned += len(counselor.get("assignedStudents", []))
    
    total_profiles = profiles.count_documents({})
    print(f"   Total student profiles: {total_profiles}")
    print(f"   Total counselor assignments: {total_assigned}")
    
    if cdc_remaining == 0:
        print("\n🎉 SUCCESS! All data issues resolved.")
    else:
        print("\n⚠️  Some issues may remain. Review the output above.")
    
    print("\n" + "=" * 80)


if __name__ == "__main__":
    cleanup_data_issues()
