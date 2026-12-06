"""Unit tests — External Application & Recruitment Progress Tracking (V1)."""
from __future__ import annotations

from datetime import datetime, timedelta

import pytest
from bson import ObjectId

from tests._fake_mongo import FakeCollection
from tests._helpers import make_drive_criteria, make_profile


pytestmark = pytest.mark.unit


@pytest.fixture()
def ext_db(monkeypatch):
    """Patch external_tracking module collections with in-memory fakes."""
    import shared.utils.external_tracking as et

    drives = FakeCollection()
    profiles = FakeCollection()
    applications = FakeCollection()
    tracks = FakeCollection()
    notifications = FakeCollection()

    monkeypatch.setattr(et, "drives", drives)
    monkeypatch.setattr(et, "profiles", profiles)
    monkeypatch.setattr(et, "applications", applications)
    monkeypatch.setattr(et, "external_application_tracks", tracks)
    monkeypatch.setattr(et, "notifications", notifications)

    return {
        "et": et,
        "drives": drives,
        "profiles": profiles,
        "applications": applications,
        "tracks": tracks,
        "notifications": notifications,
    }


def _seed_external_drive(ext_db, **overrides):
    doc = {
        "_id": ObjectId(),
        "company": "ABC Technologies",
        "role": "Software Engineer",
        "status": "Active",
        "isExpired": False,
        "applyType": "EXTERNAL",
        "externalApplyUrl": "https://careers.example.com/apply/abc",
        "externalInstructions": "Apply on company site then confirm in HireHub.",
        "requiresProof": False,
        "deadline": datetime.utcnow() + timedelta(days=10),
        "eligibilityCriteria": make_drive_criteria(branches=["CSE", "CSM"], minCGPA=7.0),
        "selectionProcess": ["OA", "Tech", "HR"],
        "driveCode": "ABC-EXT-001",
        "applicantCount": 0,
    }
    doc.update(overrides)
    ext_db["drives"].insert_one(doc)
    return doc


def _seed_student(ext_db, email="student.ext@vvit.net", **overrides):
    profile = make_profile(
        email=email,
        rollNo="23A001",
        rollNumber="23A001",
        rollno="23A001",
        branch="CSE",
        cgpa=8.5,
        currentYear="Final Year",
        firstName="Priya",
        lastName="Test",
        phone="9876543210",
        personalEmail="priya.personal@gmail.com",
    )
    profile.update(overrides)
    ext_db["profiles"].insert_one(profile)
    return profile


def test_elevate_status_never_downgrades():
    from shared.utils.external_tracking import elevate_status

    assert elevate_status("LINK_CLICKED_PENDING", "SELF_REPORTED_APPLIED") == "SELF_REPORTED_APPLIED"
    assert elevate_status("COMPANY_CONFIRMED", "SELF_REPORTED_APPLIED") == "COMPANY_CONFIRMED"
    assert elevate_status("SELF_REPORTED_APPLIED", "PROOF_SUBMITTED") == "PROOF_SUBMITTED"


def test_is_external_drive():
    from shared.utils.external_tracking import is_external_drive

    assert is_external_drive({"applyType": "EXTERNAL"}) is True
    assert is_external_drive({"applyType": "INTERNAL"}) is False
    assert is_external_drive({}) is False


