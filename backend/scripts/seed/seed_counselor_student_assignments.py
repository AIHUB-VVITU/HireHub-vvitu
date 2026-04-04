"""
Seed additional student profiles and assign them to a counselor.

Goal:
- Ensure the target counselor has at least `target_assigned_count` students assigned.
- Create missing student users/profiles if the DB does not have enough students.
"""

from datetime import datetime
import bcrypt

from shared.core.database import users, profiles


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def get_target_counselor(preferred_email: str = "counselor@vvit.net"):
    counselor = users.find_one({"email": preferred_email, "role": "counselor"})
    if counselor:
        return counselor

    return users.find_one({"role": "counselor"})


def create_missing_students(needed_count: int):
    if needed_count <= 0:
        return []

    created_emails = []
    default_password = hash_password("password123")

    branches = ["CSE", "ECE", "IT", "EEE"]

    # Start from high index to avoid colliding with existing seeded records.
    start_index = 200
    generated = 0
    probe = 0

    while generated < needed_count:
        idx = start_index + probe
        probe += 1
        email = f"counselor.student{idx}@vvit.net"
        roll_number = f"21CS{idx:03d}"

        if users.find_one({"email": email}) or profiles.find_one({"email": email}):
            continue

        first_name = f"Student{idx}"
        last_name = "Demo"
        branch = branches[generated % len(branches)]

        user_doc = {
            "firstName": first_name,
            "lastName": last_name,
            "name": f"{first_name} {last_name}",
            "email": email,
            "phone": f"90000{idx:05d}"[-10:],
            "rollNumber": roll_number,
            "branch": branch,
            "password": default_password,
            "role": "student",
            "isActive": True,
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
        }
        user_insert = users.insert_one(user_doc)

        profile_doc = {
            "userId": user_insert.inserted_id,
            "email": email,
            "firstName": first_name,
            "lastName": last_name,
            "rollNumber": roll_number,
            "rollno": roll_number,
            "branch": branch,
            "batch": "2026",
            "currentYear": "4th Year",
            "cgpa": round(7.2 + (generated % 25) * 0.09, 2),
            "placementStatus": "Active",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
        }
        profiles.insert_one(profile_doc)

        created_emails.append(email)
        generated += 1

    return created_emails


def assign_students_to_counselor(target_assigned_count: int = 10):
    counselor = get_target_counselor()
    if not counselor:
        print("[ERROR] No counselor account found. Create a counselor user first.")
        return

    counselor_id = str(counselor.get("_id"))
    counselor_email = counselor.get("email")

    print(f"[INFO] Target counselor: {counselor.get('name', counselor_email)} ({counselor_email})")

    assigned_students = counselor.get("assignedStudents")
    assigned_students = assigned_students if isinstance(assigned_students, list) else []
    assigned_set = {str(e).strip().lower() for e in assigned_students if str(e).strip()}

    # Count only real student profiles already mapped to this counselor.
    existing_mapped_profiles = list(
        profiles.find(
            {
                "$or": [
                    {"counselorId": counselor_id},
                    {"counselorEmail": counselor_email},
                    {"email": {"$in": sorted(list(assigned_set))}},
                ]
            }
        )
    )
    existing_profile_emails = {
        str(p.get("email", "")).strip().lower()
        for p in existing_mapped_profiles
        if str(p.get("email", "")).strip()
    }

    current_assigned_count = len(existing_profile_emails)
    print(f"[INFO] Currently assigned profile count: {current_assigned_count}")

    needed = max(0, target_assigned_count - current_assigned_count)

    # Gather candidate profiles not yet assigned to the counselor.
    all_profiles = list(profiles.find({}))
    candidate_profiles = [
        p for p in all_profiles
        if str(p.get("email", "")).strip().lower() not in assigned_set
    ]

    if len(candidate_profiles) < needed:
        to_create = needed - len(candidate_profiles)
        created = create_missing_students(to_create)
        print(f"[INFO] Created {len(created)} additional student profiles")

        # Refresh candidates after creating profiles.
        all_profiles = list(profiles.find({}))
        candidate_profiles = [
            p for p in all_profiles
            if str(p.get("email", "")).strip().lower() not in assigned_set
        ]

    selected = candidate_profiles[:needed]

    newly_assigned_emails = []
    for student in selected:
        student_email = str(student.get("email", "")).strip().lower()
        if not student_email:
            continue

        profiles.update_one(
            {"_id": student["_id"]},
            {
                "$set": {
                    "counselorId": counselor_id,
                    "counselorEmail": counselor_email,
                    "updatedAt": datetime.utcnow(),
                }
            },
        )

        newly_assigned_emails.append(student_email)
        assigned_set.add(student_email)

    # Persist only valid profile emails as assignedStudents for consistency.
    valid_assigned_emails = sorted(
        {
            str(p.get("email", "")).strip().lower()
            for p in profiles.find({"counselorId": counselor_id})
            if str(p.get("email", "")).strip()
        }
    )

    users.update_one(
        {"_id": counselor["_id"]},
        {"$set": {"assignedStudents": valid_assigned_emails, "updatedAt": datetime.utcnow()}},
    )

    final_count = len(valid_assigned_emails)

    print(f"[SUCCESS] Newly assigned students: {len(newly_assigned_emails)}")
    if newly_assigned_emails:
        for email in newly_assigned_emails:
            print(f"  - {email}")

    print(f"[SUCCESS] Final assigned count for counselor: {final_count}")


if __name__ == "__main__":
    print("\n=== Seed Counselor Student Assignments ===")
    assign_students_to_counselor(target_assigned_count=10)
