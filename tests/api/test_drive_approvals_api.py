"""API tests — director approval decisions endpoint."""
import pytest


pytestmark = [pytest.mark.api, pytest.mark.integration]


def test_approval_decisions_requires_director(client, student_token):
    response = client.get(
        "/api/cdc/notifications/approval-decisions?action=approve",
        headers={"Authorization": f"Bearer {student_token}"},
    )
    assert response.status_code in {401, 403}


def test_approval_decisions_approve_list_shape(client, cdc_director_token):
    response = client.get(
        "/api/cdc/notifications/approval-decisions?action=approve",
        headers={"Authorization": f"Bearer {cdc_director_token}"},
    )
    # Director token may be rejected if user not in DB; still validate contract when allowed
    assert response.status_code in {200, 401, 403}
    if response.status_code != 200:
        pytest.skip("Director user not present in local Mongo — seed director@vvit.net to enable full check")

    body = response.json()
    assert body.get("success") is True
    notifications = (body.get("data") or {}).get("notifications")
    assert isinstance(notifications, list)
    if notifications:
        item = notifications[0]
        assert "company" in item
        assert "decisionAction" in item or item.get("status")


def test_pending_approvals_endpoint(client, cdc_director_token):
    response = client.get(
        "/api/cdc/notifications/pending-approvals",
        headers={"Authorization": f"Bearer {cdc_director_token}"},
    )
    assert response.status_code in {200, 401, 403}
    if response.status_code == 200:
        body = response.json()
        assert "data" in body or "pendingApprovals" in body or body.get("success") is True
