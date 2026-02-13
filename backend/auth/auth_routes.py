"""
Student Authentication Routes — Microsoft OAuth 365
Students can ONLY log in via Microsoft OAuth.
No manual signup/login forms for students.
"""

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse
from datetime import datetime, timedelta
from jose import jwt
from urllib.parse import urlencode
import httpx
import logging

from core.database import users, profiles
from core.config import settings, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(tags=["Student Auth"])
logger = logging.getLogger(__name__)


# ────────────────────────────────────────────
# JWT
# ────────────────────────────────────────────
def create_access_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = data.copy()
    payload.update({"exp": expire})
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# ────────────────────────────────────────────
# STEP 1 — Redirect user to Microsoft login
# ────────────────────────────────────────────
@router.get("/oauth/login")
def oauth_login():
    """Redirect user to Microsoft OAuth consent page."""

    if not settings.MS_CLIENT_ID:
        raise HTTPException(
            status_code=503,
            detail="Microsoft OAuth is not configured. Set MS_CLIENT_ID and MS_CLIENT_SECRET in .env"
        )

    params = {
        "client_id": settings.MS_CLIENT_ID,
        "response_type": "code",
        "redirect_uri": settings.MS_REDIRECT_URI,
        "response_mode": "query",
        "scope": "openid profile email User.Read",
        "state": "student_login",
    }

    auth_url = (
        f"https://login.microsoftonline.com/{settings.MS_TENANT_ID}/oauth2/v2.0/authorize"
        f"?{urlencode(params)}"
    )
    return RedirectResponse(url=auth_url)


# ────────────────────────────────────────────
# STEP 2 — Handle OAuth callback
# ────────────────────────────────────────────
@router.get("/oauth/callback")
async def oauth_callback(request: Request, code: str = None, error: str = None):
    """
    Microsoft redirects here after user authenticates.
    We exchange the code for tokens, verify the email domain,
    auto-create/update student, and redirect to frontend with JWT.
    """

    if error:
        logger.error(f"OAuth error: {error}")
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error={error}"
        )

    if not code:
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error=no_code"
        )

    # ── Exchange code for tokens ──
    token_url = f"https://login.microsoftonline.com/{settings.MS_TENANT_ID}/oauth2/v2.0/token"
    token_data = {
        "client_id": settings.MS_CLIENT_ID,
        "client_secret": settings.MS_CLIENT_SECRET,
        "code": code,
        "redirect_uri": settings.MS_REDIRECT_URI,
        "grant_type": "authorization_code",
        "scope": "openid profile email User.Read",
    }

    async with httpx.AsyncClient() as client:
        token_response = await client.post(token_url, data=token_data)

    if token_response.status_code != 200:
        logger.error(f"Token exchange failed: {token_response.text}")
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error=token_exchange_failed"
        )

    tokens = token_response.json()
    access_token_ms = tokens.get("access_token")

    if not access_token_ms:
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error=no_access_token"
        )

    # ── Get user profile from Microsoft Graph ──
    async with httpx.AsyncClient() as client:
        graph_response = await client.get(
            "https://graph.microsoft.com/v1.0/me",
            headers={"Authorization": f"Bearer {access_token_ms}"},
        )

    if graph_response.status_code != 200:
        logger.error(f"Graph API failed: {graph_response.text}")
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error=graph_api_failed"
        )

    ms_user = graph_response.json()
    email = (ms_user.get("mail") or ms_user.get("userPrincipalName") or "").lower()
    display_name = ms_user.get("displayName", "")

    if not email:
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error=no_email"
        )

    # ── Enforce college domain ──
    domain = email.split("@")[-1]
    if domain != settings.COLLEGE_EMAIL_DOMAIN:
        logger.warning(f"Rejected non-college email: {email}")
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/auth/login-error?error=invalid_domain&domain={domain}"
        )

    # ── Auto-create or update student record ──
    existing_user = users.find_one({"email": email})

    name_parts = display_name.split(" ", 1) if display_name else ["", ""]
    first_name = name_parts[0]
    last_name = name_parts[1] if len(name_parts) > 1 else ""

    if not existing_user:
        # First-time student — create user + profile
        users.insert_one({
            "email": email,
            "firstName": first_name,
            "lastName": last_name,
            "displayName": display_name,
            "role": "student",
            "authProvider": "microsoft",
            "createdAt": datetime.utcnow(),
            "lastLogin": datetime.utcnow(),
        })

        profiles.insert_one({
            "email": email,
            "firstName": first_name,
            "lastName": last_name,
            "rollno": None,
            "rollNumber": None,
            "branch": None,
            "year": None,
            "currentYear": None,
            "cgpa": None,
            "backlogs": 0,
            "activeBacklogs": 0,
            "tenthMarks": None,
            "twelfthMarks": None,
            "phone": None,
            "skills": [],
            "projects": [],
            "experience": [],
            "certifications": [],
            "education": {},
            "socialLinks": {},
            "resumeUrl": None,
            "profilePhoto": None,
            "placementStatus": "Active",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
        })
        logger.info(f"New student created via OAuth: {email}")
    else:
        # Returning student — update last login
        users.update_one(
            {"email": email},
            {"$set": {
                "lastLogin": datetime.utcnow(),
                "displayName": display_name,
            }}
        )

    # ── Issue HireHub JWT ──
    app_token = create_access_token({
        "email": email,
        "role": "student",
        "name": display_name,
    })

    # Redirect to frontend with token
    frontend_url = (
        f"{settings.FRONTEND_URL}/auth/oauth-success"
        f"?token={app_token}"
        f"&email={email}"
        f"&name={display_name}"
        f"&role=student"
    )
    return RedirectResponse(url=frontend_url)


