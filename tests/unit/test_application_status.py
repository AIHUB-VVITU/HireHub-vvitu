"""Unit tests — application status / rounds vocabulary."""
import pytest

from shared.utils.application_status import (
    normalize_application_status,
    normalize_placement_status,
    normalize_selection_process,
    status_to_round_result,
)


pytestmark = pytest.mark.unit


def test_normalize_known_statuses():
    assert normalize_application_status("pending") == "applied"
    assert normalize_application_status("in_review") == "applied"
    assert normalize_application_status("interview_scheduled") == "interview"
    assert normalize_application_status("SELECTED") == "selected"
    assert normalize_application_status("rejected") == "rejected"


def test_normalize_placement_status():
    assert normalize_placement_status("selected") == "placed"
    assert normalize_placement_status("unplaced") == "active"


def test_normalize_selection_process_list_and_arrow_string():
    assert normalize_selection_process(["1. OA", "Tech", "HR"]) == ["OA", "Tech", "HR"]
    assert normalize_selection_process("OA → Tech → HR") == ["OA", "Tech", "HR"]


def test_status_to_round_result_final():
    assert status_to_round_result("selected", is_final_round=True) == "selected"
