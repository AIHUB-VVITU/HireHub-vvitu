import pytest
from fastapi import HTTPException

import shared.middleware.auth as auth_module
import shared.core.database as db_module


class DummyUser:
    def __init__(self, email="student@example.com"):
        self.email = email


def test_require_onboarding_complete_blocked(monkeypatch):
    # Mock get_current_user to return a student
    monkeypatch.setattr(auth_module, "get_current_user", lambda token=None: {"email": "s1@example.com", "role": "student"})

    # Mock users.find_one to return a student record not completed with a rejection reason
    def fake_find_one(query):
        return {
            "email": "s1@example.com",
            "role": "student",
            "isOnboardingComplete": False,
            "lastLoginRejection": {"rejectionReason": "Invalid documents"}
        }

    # Patch the users object used by the auth module
    monkeypatch.setattr(auth_module, "users", type("X", (), {"find_one": staticmethod(fake_find_one)})())

    with pytest.raises(HTTPException) as exc:
        auth_module.require_onboarding_complete("dummy-token")

    assert exc.value.status_code == 403
    assert "Invalid documents" in exc.value.detail


def test_require_onboarding_complete_allowed(monkeypatch):
    # Mock get_current_user to return a student
    monkeypatch.setattr(auth_module, "get_current_user", lambda token=None: {"email": "s2@example.com", "role": "student"})

    # Mock users.find_one to return a completed onboarding
    def fake_find_one_ok(query):
        return {"email": "s2@example.com", "role": "student", "isOnboardingComplete": True}

    monkeypatch.setattr(auth_module, "users", type("X", (), {"find_one": staticmethod(fake_find_one_ok)})())

    result = auth_module.require_onboarding_complete("dummy-token")
    assert isinstance(result, dict)
    assert result.get("email") == "s2@example.com"
 