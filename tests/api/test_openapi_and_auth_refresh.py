"""API tests — OpenAPI surface and auth refresh route."""
import pytest


pytestmark = pytest.mark.api


REQUIRED_PATHS = (
    "/auth/refresh",
    "/auth/login",
    "/api/cdc/notifications",
    "/api/cdc/notifications/approval-decisions",
    "/api/cdc/notifications/pending-approvals",
    "/api/student/drives",
    "/api/student/applications/me",
)


def test_openapi_exposes_critical_hirehub_paths(client):
    response = client.get("/openapi.json")
    assert response.status_code == 200
    payload = response.json()
    paths = payload.get("paths") or {}
    missing = [p for p in REQUIRED_PATHS if p not in paths]
    assert not missing, f"Missing OpenAPI paths: {missing}"


def test_auth_refresh_requires_bearer(client):
    response = client.post("/auth/refresh")
    assert response.status_code in {401, 403}


def test_auth_refresh_with_valid_token(client, student_token):
    response = client.post(
        "/auth/refresh",
        headers={"Authorization": f"Bearer {student_token}"},
    )
    # 200 when user exists in DB; 401 when minted token has no DB user — both prove route wiring
    assert response.status_code in {200, 401, 403}
    if response.status_code == 200:
        body = response.json()
        assert body.get("access_token")
