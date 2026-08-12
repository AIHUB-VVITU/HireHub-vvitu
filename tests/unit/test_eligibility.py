"""Unit tests — eligibility domain SSOT."""
import pytest

from shared.utils.eligibility import (
    canonicalize_branch,
    canonicalize_gender,
    canonicalize_year,
    check_eligibility,
)
from tests._helpers import make_drive_criteria, make_profile


pytestmark = pytest.mark.unit


def test_canonicalize_branch_upper():
    assert canonicalize_branch("csm") == "CSM"
    assert canonicalize_branch("  Cic ") == "CIC"


def test_canonicalize_year_aliases():
    assert canonicalize_year("4") == "Final Year"
    assert canonicalize_year("4th year") == "Final Year"
    assert canonicalize_year("3rd") == "3rd Year"


def test_canonicalize_gender():
    assert canonicalize_gender("M") == "male"
    assert canonicalize_gender("Female") == "female"
    assert canonicalize_gender("All") == ""


def test_eligible_student_passes():
    profile = make_profile(branch="CSM", cgpa=8.0, currentYear="Final Year")
    criteria = make_drive_criteria()
    result = check_eligibility(profile, criteria)
    assert result["isEligible"] is True
    assert result["reasons"] == []


def test_ineligible_low_cgpa():
    profile = make_profile(cgpa=6.0)
    criteria = make_drive_criteria(minCGPA=7.5)
    result = check_eligibility(profile, criteria)
    assert result["isEligible"] is False
    assert any("CGPA" in r for r in result["reasons"])


def test_ineligible_branch():
    profile = make_profile(branch="ECE")
    criteria = make_drive_criteria(branches=["CSM", "CIC"])
    result = check_eligibility(profile, criteria)
    assert result["isEligible"] is False
    assert any("Branch" in r for r in result["reasons"])


def test_invalid_criteria_string_fails_closed():
    profile = make_profile()
    result = check_eligibility(profile, "broken")
    assert result["isEligible"] is False
    assert result["reasons"]


def test_missing_profile_fails():
    result = check_eligibility(None, make_drive_criteria())
    assert result["isEligible"] is False
