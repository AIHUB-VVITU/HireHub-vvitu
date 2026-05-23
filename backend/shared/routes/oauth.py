from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
from datetime import datetime, timedelta
from typing import Any
from urllib.parse import urlencode

import httpx
from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse
from jose import jwt

from shared.core.config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    ALGORITHM,
    API_PUBLIC_URL,
    FRONTEND_APP_URL,
    GOOGLE_AUTH_URL,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_TOKEN_URL,
    GOOGLE_USERINFO_URL,
    MICROSOFT_AUTH_URL_TEMPLATE,
    MICROSOFT_CLIENT_ID,
    MICROSOFT_CLIENT_SECRET,
    MICROSOFT_TENANT_ID,
    MICROSOFT_TOKEN_URL_TEMPLATE,
    MICROSOFT_USERINFO_URL,
    SECRET_KEY,
)
from shared.core.database import profiles, users

router = APIRouter(prefix="/auth/oauth", tags=["OAuth Authentication"])

SUPPORTED_ROLES = {
    "student",
    "cdc_member",
    "cdc_director",
    "hod",
    "counselor",
    "parent",
    "alumni",
}

PROVIDER_CONFIG = {
    "google": {
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "auth_url": GOOGLE_AUTH_URL,
        "token_url": GOOGLE_TOKEN_URL,
        "userinfo_url": GOOGLE_USERINFO_URL,
        "scope": "openid email profile",
    },
    "microsoft": {
        "client_id": MICROSOFT_CLIENT_ID,
        "client_secret": MICROSOFT_CLIENT_SECRET,
        "auth_url": MICROSOFT_AUTH_URL_TEMPLATE.format(tenant_id=MICROSOFT_TENANT_ID or "common"),
        "token_url": MICROSOFT_TOKEN_URL_TEMPLATE.format(tenant_id=MICROSOFT_TENANT_ID or "common"),
        "userinfo_url": MICROSOFT_USERINFO_URL,
        "scope": "openid email profile offline_access User.Read",
    },
}


