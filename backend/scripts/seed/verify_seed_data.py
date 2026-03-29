"""
Verify Seeded Data
Checks that all seeded accounts were created successfully
"""
from shared.core.database import users, profiles


def verify_seeded_data():
    """Verify all seeded data is in database"""
    
    print("🔍 Verifying Seeded Data...\n")
    
    # Count users by role
    student_count = users.count_documents({"role": "student"})
    cdc_member_count = users.count_documents({"role": "cdc_member"})
    cdc_director_count = users.count_documents({"role": "cdc_director"})
    hod_count = users.count_documents({"role": "hod"})
    counselor_count = users.count_documents({"role": "counselor"})
    parent_count = users.count_documents({"role": "parent"})
    alumni_count = users.count_documents({"role": "alumni"})
    
    # Count profiles
    profile_count = profiles.count_documents({})
    
    print("📊 User Accounts by Role:")
    print(f"   🎓 Students: {student_count}")
    print(f"   👥 CDC Members: {cdc_member_count}")
    print(f"   👤 CDC Directors: {cdc_director_count}")
    print(f"   🏛️  HODs: {hod_count}")
    print(f"   🧑‍🏫 Counselors: {counselor_count}")
    print(f"   👨‍👩‍👦 Parents: {parent_count}")
    print(f"   🎓 Alumni: {alumni_count}")
    print(f"\n📝 Student Profiles: {profile_count}\n")
    
    # Verify HODs
    print("🏛️  HOD Accounts:")
    hods = users.find({"role": "hod"})
    for hod in hods:
        print(f"   • {hod.get('email')} - {hod.get('department')} ({hod.get('branchCode', 'N/A')})")
    
    # Verify Counselors
    print("\n🧑‍🏫 Counselor Accounts:")
    counselors = users.find({"role": "counselor"})
    for counselor in counselors:
        assigned = counselor.get('assignedStudents', [])
        print(f"   • {counselor.get('email')} - {len(assigned)} students assigned")
    
    # Verify Parents
    print("\n👨‍👩‍👦 Parent Accounts:")
    parents = users.find({"role": "parent"})
    for parent in parents:
        child = parent.get('childEmail', 'N/A')
        print(f"   • {parent.get('email')} → {child}")
    
    # Check for any issues
    print("\n✅ Verification Complete!")
    
    # Recommendations
    if hod_count < 5:
        print("⚠️  Warning: Less than 5 HODs. Consider adding more departments.")
    if counselor_count < 3:
        print("⚠️  Warning: Less than 3 counselors. Consider adding more.")
    if parent_count < 10:
        print("⚠️  Warning: Less than 10 parents. Some students may not have parent accounts.")
    
    if hod_count >= 5 and counselor_count >= 3 and parent_count >= 10:
        print("\n🎉 All role accounts properly seeded for comprehensive testing!")


if __name__ == "__main__":
    verify_seeded_data()
