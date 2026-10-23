#!/usr/bin/env python3
"""Mint JWT + user_info JSON for Playwright sessionStorage (QA only)."""
from __future__ import annotations

import json
import sys
from datetime import datetime, timedelta

from bson import ObjectId
from jose import jwt

from shared.core.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from shared.core.database import users, profiles


def mint(role: str, email: str) -> dict:
    user = users.find_one({"email": email, "role": role}) or users.find_one({"email": email})
    if not user:
        raise SystemExit(f"No user in Mongo for {email} role={role}")

    now = datetime.utcnow()
    payload = {
        "sub": str(user["_id"]),
        "email": email,
        "role": user.get("role") or role,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": now,
        "jti": str(ObjectId()),
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

    profile = profiles.find_one({"email": email}) or {}
    resolved_role = user.get("role") or role
    onboarding_status = user.get("onboardingStatus")
    onboarding_complete = user.get("isOnboardingComplete")
    is_active = user.get("isActive", True)

    # HireHub O-18: CDC roles need status=active + onboarding complete + active flag
    if resolved_role in ("cdc_member", "cdc_director"):
        if not onboarding_status:
            onboarding_status = "active"
        if onboarding_complete is None:
            onboarding_complete = True
    if resolved_role == "student":
        if not onboarding_status:
            onboarding_status = "verified"
        if onboarding_complete is None:
            onboarding_complete = True

    user_info = {
        "email": email,
        "role": resolved_role,
        "firstName": user.get("firstName") or profile.get("firstName"),
        "lastName": user.get("lastName") or profile.get("lastName"),
        "name": user.get("name"),
        "isOnboardingComplete": bool(onboarding_complete if onboarding_complete is not None else True),
        "onboardingStatus": onboarding_status,
        "isActive": bool(is_active),
    }
    return {"access_token": token, "user_info": user_info}


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: mint_qa_session.py <role> <email>", file=sys.stderr)
        sys.exit(2)
    print(json.dumps(mint(sys.argv[1], sys.argv[2])))