def _sign_state(payload: dict[str, Any]) -> str:
    encoded = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8")).decode("utf-8")
    signature = hmac.new(SECRET_KEY.encode("utf-8"), encoded.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{encoded}.{signature}"


def _unsign_state(state: str) -> dict[str, Any]:
    try:
        encoded, signature = state.rsplit(".", 1)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid OAuth state") from exc

    expected = hmac.new(SECRET_KEY.encode("utf-8"), encoded.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected):
        raise HTTPException(status_code=400, detail="Invalid OAuth state signature")

    padded = encoded + "=" * (-len(encoded) % 4)
    try:
        return json.loads(base64.urlsafe_b64decode(padded.encode("utf-8")).decode("utf-8"))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Unable to decode OAuth state") from exc


def _create_access_token(data: dict[str, Any]) -> str:
    now = datetime.utcnow()
    payload = data.copy()
    payload.update({
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": now,
        "jti": str(ObjectId()),
    })
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def _split_name(full_name: str | None, email: str) -> tuple[str, str]:
    if full_name:
        parts = [part for part in full_name.strip().split(" ") if part]
        if len(parts) >= 2:
            return parts[0], " ".join(parts[1:])
        if len(parts) == 1:
            return parts[0], ""

    local_part = (email or "user").split("@")[0]
    if "." in local_part:
        first, last = local_part.split(".", 1)
        return first.title(), last.title()
    return local_part.title(), ""


def _normalize_profile(provider: str, profile: dict[str, Any]) -> dict[str, Any]:
    email = (
        profile.get("email")
        or profile.get("preferred_username")
        or profile.get("mail")
        or profile.get("upn")
    )
    if not email:
        raise HTTPException(status_code=400, detail=f"{provider.title()} account did not return an email address")

    name = profile.get("name") or profile.get("displayName") or profile.get("given_name")
    first_name = profile.get("given_name")
    last_name = profile.get("family_name")
    if not first_name and not last_name:
        first_name, last_name = _split_name(name, email)

    return {
        "email": email.lower().strip(),
        "name": name or f"{first_name} {last_name}".strip(),
        "firstName": first_name or "",
        "lastName": last_name or "",
        "subject": profile.get("sub") or profile.get("oid") or profile.get("id"),
    }


def _frontend_redirect(session_payload: dict[str, Any], return_to: str) -> RedirectResponse:
    query = urlencode({
        "access_token": session_payload["access_token"],
        "role": session_payload["user"]["role"],
        "user": json.dumps(session_payload["user"], separators=(",", ":")),
        "returnTo": return_to,
    })
    return RedirectResponse(url=f"{FRONTEND_APP_URL.rstrip('/')}/auth/oauth/callback?{query}", status_code=302)


def _upsert_oauth_user(provider: str, normalized_profile: dict[str, Any], role: str) -> dict[str, Any]:
    email = normalized_profile["email"]
    subject = normalized_profile.get("subject") or secrets.token_hex(16)
    now = datetime.utcnow()

    existing_user = users.find_one({"email": email, "role": role})
    if existing_user:
        users.update_one(
            {"_id": existing_user["_id"]},
            {
                "$set": {
                    "firstName": normalized_profile["firstName"] or existing_user.get("firstName", ""),
                    "lastName": normalized_profile["lastName"] or existing_user.get("lastName", ""),
                    "name": normalized_profile["name"] or existing_user.get("name", ""),
                    "updatedAt": now,
                    "lastLoginAt": now,
                    f"oauthProviders.{provider}": {
                        "subject": subject,
                        "email": email,
                        "linkedAt": existing_user.get("createdAt", now),
                        "lastLoginAt": now,
                    },
                }
            },
        )
        user_doc = users.find_one({"_id": existing_user["_id"]})
    else:
        user_doc = {
            "firstName": normalized_profile["firstName"],
            "lastName": normalized_profile["lastName"],
            "name": normalized_profile["name"],
            "email": email,
            "phone": None,
            "password": hashlib.sha256(f"{provider}:{subject}:{email}".encode("utf-8")).hexdigest(),
            "role": role,
            "createdAt": now,
            "updatedAt": now,
            "lastLoginAt": now,
            "authProvider": provider,
            "oauthProviders": {
                provider: {
                    "subject": subject,
                    "email": email,
                    "linkedAt": now,
                    "lastLoginAt": now,
                }
            },
        }
        result = users.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id

    if role == "student":
        profiles.update_one(
            {"email": email},
            {
                "$setOnInsert": {
                    "email": email,
                    "skills": [],
                    "projects": [],
                    "experience": [],
                    "certifications": [],
                    "education": {},
                    "socialLinks": {},
                    "resumeUrl": None,
                    "profilePhoto": None,
                    "placementStatus": "Active",
                    "createdAt": now,
                },
                "$set": {
                    "firstName": normalized_profile["firstName"],
                    "lastName": normalized_profile["lastName"],
                    "updatedAt": now,
                },
            },
            upsert=True,
        )

    access_token = _create_access_token(
        {
            "sub": str(user_doc["_id"]),
            "email": email,
            "role": role,
            "rollNumber": user_doc.get("rollNumber"),
            "department": user_doc.get("department"),
            "childEmail": user_doc.get("childEmail"),
            "name": user_doc.get("name"),
        }
    )

    return {
        "access_token": access_token,
        "user": {
            "email": email,
            "firstName": user_doc.get("firstName", ""),
            "lastName": user_doc.get("lastName", ""),
            "name": user_doc.get("name", ""),
            "role": role,
            "rollNumber": user_doc.get("rollNumber"),
            "department": user_doc.get("department"),
            "childEmail": user_doc.get("childEmail"),
        },
    }


def _provider_endpoints(provider: str) -> dict[str, str]:
    if provider not in PROVIDER_CONFIG:
        raise HTTPException(status_code=400, detail="Unsupported OAuth provider")

    config = PROVIDER_CONFIG[provider]
    if not config["client_id"]:
        raise HTTPException(status_code=500, detail=f"{provider.title()} OAuth client id is not configured")

    return {
        "client_id": config["client_id"],
        "client_secret": config["client_secret"] or "",
        "auth_url": config["auth_url"],
        "token_url": config["token_url"],
        "userinfo_url": config["userinfo_url"],
        "scope": config["scope"],
        "redirect_uri": f"{API_PUBLIC_URL.rstrip('/')}/auth/oauth/{provider}/callback",
    }


@router.get("/{provider}/start")
def start_oauth(provider: str, role: str = Query("student"), mode: str = Query("login"), return_to: str | None = None):
    provider = provider.lower().strip()
    role = role.lower().strip()

    if provider not in PROVIDER_CONFIG:
        raise HTTPException(status_code=400, detail="Unsupported OAuth provider")
    if role not in SUPPORTED_ROLES:
        raise HTTPException(status_code=400, detail="Unsupported role for OAuth sign-in")
    if role == "student" and provider == "google":
        raise HTTPException(status_code=403, detail="Google OAuth is disabled for student role")

    state = _sign_state({
        "provider": provider,
        "role": role,
        "mode": mode,
        "return_to": return_to or "/",
        "nonce": secrets.token_urlsafe(16),
    })
    endpoints = _provider_endpoints(provider)

    params = {
        "client_id": endpoints["client_id"],
        "redirect_uri": endpoints["redirect_uri"],
        "response_type": "code",
        "scope": endpoints["scope"],
        "state": state,
    }

    if provider == "google":
        params.update({
            "access_type": "offline",
            "prompt": "select_account",
            "include_granted_scopes": "true",
        })
    else:
        params.update({
            "prompt": "select_account",
            "response_mode": "query",
        })

    return RedirectResponse(url=f"{endpoints['auth_url']}?{urlencode(params)}", status_code=302)


@router.get("/{provider}/callback")
async def oauth_callback(provider: str, code: str | None = None, state: str | None = None, error: str | None = None):
    provider = provider.lower().strip()
    if provider not in PROVIDER_CONFIG:
        raise HTTPException(status_code=400, detail="Unsupported OAuth provider")

    if error:
        return RedirectResponse(url=f"{FRONTEND_APP_URL.rstrip('/')}/auth/oauth/callback?{urlencode({'error': error})}", status_code=302)

    if not code or not state:
        raise HTTPException(status_code=400, detail="Missing OAuth code or state")

    state_data = _unsign_state(state)
    if state_data.get("provider") != provider:
        raise HTTPException(status_code=400, detail="OAuth provider mismatch")
    if state_data.get("role") == "student" and provider == "google":
        raise HTTPException(status_code=403, detail="Google OAuth is disabled for student role")

    endpoints = _provider_endpoints(provider)
    if not endpoints["client_secret"]:
        raise HTTPException(status_code=500, detail=f"{provider.title()} OAuth client secret is not configured")

    token_payload = {
        "client_id": endpoints["client_id"],
        "client_secret": endpoints["client_secret"],
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": endpoints["redirect_uri"],
    }

    async with httpx.AsyncClient(timeout=20) as client:
        token_response = await client.post(endpoints["token_url"], data=token_payload, headers={"Content-Type": "application/x-www-form-urlencoded"})
        if token_response.status_code >= 400:
            return RedirectResponse(url=f"{FRONTEND_APP_URL.rstrip('/')}/auth/oauth/callback?{urlencode({'error': f'{provider}_token_exchange_failed'})}", status_code=302)

        token_data = token_response.json()
        provider_access_token = token_data.get("access_token")
        if not provider_access_token:
            return RedirectResponse(url=f"{FRONTEND_APP_URL.rstrip('/')}/auth/oauth/callback?{urlencode({'error': f'{provider}_access_token_missing'})}", status_code=302)

        userinfo_response = await client.get(
            endpoints["userinfo_url"],
            headers={"Authorization": f"Bearer {provider_access_token}"},
        )

    if userinfo_response.status_code >= 400:
        return RedirectResponse(url=f"{FRONTEND_APP_URL.rstrip('/')}/auth/oauth/callback?{urlencode({'error': f'{provider}_userinfo_failed'})}", status_code=302)

    profile = _normalize_profile(provider, userinfo_response.json())
    session_payload = _upsert_oauth_user(provider, profile, state_data["role"])
    return _frontend_redirect(session_payload, state_data.get("return_to") or "/")