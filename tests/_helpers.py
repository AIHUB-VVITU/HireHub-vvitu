"""
HireHub shared test helpers — keep fixtures thin; put domain builders here.
"""
from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, Dict, Optional

from jose import jwt


def make_profile(**overrides: Any) -> Dict[str, Any]:
    base = {
        "email": "student@vvit.net",
        "rollno": "22BQ1A4201",
        "name": "Test Student",
        "branch": "CSM",
        "cgpa": 8.2,
        "backlogs": 0,
        "activeBacklogs": 0,
        "currentYear": "4th Year",
        "gender": "Male",
        "section": "A",
    }
    base.update(overrides)
    return base


def make_drive_criteria(**overrides: Any) -> Dict[str, Any]:
    base = {
        "branches": ["CSM", "CIC"],
        "minCGPA": 7.0,
        "maxBacklogs": 2,
        "allowedYears": ["3rd Year", "Final Year"],
        "genderEligibility": "All",
    }
    base.update(overrides)
    return base


def make_drive_doc(**overrides: Any) -> Dict[str, Any]:
    base = {
        "company": "TechCorp Solutions Pvt.",
        "role": "Associate Software Engineer",
        "description": "Build campus placement tooling.",
        "status": "Active",
        "ctc": 6.5,
        "location": ["Hyderabad"],
        "deadline": datetime.utcnow() + timedelta(days=14),
        "eligibilityCriteria": make_drive_criteria(),
        "selectionProcess": ["Online Assessment", "Technical Interview", "HR"],
        "requiredDocuments": ["Resume"],
        "announcedBy": "cdc.member@vvit.net",
        "createdBy": "cdc.member@vvit.net",
        "contactName": "HR Desk",
        "contactEmail": "hr@techcorp.example",
        "contactPhone": "9999999999",
    }
    base.update(overrides)
    return base


def mint_access_token(
    *,
    email: str,
    role: str,
    secret: str,
    algorithm: str = "HS256",
    minutes: int = 60,
    extra: Optional[Dict[str, Any]] = None,
) -> str:
    now = datetime.utcnow()
    payload: Dict[str, Any] = {
        "sub": email,
        "email": email,
        "role": role,
        "iat": now,
        "exp": now + timedelta(minutes=minutes),
    }
    if extra:
        payload.update(extra)
    return jwt.encode(payload, secret, algorithm=algorithm)