def test_link_click_does_not_create_application(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    email = "student.ext@vvit.net"

    track = et.log_external_redirect(str(drive["_id"]), email)

    assert track["currentStatus"] == "LINK_CLICKED_PENDING"
    assert track["externalApplyUrl"].startswith("https://")
    assert len(ext_db["applications"].docs) == 0, "Click alone must not create an application"
    assert len(ext_db["tracks"].docs) == 1
    assert ext_db["tracks"].docs[0]["signals"][-1]["source"] == "LINK_CLICK"


def test_confirm_applied_creates_application_self_reported(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    email = "student.ext@vvit.net"
    drive_id = str(drive["_id"])

    et.log_external_redirect(drive_id, email)
    track = et.confirm_external_application(drive_id, email, choice="applied")

    assert track["currentStatus"] == "SELF_REPORTED_APPLIED"
    assert track["applicationId"]
    assert len(ext_db["applications"].docs) == 1
    app = ext_db["applications"].docs[0]
    assert app["applyMode"] == "external"
    assert app["status"] == "applied"
    assert app["externalTrackStatus"] == "SELF_REPORTED_APPLIED"
    assert len(ext_db["notifications"].docs) >= 1


def test_confirm_with_email_proof_is_proof_submitted(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db, requiresProof=True)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])
    email = "student.ext@vvit.net"
    proof_image = (
        "data:image/png;base64,"
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    )

    et.log_external_redirect(drive_id, email)
    track = et.confirm_external_application(
        drive_id,
        email,
        choice="applied",
        application_ref_id="APP-999",
        proof_image=proof_image,
        proof_file_name="confirmation.png",
    )

    assert track["currentStatus"] == "PROOF_SUBMITTED"
    assert track["applicationRefId"] == "APP-999"
    assert track.get("hasProofImage") is True


def test_confirm_not_yet_stays_clicked(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])
    email = "student.ext@vvit.net"

    et.log_external_redirect(drive_id, email)
    track = et.confirm_external_application(drive_id, email, choice="not_yet")

    assert track["currentStatus"] == "LINK_CLICKED_PENDING"
    assert len(ext_db["applications"].docs) == 0


def test_confirm_wont_apply_dismisses(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])
    email = "student.ext@vvit.net"

    et.log_external_redirect(drive_id, email)
    track = et.confirm_external_application(drive_id, email, choice="wont_apply")

    assert track["currentStatus"] == "DISMISSED"
    assert len(ext_db["applications"].docs) == 0


def test_internal_apply_blocked_on_external_helpers(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db, applyType="INTERNAL", externalApplyUrl=None)
    _seed_student(ext_db)

    with pytest.raises(ValueError, match="not configured for external"):
        et.log_external_redirect(str(drive["_id"]), "student.ext@vvit.net")


def test_csv_import_company_confirmed_overrides_self_report(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])
    email = "student.ext@vvit.net"

    et.log_external_redirect(drive_id, email)
    et.confirm_external_application(drive_id, email, choice="applied")

    result = et.import_company_rows(
        drive_id,
        rows=[{"rollNo": "23A001", "email": email, "status": "shortlisted", "round": "OA"}],
        list_type="shortlist",
        uploaded_by="cdc.member@vvit.net",
    )

    assert result["matched"] == 1
    assert result["unmatchedCount"] == 0
    track = ext_db["tracks"].docs[0]
    assert track["currentStatus"] == "COMPANY_CONFIRMED"
    app = ext_db["applications"].docs[0]
    assert app["externalTrackStatus"] == "COMPANY_CONFIRMED"
    assert app["status"] == "shortlisted"
    assert result["funnel"]["companyConfirmed"] == 1
    assert result["funnel"]["selfReported"] == 1


def test_csv_import_unmatched_roll_reported(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)

    result = et.import_company_rows(
        str(drive["_id"]),
        rows=[{"rollNo": "NOPE999", "email": "ghost@example.com"}],
        list_type="applicants",
        uploaded_by="cdc.member@vvit.net",
    )

    assert result["matched"] == 0
    assert result["unmatchedCount"] == 1


def test_funnel_counts_clicked_vs_self_reported(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db, email="a@vvit.net", rollNo="23A001", rollNumber="23A001", rollno="23A001")
    _seed_student(ext_db, email="b@vvit.net", rollNo="23A002", rollNumber="23A002", rollno="23A002")
    drive_id = str(drive["_id"])

    et.log_external_redirect(drive_id, "a@vvit.net")
    et.log_external_redirect(drive_id, "b@vvit.net")
    et.confirm_external_application(drive_id, "a@vvit.net", choice="applied")

    funnel = et.compute_external_funnel(drive_id)
    assert funnel["isExternal"] is True
    assert funnel["clicked"] == 2
    assert funnel["selfReported"] == 1
    assert funnel["companyConfirmed"] == 0
    assert funnel["gap"] == 1


