"""Contract tests — docs portal nav ↔ markdown files."""
import json
from pathlib import Path

import pytest


pytestmark = [pytest.mark.contract, pytest.mark.smoke]


def test_docs_nav_json_exists(docs_root: Path):
    nav_path = docs_root / "nav.json"
    assert nav_path.is_file(), "docs/nav.json is required for the docs portal"


def test_every_nav_item_has_markdown(docs_root: Path):
    nav = json.loads((docs_root / "nav.json").read_text(encoding="utf-8"))
    missing = []
    for section in nav.get("sections") or []:
        for item in section.get("items") or []:
            rel = item.get("path")
            if not rel:
                missing.append("<empty path>")
                continue
            md = docs_root / f"{rel}.md"
            if not md.is_file():
                missing.append(str(md.relative_to(docs_root)))
    assert not missing, f"nav.json points to missing markdown: {missing}"


def test_default_path_resolves(docs_root: Path):
    nav = json.loads((docs_root / "nav.json").read_text(encoding="utf-8"))
    default_path = nav.get("defaultPath")
    assert default_path
    assert (docs_root / f"{default_path}.md").is_file()


def test_workflow_docs_include_mermaid_fences(docs_root: Path):
    """Workflow pages should keep renderable Mermaid diagrams."""
    workflow_dir = docs_root / "workflows"
    assert workflow_dir.is_dir()
    mermaid_files = []
    for md in workflow_dir.glob("*.md"):
        text = md.read_text(encoding="utf-8")
        if "```mermaid" in text:
            mermaid_files.append(md.name)
    assert mermaid_files, "Expected at least one workflows/*.md with mermaid fences"
