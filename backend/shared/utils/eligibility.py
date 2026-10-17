"""
Shared drive eligibility checks.

Kept aligned with frontend/src/utils/eligibilityChecker.js (S1).
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple, Union


def _normalize_list(value: Any) -> List[str]:
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item or "").strip()]
    if isinstance(value, str):
        return [part.strip() for part in value.split(",") if part.strip()]
    return []


def canonicalize_branch(branch: Any) -> str:
    if not branch:
        return ""
    return str(branch).strip().upper()


def _branch_list_includes(allowed: Any, branch: Any) -> bool:
    normalized = [canonicalize_branch(item) for item in _normalize_list(allowed)]
    target = canonicalize_branch(branch)
    return bool(target) and target in normalized


def canonicalize_year(raw: Any) -> str:
    value = str(raw or "").strip().lower()
    if not value:
        return ""
    if value in {"1", "1st", "first", "first year", "1st year", "year 1"}:
        return "1st Year"
    if value in {"2", "2nd", "second", "second year", "2nd year", "year 2"}:
        return "2nd Year"
    if value in {"3", "3rd", "third", "third year", "3rd year", "year 3"}:
        return "3rd Year"
    if value in {"4", "4th", "final", "final year", "4th year", "year 4"}:
        return "Final Year"
    return str(raw).strip()


def _normalize_cgpa(value: Any) -> float:
    try:
        parsed = float(value)
        return parsed if parsed == parsed else 0.0  # NaN guard
    except (TypeError, ValueError):
        return 0.0


def _as_int(value: Any, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def canonicalize_gender(raw: Any) -> str:
    """Normalize gender labels for eligibility matching (Male/M/F/Female/etc.)."""
    value = str(raw or "").strip().lower()
    if not value or value in {"all", "any", "all genders", "n/a", "na", "none"}:
        return ""
    if value in {"m", "male", "man", "boy", "males"}:
        return "male"
    if value in {"f", "female", "woman", "girl", "females", "w"}:
        return "female"
    if value in {"t", "tg", "trans", "transgender", "other", "non-binary", "nonbinary", "nb"}:
        # Drive form uses Transgender / Other separately; map both to a shared bucket for matching
        if value in {"other", "non-binary", "nonbinary", "nb"}:
            return "other"
        return "transgender"
    return value


def check_eligibility(
    profile: Optional[dict],
    criteria: Optional[Union[dict, str]],
) -> Dict[str, Any]:
    """
    Return { isEligible: bool, reasons: list[str] } matching frontend semantics.
    """
    if not profile:
        return {"isEligible": False, "reasons": ["Student profile not found"]}

    if criteria is None:
        criteria = {}
    if isinstance(criteria, str):
        # Malformed criteria — do not silently pass for apply enforcement paths.
        return {"isEligible": False, "reasons": ["Invalid eligibility criteria on drive"]}

    reasons: List[str] = []

    branch = profile.get("branch")
    profile_year = profile.get("currentYear") or profile.get("year")

    branches = _normalize_list(criteria.get("branches"))
    if branches and branch and not _branch_list_includes(branches, branch):
        reasons.append(f"Branch not eligible (Allowed: {', '.join(branches)})")

    min_cgpa = _normalize_cgpa(
        criteria.get("minCGPA", criteria.get("minCgpa", criteria.get("cgpa", 0)))
    )
    student_cgpa = _normalize_cgpa(profile.get("cgpa", 0))
    if min_cgpa > 0 and student_cgpa < min_cgpa:
        reasons.append(
            f"CGPA below minimum (Required: {min_cgpa}, Your CGPA: {student_cgpa})"
        )

    max_backlogs = criteria.get("maxBacklogs")
    if max_backlogs is not None and max_backlogs != "":
        try:
            max_backlogs_n = int(max_backlogs)
            student_backlogs = _as_int(profile.get("backlogs", 0), 0)
            if student_backlogs > max_backlogs_n:
                reasons.append(
                    f"Backlogs exceed limit (Max: {max_backlogs_n}, Your Backlogs: {student_backlogs})"
                )
        except (TypeError, ValueError):
            pass

    max_active = criteria.get("maxActiveBacklogs")
    if max_active is not None and max_active != "":
        try:
            max_active_n = int(max_active)
            student_active = _as_int(profile.get("activeBacklogs", 0), 0)
            if student_active > max_active_n:
                reasons.append(
                    f"Active backlogs exceed limit (Max: {max_active_n}, Your Active: {student_active})"
                )
        except (TypeError, ValueError):
            pass

    allowed_years = [
        canonicalize_year(y)
        for y in _normalize_list(criteria.get("allowedYears") or criteria.get("year") or [])
        if canonicalize_year(y)
    ]
    if allowed_years and profile_year:
        year_str = canonicalize_year(profile_year)
        allowed_norm = set(allowed_years)
        if year_str and year_str not in allowed_norm:
            reasons.append(f"Year not eligible (Allowed: {', '.join(allowed_years)})")

    student_gender = canonicalize_gender(profile.get("gender") or profile.get("sex") or "")
    allowed = criteria.get("genderEligibility")
    if isinstance(allowed, list):
        allowed_set = {
            canonicalize_gender(g)
            for g in allowed
            if canonicalize_gender(g)
        }
        # Empty / all → no restriction. When criteria lists genders, student must have
        # gender on profile — missing gender is ineligible (do not soft-skip).
        if allowed_set and not student_gender:
            reasons.append(
                "Gender required for this drive — update Gender on your profile"
            )
        elif allowed_set and student_gender and student_gender not in allowed_set:
            # Also accept Other↔Transgender soft overlap when only one side uses that label
            soft_ok = (
                student_gender in {"other", "transgender"}
                and bool(allowed_set.intersection({"other", "transgender"}))
            )
            if not soft_ok:
                reasons.append(
                    f"Gender not eligible (Allowed: {', '.join(sorted({str(g) for g in allowed if str(g or '').strip()}))})"
                )
    elif isinstance(allowed, str) and allowed.strip():
        gender_eligibility = canonicalize_gender(allowed)
        if gender_eligibility and not student_gender:
            reasons.append(
                "Gender required for this drive — update Gender on your profile"
            )
        elif gender_eligibility and student_gender and gender_eligibility != student_gender:
            soft_ok = (
                student_gender in {"other", "transgender"}
                and gender_eligibility in {"other", "transgender"}
            )
            if not soft_ok:
                reasons.append(f"Gender not eligible (Allowed: {allowed})")
    return {"isEligible": len(reasons) == 0, "reasons": reasons}


def is_eligible(profile: Optional[dict], criteria: Optional[Union[dict, str]]) -> bool:
    return bool(check_eligibility(profile, criteria).get("isEligible"))


def parse_deadline(deadline: Any) -> Optional[datetime]:
    if deadline is None:
        return None
    if isinstance(deadline, datetime):
        return deadline.replace(tzinfo=None) if deadline.tzinfo else deadline
    if isinstance(deadline, str) and deadline.strip():
        raw = deadline.strip().replace("Z", "+00:00")
        try:
            parsed = datetime.fromisoformat(raw)
            return parsed.replace(tzinfo=None) if parsed.tzinfo else parsed
        except ValueError:
            for fmt in ("%Y-%m-%d", "%Y-%m-%d %H:%M:%S", "%d/%m/%Y"):
                try:
                    return datetime.strptime(deadline.strip(), fmt)
                except ValueError:
                    continue
    return None


def is_drive_open_for_applications(drive: dict) -> Tuple[bool, Optional[str]]:
    """Return (ok, error_detail) for whether students may still apply."""
    if not drive:
        return False, "Drive not found"

    status = str(drive.get("status") or "").strip().lower()
    if status in {"closed", "expired", "rejected", "pending approval"}:
        return False, f"Drive is not open for applications (status: {drive.get('status')})"
    if drive.get("isExpired") is True:
        return False, "Application deadline has passed"

    deadline = parse_deadline(drive.get("deadline") or drive.get("applicationDeadline"))
    if deadline and datetime.utcnow() > deadline:
        return False, "Application deadline has passed"

    return True, None