# ────────────────────────────────────────────
# DEV-ONLY: Mock OAuth for local testing
# (When MS_CLIENT_ID is not configured)
# ────────────────────────────────────────────
@router.post("/oauth/dev-login")
def dev_oauth_login(request: Request, data: dict):
    """
    Development-only endpoint. Simulates OAuth flow when
    Microsoft OAuth is not configured. Accepts email directly.
    """
    if settings.MS_CLIENT_ID:
        raise HTTPException(
            status_code=403,
            detail="Dev login is disabled when OAuth is configured"
        )

    email = data.get("email", "").lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    domain = email.split("@")[-1]
    if domain != settings.COLLEGE_EMAIL_DOMAIN:
        raise HTTPException(
            status_code=403,
            detail=f"Only @{settings.COLLEGE_EMAIL_DOMAIN} emails are allowed"
        )

    # Auto-create user if not exists
    existing_user = users.find_one({"email": email})
    name = data.get("name", email.split("@")[0])

    if not existing_user:
        users.insert_one({
            "email": email,
            "firstName": name,
            "lastName": "",
            "displayName": name,
            "role": "student",
            "authProvider": "dev",
            "createdAt": datetime.utcnow(),
            "lastLogin": datetime.utcnow(),
        })
        profiles.insert_one({
            "email": email,
            "firstName": name,
            "lastName": "",
            "rollno": None,
            "rollNumber": None,
            "branch": None,
            "year": None,
            "currentYear": None,
            "cgpa": None,
            "backlogs": 0,
            "activeBacklogs": 0,
            "phone": None,
            "skills": [],
            "projects": [],
            "experience": [],
            "certifications": [],
            "education": {},
            "socialLinks": {},
            "resumeUrl": None,
            "profilePhoto": None,
            "placementStatus": "Active",
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
        })
    else:
        users.update_one(
            {"email": email},
            {"$set": {"lastLogin": datetime.utcnow()}}
        )

    token = create_access_token({
        "email": email,
        "role": "student",
        "name": name,
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "student",
        "email": email,
        "name": name,
    }
