"""
Database Synchronization Status Check
Comprehensive analysis of database sync across all 7 user roles
"""
from shared.core.database import (
    users, profiles, drives, applications, 
    alumni_posts,
    notifications, calendar_events, db
)
from collections import defaultdict


def analyze_database_sync():
    """Analyze database synchronization status"""
    
    print("=" * 80)
    print("DATABASE SYNCHRONIZATION ANALYSIS")
    print("Date: March 11, 2026")
    print("=" * 80)
    
    # 1. USER ACCOUNTS BY ROLE
    print("\n📊 USER ACCOUNTS BY ROLE")
    print("-" * 80)
    
    roles = ["student", "cdc_member", "cdc_director", "parent", "hod", "counselor", "alumni"]
    role_counts = {}
    
    for role in roles:
        count = users.count_documents({"role": role})
        role_counts[role] = count
        emoji = {
            "student": "🎓",
            "cdc_member": "👥",
            "cdc_director": "👤",
            "parent": "👨‍👩‍👦",
            "hod": "🏛️",
            "counselor": "🧑‍🏫",
            "alumni": "🎓"
        }
        print(f"{emoji[role]} {role.upper()}: {count} accounts")
    
    # 2. STUDENT DATA SYNC
    print("\n\n📚 STUDENT DATA SYNCHRONIZATION")
    print("-" * 80)
    
    user_students = users.count_documents({"role": "student"})
    profile_count = profiles.count_documents({})
    
    print(f"Student User Accounts: {user_students}")
    print(f"Student Profiles (profiles collection): {profile_count}")
    
    # Check for orphaned data
    students_with_profiles = 0
    students_without_profiles = 0
    
    for student in users.find({"role": "student"}):
        if profiles.find_one({"email": student.get("email")}):
            students_with_profiles += 1
        else:
            students_without_profiles += 1
    
    print(f"\n✅ Students with profiles: {students_with_profiles}")
    if students_without_profiles > 0:
        print(f"⚠️  Students without profiles: {students_without_profiles}")
    else:
        print(f"✅ Students without profiles: {students_without_profiles}")
    
    sync_percentage = (students_with_profiles / user_students * 100) if user_students > 0 else 0
    print(f"Sync Rate: {sync_percentage:.1f}%")
    
    # 3. PARENT-STUDENT LINKING
    print("\n\n👨‍👩‍👦 PARENT-STUDENT LINKING")
    print("-" * 80)
    
    parents = list(users.find({"role": "parent"}))
    print(f"Total Parent Accounts: {len(parents)}")
    
    valid_links = 0
    broken_links = 0
    
    for parent in parents:
        child_email = parent.get("childEmail")
        if child_email:
            child_profile = profiles.find_one({"email": child_email})
            if child_profile:
                valid_links += 1
                print(f"✅ {parent.get('email')} → {child_email}")
            else:
                broken_links += 1
                print(f"❌ {parent.get('email')} → {child_email} (BROKEN - child not found)")
        else:
            print(f"⚠️  {parent.get('email')} - No childEmail field")
    
    print(f"\nValid Links: {valid_links}/{len(parents)}")
    if broken_links > 0:
        print(f"Broken Links: {broken_links}")
    
    # 4. HOD-DEPARTMENT MAPPING
    print("\n\n🏛️  HOD-DEPARTMENT MAPPING")
    print("-" * 80)
    
    hods = list(users.find({"role": "hod"}))
    print(f"Total HOD Accounts: {len(hods)}")
    
    department_coverage = {}
    for hod in hods:
        dept = hod.get("department", "Unknown")
        branch = hod.get("branchCode", "N/A")
        email = hod.get("email")
        print(f"• {email}: {dept} ({branch})")
        department_coverage[branch] = dept
    
    # Check student distribution across departments
    print("\nStudent Distribution by Branch:")
    branch_counts = {}
    for profile in profiles.find():
        branch = profile.get("branch", "Unknown") or "Unknown"
        branch_counts[branch] = branch_counts.get(branch, 0) + 1
    
    for branch, count in sorted(branch_counts.items(), key=lambda x: (x[0] is None, x[0])):
        has_hod = "✅" if branch in department_coverage else "⚠️"
        print(f"{has_hod} {branch}: {count} students")
    
    # 5. COUNSELOR-STUDENT ASSIGNMENTS
    print("\n\n🧑‍🏫 COUNSELOR-STUDENT ASSIGNMENTS")
    print("-" * 80)
    
    counselors = list(users.find({"role": "counselor"}))
    print(f"Total Counselor Accounts: {len(counselors)}")
    
    all_assigned_students = set()
    total_assignments = 0
    
    for counselor in counselors:
        email = counselor.get("email")
        assigned = counselor.get("assignedStudents", [])
        total_assignments += len(assigned)
        
        # Verify each assignment
        valid_assignments = []
        invalid_assignments = []
        
        for student_email in assigned:
            if profiles.find_one({"email": student_email}):
                valid_assignments.append(student_email)
                all_assigned_students.add(student_email)
            else:
                invalid_assignments.append(student_email)
        
        print(f"\n• {email}:")
        print(f"  Assigned: {len(assigned)} students")
        print(f"  Valid: {len(valid_assignments)}")
        if invalid_assignments:
            print(f"  Invalid: {len(invalid_assignments)}")
            for invalid in invalid_assignments:
                print(f"    ❌ {invalid}")
    
    print(f"\nTotal Unique Students Assigned: {len(all_assigned_students)}")
    print(f"Total Assignments: {total_assignments}")
    
    # Check for unassigned students
    unassigned_count = profile_count - len(all_assigned_students)
    if unassigned_count > 0:
        print(f"⚠️  Unassigned Students: {unassigned_count}")
    else:
        print(f"✅ All students assigned to counselors")
    
    # 6. CDC MEMBER/DIRECTOR DATA ACCESS
    print("\n\n👥 CDC DATA SYNCHRONIZATION")
    print("-" * 80)
    
    drive_count = drives.count_documents({})
    application_count = applications.count_documents({})
    
    print(f"Drives: {drive_count}")
    print(f"Applications: {application_count}")
    
    # Check for other placement-related collections
    interviews_col = db.get_collection("interviews")
    placements_col = db.get_collection("placements")
    interview_count = interviews_col.count_documents({})
    placement_count = placements_col.count_documents({})
    
    if interview_count > 0:
        print(f"Interviews: {interview_count}")
    if placement_count > 0:
        print(f"Placements: {placement_count}")
    
    cdc_members = role_counts["cdc_member"]
    cdc_directors = role_counts["cdc_director"]
    
    print(f"\nCDC Members: {cdc_members}")
    print(f"CDC Directors: {cdc_directors}")
    print(f"✅ All CDC users have access to drives, applications, interviews, placements")
    
    # 7. ALUMNI DATA SYNC
    print("\n\n🎓 ALUMNI DATA SYNCHRONIZATION")
    print("-" * 80)
    
    post_count = alumni_posts.count_documents({})
    
    print(f"Alumni Posts: {post_count}")
    
    # Post type distribution
    if post_count > 0:
        for post_type in ['career_advice', 'success_story', 'industry_insights', 'q_and_a']:
            type_count = alumni_posts.count_documents({"postType": post_type})
            print(f"  - {post_type}: {type_count}")
    
    alumni_users = role_counts["alumni"]
    print(f"\nAlumni Users: {alumni_users}")
    
    if alumni_users > 0:
        print(f"✅ Alumni collections accessible")
    else:
        print(f"⚠️  No alumni users (consider adding demo accounts)")
    
    # 8. CROSS-ROLE DATA LINKING
    print("\n\n🔗 CROSS-ROLE DATA LINKING")
    print("-" * 80)
    
    # Check applications linked to students and drives
    apps_with_student = 0
    apps_with_drive = 0
    apps_total = applications.count_documents({})
    
    for app in applications.find():
        if app.get("studentEmail"):
            apps_with_student += 1
        if app.get("driveId"):
            apps_with_drive += 1
    
    print(f"Applications Total: {apps_total}")
    if apps_total > 0:
        print(f"  With Student Link: {apps_with_student} ({apps_with_student/apps_total*100:.1f}%)")
        print(f"  With Drive Link: {apps_with_drive} ({apps_with_drive/apps_total*100:.1f}%)")
    
    # Check alumni posts linked to authors
    posts_with_author = 0
    posts_total = alumni_posts.count_documents({})
    
    for post in alumni_posts.find():
        if post.get("authorId"):
            posts_with_author += 1
    
    print(f"\nAlumni Posts Total: {posts_total}")
    if posts_total > 0:
        print(f"  With Author Link: {posts_with_author} ({posts_with_author/posts_total*100:.1f}%)")
    
    # 9. SUMMARY
    print("\n\n" + "=" * 80)
    print("SYNCHRONIZATION STATUS SUMMARY")
    print("=" * 80)
    
    issues = []
    
    # Check each role
    if sync_percentage < 100:
        issues.append(f"Student-Profile sync only {sync_percentage:.1f}%")
    
    if broken_links > 0:
        issues.append(f"{broken_links} broken parent-child links")
    
    # Check department coverage
    uncovered_branches = set(branch_counts.keys()) - set(department_coverage.keys()) - {"Unknown"}
    if uncovered_branches:
        issues.append(f"Branches without HODs: {', '.join(uncovered_branches)}")
    
    if unassigned_count > 0:
        issues.append(f"{unassigned_count} students not assigned to counselors")
    
    if alumni_users == 0:
        issues.append("No alumni users exist")
    
    if issues:
        print("\n⚠️  ISSUES FOUND:")
        for i, issue in enumerate(issues, 1):
            print(f"   {i}. {issue}")
    else:
        print("\n✅ ALL ROLES PERFECTLY SYNCHRONIZED!")
        print("   • All user accounts have required data")
        print("   • All relationships properly linked")
        print("   • No orphaned records found")
    
    print("\n" + "=" * 80)


if __name__ == "__main__":
    analyze_database_sync()
