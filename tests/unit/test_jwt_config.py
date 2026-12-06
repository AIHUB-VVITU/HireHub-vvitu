"""Unit tests — JWT / session policy constants."""
import pytest

from shared.core.config import ACCESS_TOKEN_EXPIRE_MINUTES


pytestmark = pytest.mark.unit


def test_access_token_lifetime_is_at_least_eight_hours():
    """Silent refresh product policy: ≥ 8h access token."""
    assert ACCESS_TOKEN_EXPIRE_MINUTES >= 480
