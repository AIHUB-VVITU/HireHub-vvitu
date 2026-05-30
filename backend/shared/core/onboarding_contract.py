"""
Shared onboarding contract for Counselor/Student OAuth workflows.

Phase A scope:
- Central lifecycle status constants
- Central approval tabs/reason policy
- Secure config-backed branch/passkey and email parsing maps

No runtime behavior is enforced in this file directly; later phases will import
and apply these constants in auth, approvals, and access guards.
"""

from __future__ import annotations

import json
import re
from typing import Any, Dict

from shared.core.config import (
    CDC_ONBOARDING_PASSKEY,
    CDC_ONBOARDING_TEAM_NAME,
    CDC_ONBOARDING_REQUIRE_GOOGLE_ONLY,
    COUNSELOR_BRANCH_PASSKEYS_JSON,
    COUNSELOR_ONBOARDING_REQUIRE_OAUTH_ONLY,
    STUDENT_ONBOARDING_REQUIRE_OAUTH_ONLY,
    VVIT_BRANCH_CODE_MAP_JSON,
    VVIT_COLLEGE_CODE_MAP_JSON,
    VVIT_STUDENT_TYPE_MAP_JSON,
)


# Student onboarding lifecycle states.
STUDENT_ONBOARDING_STATUS = {
    "PENDING_LOGIN_APPROVAL": "pending_login_approval",
    "LOGIN_APPROVED": "login_approved",
    "PENDING_PROFILE_VERIFICATION": "pending_profile_verification",
    "VERIFIED": "verified",
    "ACTIVE": "active",
}


# Counselor onboarding lifecycle states.
COUNSELOR_ONBOARDING_STATUS = {
    "DRAFT": "draft",
    "VERIFIED": "verified",
    "ACTIVE": "active",
}


# CDC onboarding lifecycle states.
CDC_ONBOARDING_STATUS = {
    "PENDING_PASSKEY_CONFIRMATION": "pending_passkey_confirmation",
    "ACTIVE": "active",
}


# Approval tabs on counselor approvals page.
COUNSELOR_APPROVAL_TABS = {
    "STUDENT_LOGIN": "student_login_approvals",
    "PERSONAL_DATA": "personal_data_verification",
}


# Mandatory reason policy for rejects.
MANDATORY_REJECTION_REASON = True


# OAuth-only onboarding policy switches.
ONBOARDING_AUTH_POLICY = {
    "studentRequireOAuthOnly": STUDENT_ONBOARDING_REQUIRE_OAUTH_ONLY,
    "counselorRequireOAuthOnly": COUNSELOR_ONBOARDING_REQUIRE_OAUTH_ONLY,
    "cdcRequireGoogleOnly": CDC_ONBOARDING_REQUIRE_GOOGLE_ONLY,
}


def _load_json_config(raw_value: str, fallback: Dict[str, Any]) -> Dict[str, Any]:
    try:
        parsed = json.loads(raw_value)
        if isinstance(parsed, dict):
            return parsed
        return fallback
    except Exception:
        return fallback


def get_counselor_branch_passkeys() -> Dict[str, str]:
    """Returns branch->passkey mapping from secure env config."""
    return _load_json_config(COUNSELOR_BRANCH_PASSKEYS_JSON, {"CSM": "HIREHUBCSM2026"})


def get_cdc_onboarding_passkey() -> str:
    """Returns the shared CDC onboarding passkey."""
    return CDC_ONBOARDING_PASSKEY


def get_cdc_onboarding_team_name() -> str:
    """Returns the shared CDC team name used after passkey confirmation."""
    return CDC_ONBOARDING_TEAM_NAME


def get_vvit_college_code_map() -> Dict[str, str]:
    """Returns college code mapping (example: BQ -> VVIT)."""
    return _load_json_config(VVIT_COLLEGE_CODE_MAP_JSON, {"BQ": "VVIT"})


def get_vvit_student_type_map() -> Dict[str, str]:
    """Returns student type code mapping (1A regular, 5A lateral)."""
    return _load_json_config(VVIT_STUDENT_TYPE_MAP_JSON, {"1A": "regular", "5A": "lateral"})


def get_vvit_branch_code_map() -> Dict[str, Dict[str, str]]:
    """Returns numeric branch code map used for student email parsing."""
    return _load_json_config(
        VVIT_BRANCH_CODE_MAP_JSON,
        {
            "01": {"programCode": "CIV", "branchName": "Civil Engineering"},
            "02": {"programCode": "EEE", "branchName": "Electrical and Electronics Engineering"},
            "03": {"programCode": "MEC", "branchName": "Mechanical Engineering"},
            "04": {"programCode": "ECE", "branchName": "Electronics and Communication Engineering"},
            "05": {"programCode": "CSE", "branchName": "Computer Science and Engineering"},
            "12": {"programCode": "INF", "branchName": "Information Technology"},
            "42": {"programCode": "CSM", "branchName": "CSE (Artificial Intelligence & Machine Learning)"},
            "43": {"programCode": "CAI", "branchName": "CSE (Artificial Intelligence)"},
            "44": {"programCode": "CAD", "branchName": "CSE (AI & Data Science)"},
            "45": {"programCode": "CIC", "branchName": "CSE (IoT & Cybersecurity including Blockchain)"},
            "49": {"programCode": "CSO", "branchName": "CSE (Internet of Things)"},
        },
    )


def parse_vvit_student_email(email: str) -> Dict[str, Any]:
    """
    Parse VVIT student email IDs with pattern like: 23BQ1A4201@vvit.net

    Returns parsed metadata:
    - admissionYear
    - passoutYear
    - collegeCode/collegeName
    - studentTypeCode/studentType
    - branchNumericCode/programCode/branchName
    - rollSequence
    """
    if not isinstance(email, str) or "@" not in email:
        raise ValueError("Invalid email format")

    local_part, domain = email.strip().lower().split("@", 1)
    if domain != "vvit.net":
        raise ValueError("Unsupported domain for VVIT parsing")

    pattern = re.compile(r"^(\d{2})([a-z]{2})([1-5]a)(\d{2})(\d{2})$")
    match = pattern.match(local_part)
    if not match:
        raise ValueError("Email does not match VVIT student format")

    yy, college_code, student_type_code, branch_numeric_code, roll_sequence = match.groups()
    admission_year = 2000 + int(yy)
    passout_year = admission_year + 4

    college_map = get_vvit_college_code_map()
    student_type_map = get_vvit_student_type_map()
    branch_map = get_vvit_branch_code_map()

    branch_meta = branch_map.get(branch_numeric_code)
    if not branch_meta:
        raise ValueError(f"Unknown branch numeric code: {branch_numeric_code}")

    return {
        "admissionYear": admission_year,
        "passoutYear": passout_year,
        "collegeCode": college_code.upper(),
        "collegeName": college_map.get(college_code.upper(), college_map.get(college_code.lower(), "VVIT")),
        "studentTypeCode": student_type_code.upper(),
        "studentType": student_type_map.get(student_type_code.upper(), student_type_map.get(student_type_code.lower(), "regular")),
        "branchNumericCode": branch_numeric_code,
        "programCode": branch_meta.get("programCode"),
        "branchName": branch_meta.get("branchName"),
        "rollSequence": roll_sequence,
        "domain": domain,
        "parsedFrom": email,
    }
