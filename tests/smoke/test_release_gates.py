"""Smoke tests — release gate before docker production build."""
from pathlib import Path

import pytest


pytestmark = pytest.mark.smoke


def test_frontend_docs_plugin_exists(repo_root: Path):
    assert (repo_root / "frontend" / "vite.docsPlugin.js").is_file()


def test_docker_frontend_copies_docs(repo_root: Path):
    dockerfile = (repo_root / "frontend" / "Dockerfile").read_text(encoding="utf-8")
    assert "COPY docs/" in dockerfile
    compose = (repo_root / "docker-compose.yml").read_text(encoding="utf-8")
    assert "dockerfile: frontend/Dockerfile" in compose
    assert "context: ." in compose


def test_nginx_serves_doc_files(repo_root: Path):
    nginx = (repo_root / "frontend" / "nginx.conf").read_text(encoding="utf-8")
    assert "location /doc-files/" in nginx
    assert "location ~ ^/(api|auth|queries)/" in nginx


def test_access_token_env_example_is_eight_hours(repo_root: Path):
    example = (repo_root / ".env.example").read_text(encoding="utf-8")
    assert "ACCESS_TOKEN_EXPIRE_MINUTES=480" in example