def test_job_notification_create_requires_external_url():
    from modules.cdc.models.job_notification import JobNotificationCreate

    with pytest.raises(Exception):
        JobNotificationCreate(
            company="ABC",
            jobRole="SE",
            jobDescription="A" * 20,
            applyType="EXTERNAL",
            externalApplyUrl="",
            externalInstructions="Apply outside",
            status="Active",
        )


def test_job_notification_create_external_ok():
    from modules.cdc.models.job_notification import JobNotificationCreate

    model = JobNotificationCreate(
        company="ABC",
        jobRole="SE",
        jobDescription="A" * 20,
        applyType="EXTERNAL",
        externalApplyUrl="https://careers.example.com/x",
        externalInstructions="Complete company form then confirm.",
        status="Draft",
    )
    assert model.applyType == "EXTERNAL"
    assert model.externalApplyUrl.startswith("https://")


def test_tracked_url_includes_hh_ref(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    track = et.log_external_redirect_with_ref(str(drive["_id"]), "student.ext@vvit.net")
    url = track["trackedExternalUrl"]
    assert "hh_ref=" in url
    assert "hh_drive=" in url
    assert track["currentStatus"] == "LINK_CLICKED_PENDING"
    assert len(ext_db["applications"].docs) == 0


def test_confirm_reminder_24h(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])
    et.log_external_redirect(drive_id, "student.ext@vvit.net")
    # Make click old enough
    ext_db["tracks"].docs[0]["redirectClickedAt"] = datetime.utcnow() - timedelta(hours=30)
    result = et.send_confirm_reminders_for_drive(drive_id, hours=24)
    assert result["sent"] == 1
    assert any(n.get("nudgeKind") == "external_confirm_reminder" for n in ext_db["notifications"].docs)
    # Second send skipped (already reminded)
    result2 = et.send_confirm_reminders_for_drive(drive_id, hours=24)
    assert result2["sent"] == 0


def test_manual_status_and_employer_token(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])

    track = et.manual_mark_student_status(
        drive_id,
        roll_no="23A001",
        status="shortlisted",
        note="HR called CDS",
        updated_by="cdc@vvit.net",
    )
    assert track["currentStatus"] == "COMPANY_CONFIRMED"
    assert ext_db["applications"].docs[0]["status"] == "shortlisted"

    token_info = et.ensure_employer_upload_token(drive_id)
    assert token_info["token"]
    assert token_info["uploadPath"].startswith("/api/public/external-upload/")
    drive2 = et.resolve_drive_by_upload_token(token_info["token"])
    assert str(drive2["_id"]) == drive_id


def test_ats_webhook_and_funnel_analytics(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    _seed_student(ext_db)
    drive_id = str(drive["_id"])
    et.log_external_redirect(drive_id, "student.ext@vvit.net")
    et.confirm_external_application(drive_id, "student.ext@vvit.net", choice="applied")

    funnel = et.compute_external_funnel(drive_id)
    assert funnel["unverifiedByEmployer"] is True
    assert funnel["selfReportRate"] > 0
    assert "redirectRate" in funnel

    secret_info = et.ensure_ats_webhook_secret(drive_id)
    result = et.process_ats_webhook(
        drive_id,
        secret_info["secret"],
        {
            "listType": "shortlist",
            "rows": [{"email": "student.ext@vvit.net", "rollNo": "23A001", "status": "shortlisted"}],
        },
    )
    assert result["matched"] == 1
    assert result["source"] == "DIRECT_ATS_WEBHOOK"
    funnel2 = et.compute_external_funnel(drive_id)
    assert funnel2["unverifiedByEmployer"] is False
    assert funnel2["companyConfirmed"] >= 1

    rows = et.export_external_tracks(drive_id)
    assert len(rows) == 1
    assert rows[0]["confidencePct"] == 100


def test_ats_webhook_rejects_bad_secret(ext_db):
    et = ext_db["et"]
    drive = _seed_external_drive(ext_db)
    et.ensure_ats_webhook_secret(str(drive["_id"]))
    with pytest.raises(PermissionError):
        et.process_ats_webhook(str(drive["_id"]), "wrong-secret", {"email": "x@y.com"})
