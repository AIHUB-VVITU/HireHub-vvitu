"""Unit tests — onboarding gate middleware (ported from backend/tests)."""
import pytest
from fastapi import HTTPException

import shared.middleware.auth as auth_module


pytestmark = pytest.mark.unit


def test_require_onboarding_complete_blocked(monkeypatch):
    monkeypatch.setattr(
        auth_module,
        "get_current_user",
        lambda token=None: {"email": "s1@example.com", "role": "student"},
    )

    def fake_find_one(query):
        return {
            "email": "s1@example.com",
            "role": "student",
            "isOnboardingComplete": False,
            "lastLoginRejection": {"rejectionReason": "Invalid documents"},
        }

    monkeypatch.setattr(
        auth_module,
        "users",
        type("X", (), {"find_one": staticmethod(fake_find_one)})(),
    )

    with pytest.raises(HTTPException) as exc:
        auth_module.require_onboarding_complete("dummy-token")

    assert exc.value.status_code == 403
    assert "Invalid documents" in str(exc.value.detail)


def test_require_onboarding_complete_allowed(monkeypatch):
    monkeypatch.setattr(
        auth_module,
        "get_current_user",
        lambda token=None: {"email": "s2@example.com", "role": "student"},
    )

    def fake_find_one_ok(query):
        return {
            "email": "s2@example.com",
            "role": "student",
            "isOnboardingComplete": True,
        }

    monkeypatch.setattr(
        auth_module,
        "users",
        type("X", (), {"find_one": staticmethod(fake_find_one_ok)})(),
    )

    result = auth_module.require_onboarding_complete("dummy-token")
    assert result.get("email") == "s2@example.com"
