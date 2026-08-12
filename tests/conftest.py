"""
HireHub pytest bootstrap.

Industry layout:
  unit/        pure domain logic
  api/         FastAPI route contracts via TestClient
  contracts/   OpenAPI + docs portal contracts
  smoke/       pre-production gates
  e2e/         optional full journeys (harness documented)
  fixtures/    static sample payloads
"""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
DOCS = ROOT / "docs"

# Repo root first (tests._helpers), then backend (shared.*, modules.*, main)
for path in (ROOT, BACKEND):
    if str(path) not in sys.path:
        sys.path.insert(0, str(path))


@pytest.fixture(scope="session")
def repo_root() -> Path:
    return ROOT


@pytest.fixture(scope="session")
def docs_root() -> Path:
    return DOCS


@pytest.fixture(scope="session")
def backend_root() -> Path:
    return BACKEND


@pytest.fixture(scope="session")
def app():
    """Lazy-import FastAPI app (connects to configured Mongo)."""
    from main import app as fastapi_app

    return fastapi_app


@pytest.fixture()
def client(app):
    from fastapi.testclient import TestClient

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="session")
def settings():
    from shared.core.config import settings as app_settings

    return app_settings


@pytest.fixture()
def student_token(settings):
    from tests._helpers import mint_access_token

    return mint_access_token(
        email="student.test@vvit.net",
        role="student",
        secret=settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
        minutes=120,
    )


@pytest.fixture()
def cdc_member_token(settings):
    from tests._helpers import mint_access_token

    return mint_access_token(
        email="cdc.member@vvit.net",
        role="cdc_member",
        secret=settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
        minutes=120,
    )


@pytest.fixture()
def cdc_director_token(settings):
    from tests._helpers import mint_access_token

    return mint_access_token(
        email="director@vvit.net",
        role="cdc_director",
        secret=settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
        minutes=120,
    )


def pytest_configure(config):
    config.addinivalue_line("markers", "unit: fast pure-logic tests")
    config.addinivalue_line("markers", "api: FastAPI TestClient tests")
    config.addinivalue_line("markers", "integration: needs live MongoDB")
    config.addinivalue_line("markers", "smoke: pre-production gates")
    config.addinivalue_line("markers", "contract: API/docs contracts")
    config.addinivalue_line("markers", "e2e: full-stack journeys")
