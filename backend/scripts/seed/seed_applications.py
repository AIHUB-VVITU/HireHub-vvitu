from datetime import datetime, timedelta

from shared.core.database import applications, drives, profiles

SEEDED_BY = "seed_sample_applications_v2"


def _is_eligible(student: dict, criteria: dict) -> bool:
    branch = student.get("branch")
    cgpa = float(student.get("cgpa") or 0)
    backlogs = int(student.get("activeBacklogs") or 0)
    year = student.get("year")
    current_year = student.get("currentYear")

    allowed_branches = criteria.get("branches") or []
    allowed_years = criteria.get("year") or []
    min_cgpa = float(criteria.get("minCGPA") or 0)
    max_backlogs = criteria.get("maxActiveBacklogs", criteria.get("maxBacklogs", 99))

    if allowed_branches and branch not in allowed_branches:
        return False
    if cgpa < min_cgpa:
        return False
    if backlogs > int(max_backlogs):
        return False
    if allowed_years and year not in allowed_years and current_year not in allowed_years:
        return False

    return True


def _pick_status_for_rank(rank_index: int, rounds_count: int) -> tuple[str, int | None]:
    """
    Returns overall status and rejected round index (if rejected).
    Pattern is deterministic for stable demo data.
    """
    pattern = rank_index % 6
    if pattern == 0:
        return "selected", None
    if pattern == 1:
        return ("interview", None) if rounds_count > 2 else ("shortlisted", None)
    if pattern == 2:
        return "shortlisted", None
    if pattern == 3:
        return "rejected", min(1, max(0, rounds_count - 1))
    if pattern == 4:
        return "applied", None
    return "withdrawn", None


def _build_round_progress(selection_process: list[str], status: str, rejected_round_idx: int | None) -> list[dict]:
    progress = []

    if not selection_process:
        return progress

    if status == "applied":
        progress.append({
            "roundIndex": 0,
            "roundName": selection_process[0],
            "result": "appeared"
        })
        return progress

    if status == "withdrawn":
        progress.append({
            "roundIndex": 0,
            "roundName": selection_process[0],
            "result": "withdrawn"
        })
        return progress

    if status == "shortlisted":
        progress.append({
            "roundIndex": 0,
            "roundName": selection_process[0],
            "result": "cleared"
        })
        return progress

    if status == "interview":
        first_rounds = min(2, len(selection_process))
        for idx in range(first_rounds):
            progress.append({
                "roundIndex": idx,
                "roundName": selection_process[idx],
                "result": "cleared" if idx < first_rounds - 1 else "appeared"
            })
        return progress

    if status == "rejected":
        reject_idx = rejected_round_idx if rejected_round_idx is not None else 0
        for idx in range(0, min(reject_idx + 1, len(selection_process))):
            progress.append({
                "roundIndex": idx,
                "roundName": selection_process[idx],
                "result": "rejected" if idx == reject_idx else "cleared"
            })
        return progress

    if status == "selected":
        for idx, round_name in enumerate(selection_process):
            progress.append({
                "roundIndex": idx,
                "roundName": round_name,
                "result": "selected" if idx == len(selection_process) - 1 else "cleared"
            })
        return progress

    return progress


def _next_step(selection_process: list[str], status: str) -> dict | None:
    if not selection_process:
        return None

    if status == "applied" and len(selection_process) >= 1:
        return {"title": selection_process[0], "date": datetime.utcnow() + timedelta(days=2)}
    if status == "shortlisted" and len(selection_process) >= 2:
        return {"title": selection_process[1], "date": datetime.utcnow() + timedelta(days=4)}
    if status == "interview" and len(selection_process) >= 3:
        return {"title": selection_process[2], "date": datetime.utcnow() + timedelta(days=6)}
    return None


def seed_sample_applications():
    """
    Seed deterministic applications mapped to drive eligibility and rounds.
    Uses upsert on (driveId, email) so reruns update seeded data safely.
    """
    corrupt_count = applications.delete_many({"email": None}).deleted_count
    if corrupt_count > 0:
        print(f"[seed_applications] Cleaned {corrupt_count} corrupted applications (null email)")

    seed_drives = list(drives.find({"driveCode": {"$in": ["DRIVE001", "DRIVE002", "DRIVE003", "DRIVE004"]}}))
    if not seed_drives:
        print("[seed_applications] No seeded drives found. Run drive seeding first.")
        return

    all_students = list(profiles.find({}))
    if not all_students:
        print("[seed_applications] No student profiles found. Run profile seeding first.")
        return

    total_upserts = 0
    per_drive_counts = {}

    for drive in seed_drives:
        criteria = drive.get("eligibilityCriteria", {})
        selection_process = drive.get("selectionProcess", [])
        drive_id = str(drive["_id"])
        drive_code = drive.get("driveCode")

        eligible_students = [student for student in all_students if _is_eligible(student, criteria)]
        eligible_students.sort(key=lambda s: float(s.get("cgpa") or 0), reverse=True)

        # Keep a manageable, deterministic sample per drive for clean demo UX
        selected_candidates = eligible_students[:8]
        per_drive_counts[drive_code] = len(selected_candidates)

        for rank_idx, student in enumerate(selected_candidates):
            status, rejected_round_idx = _pick_status_for_rank(rank_idx, len(selection_process))
            applied_at = datetime.utcnow() - timedelta(days=(rank_idx + 2))
            round_progress = _build_round_progress(selection_process, status, rejected_round_idx)

            app_doc = {
                "driveId": drive_id,
                "driveCode": drive_code,
                "email": student.get("email"),
                "studentName": f"{student.get('firstName', '')} {student.get('lastName', '')}".strip(),
                "rollno": student.get("rollno"),
                "phone": student.get("phone"),
                "branch": student.get("branch"),
                "cgpa": student.get("cgpa"),
                "company": drive.get("company"),
                "position": drive.get("role"),
                "package": drive.get("ctc"),
                "status": status,
                "appliedDate": applied_at,
                "appliedAt": applied_at,
                "resumeUrl": student.get("resumeUrl"),
                "nextStep": _next_step(selection_process, status),
                "selectionProcess": selection_process,
                "roundProgress": round_progress,
                "seededBy": SEEDED_BY,
                "updatedAt": datetime.utcnow(),
            }

            applications.update_one(
                {"driveId": drive_id, "email": student.get("email")},
                {
                    "$set": app_doc,
                    "$setOnInsert": {"createdAt": datetime.utcnow()},
                },
                upsert=True,
            )
            total_upserts += 1

    print(f"[seed_applications] Upserted {total_upserts} seeded applications")
    for drive_code, count in per_drive_counts.items():
        print(f"  - {drive_code}: {count} eligible seeded applications")
