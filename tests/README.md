# HireHub tests — industry layout

Pre-production quality gate for HireHub-vvitu (same discipline as large product suites; HireHub-shaped domains).

## Layout

```text
tests/
  conftest.py          # path bootstrap, app/client/token fixtures
  _helpers.py          # builders + JWT minting
  requirements.txt
  unit/                # pure domain logic (fast)
  api/                 # FastAPI TestClient / route contracts
  contracts/           # OpenAPI + docs nav contracts
  smoke/               # release gates (docker/docs/token policy)
  e2e/                 # journey catalog + future Playwright harness
  fixtures/            # sample JSON payloads
```

## Markers

| Marker | Meaning |
|--------|---------|
| `unit` | No HTTP required |
| `api` | Uses FastAPI `TestClient` |
| `integration` | Needs Mongo + seeded users for full assert |
| `contract` | Docs/OpenAPI contracts |
| `smoke` | Must pass before `./deploy.sh` |
| `e2e` | Full browser journeys (catalog today) |

## Run

```bash
# from HireHub-vvitu/
pip install -r backend/requirements.txt
pip install -r tests/requirements.txt

# Readable gate (lists every PASSED / explains DESELECTED)
./scripts/run_tests.sh

# Or manually (verbose):
python3 -m pytest -m "unit or smoke or contract" -v
python3 -m pytest -m "api" -v -rs
python3 -m pytest -v
```

### How to read `./scripts/run_tests.sh` output

| Word | Meaning |
|------|---------|
| **PASSED** | Ran and succeeded |
| **FAILED** | Must fix before deploy |
| **DESELECTED** | Not run in this phase (marker filter) — **not a failure** |
| **SKIPPED** | Started but opted out (e.g. no seeded Mongo user) |

Phase 1 = required (`unit` + `contract` + `smoke`).  
Phase 2 = `api` route wiring (listed in detail; may skip without seed data).

## What this protects

- Eligibility SSOT (`shared/utils/eligibility.py`)
- Application status vocabulary
- Director approval snapshot / history shaping
- Onboarding gate middleware
- JWT lifetime policy (≥ 8h)
- OpenAPI critical paths + `/auth/refresh`
- Docs portal `nav.json` ↔ markdown files
- Docker/nginx docs + auth proxy release gates
- **External application tracking** (click ≠ applied, confirm, CSV company-confirm, funnel)

## External tracking tests (new)

```bash
# Fast logic (no Mongo required)
python3 -m pytest tests/unit/test_external_tracking.py -v

# Live Mongo API journey (seeds/cleans exttrack.* users)
python3 -m pytest tests/api/test_external_tracking_api.py -v
```

Covers: redirect-only → self-confirm → block internal apply → CDS funnel → CSV import → My Applications enrichment.

## Next upgrades (optional)

1. Seed test users in Mongo for green `integration` paths
2. Playwright under `tests/e2e/` for the five catalogued journeys
3. CI job: `pytest -m "unit or smoke or contract or api"`
