#!/usr/bin/env bash
# HireHub pre-production test gate — readable for any developer
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

divider() {
  echo ""
  echo "=================================================="
  echo "$1"
  echo "=================================================="
}

legend() {
  cat <<'EOF'

How to read this report
-----------------------
  PASSED      Test ran and succeeded.
  FAILED      Test ran and must be fixed before deploy.
  DESELECTED  Test exists but was NOT run in this phase
              (excluded by marker filter — normal, not a failure).
  SKIPPED     Test started but opted out (e.g. missing seed user).

Markers
-------
  unit       Fast domain logic (eligibility, status, approvals, JWT)
  contract   Docs nav.json ↔ markdown contracts
  smoke      Docker/nginx/docs/token release gates (required)
  api        FastAPI route wiring (/auth/refresh, approvals, OpenAPI)
  integration  Needs live Mongo + seeded users for full asserts
  e2e        Browser journeys (catalog today; Playwright later)

EOF
}

divider "HireHub test gate"

if ! python3 -m pytest --version >/dev/null 2>&1; then
  echo "pytest not found. Install:"
  echo "  python3 -m pip install -r backend/requirements.txt"
  echo "  python3 -m pip install -r tests/requirements.txt"
  exit 1
fi

legend

# ---------- Phase 1: required ----------
divider "Phase 1/2 — REQUIRED (unit + contract + smoke)"
echo "These must all PASS before ./deploy.sh"
echo ""

python3 -m pytest -m "unit or contract or smoke" -v --tb=short --color=yes

echo ""
echo "Why some tests show as DESELECTED in Phase 1?"
echo "  → api / integration / e2e tests are intentionally left for Phase 2"
echo "    (or future work). Deselected ≠ failed."
echo ""
echo "Tests excluded from Phase 1 (deselected here):"
python3 -m pytest -m "not (unit or contract or smoke)" --collect-only -q 2>/dev/null \
  | sed -n 's/^tests\//  - tests\//p' \
  || true

# ---------- Phase 2: api ----------
divider "Phase 2/2 — API route wiring (informative)"
echo "Validates OpenAPI paths + /auth/refresh + approval endpoints."
echo "Some cases may SKIP if seeded users are missing — that is OK for local."
echo ""

set +e
python3 -m pytest -m "api" -v --tb=short --color=yes -rs
API_STATUS=$?
set -e

echo ""
if [ "$API_STATUS" -eq 0 ]; then
  echo "API phase: PASS"
else
  echo "API phase: completed with failures/skips (exit $API_STATUS)."
  echo "Required Phase 1 already passed — review API output above if needed."
fi

divider "Summary for developers"
cat <<EOF
Required gate (Phase 1): PASS
  - unit + contract + smoke all green

API phase (Phase 2): see detailed list above
  - PASSED lines = route checks OK
  - SKIPPED lines = usually missing seed user in Mongo (not a product bug)
  - DESELECTED in Phase 1 = those tests belong to another marker (normal)

Next step:
  ./deploy.sh

Re-run one group:
  python3 -m pytest -m unit -v
  python3 -m pytest -m contract -v
  python3 -m pytest -m smoke -v
  python3 -m pytest -m api -v

Full suite:
  python3 -m pytest -v
EOF
