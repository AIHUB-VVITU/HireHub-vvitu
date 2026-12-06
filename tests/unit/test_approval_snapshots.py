"""Unit tests — director approval snapshot / decision shaping."""
from datetime import datetime

import pytest

from modules.cdc.routes.notifications import (
    build_approval_history_entry,
    build_approval_snapshot,
    serialize_approval_decision,
)
from tests._helpers import make_drive_doc


pytestmark = pytest.mark.unit


def test_build_approval_snapshot_normalizes_fields():
    drive = make_drive_doc(
        location=["Hyderabad", "Bengaluru"],
        selectionProcess=["OA", "Tech"],
        requiredDocuments="Resume, ID Proof",
    )
    snap = build_approval_snapshot(drive)
    assert snap["company"] == "TechCorp Solutions Pvt."
    assert snap["jobRole"] == "Associate Software Engineer"
    assert snap["location"] == "Hyderabad"
    assert "OA" in snap["selectionProcess"]
    assert "Resume" in snap["requiredDocuments"]


def test_serialize_approval_decision_director_create():
    entry = {
        "id": "director-create-abc",
        "driveId": "abc",
        "action": "approve",
        "requestType": "director_create",
        "decidedBy": "director@vvit.net",
        "decidedAt": datetime.utcnow(),
        "resultingStatus": "Active",
        "company": "TechCorp Solutions Pvt.",
        "jobRole": "ASE",
        "cdcMember": "director@vvit.net",
        "submittedBy": "director@vvit.net",
        "submittedAt": datetime.utcnow(),
        "beforeSnapshot": None,
        "afterSnapshot": {"company": "TechCorp Solutions Pvt."},
        "changedFields": [],
        "changedFieldCount": 0,
    }
    shaped = serialize_approval_decision(entry)
    assert shaped["decisionAction"] == "approve"
    assert shaped["status"] == "Active"
    assert shaped["approvalRequest"]["requestType"] == "director_create"


def test_build_approval_history_entry_approve():
    drive = make_drive_doc()
    drive["_id"] = "507f1f77bcf86cd799439011"
    entry = build_approval_history_entry(
        drive=drive,
        approval_request={
            "requestType": "create",
            "submittedBy": "cdc.member@vvit.net",
            "submittedAt": datetime.utcnow(),
            "beforeSnapshot": None,
            "afterSnapshot": build_approval_snapshot(drive),
            "changedFields": [],
        },
        action="approve",
        pending_action="create",
        decided_by="director@vvit.net",
        reason=None,
        resulting_status="Active",
    )
    assert entry["action"] == "approve"
    assert entry["decidedBy"] == "director@vvit.net"
    assert entry["company"]
