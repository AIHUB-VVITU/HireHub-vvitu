#!/usr/bin/env bash
# HireHub local development — start backend + frontend together
# Usage (from repo root OR anywhere):
#   ./scripts/dev.sh
#   ./scripts/dev.sh --no-install
#   ./scripts/dev.sh --backend-only
#   ./scripts/dev.sh --frontend-only
#
# Stop: Ctrl+C (kills both processes cleanly)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

BACKEND_DIR="$ROOT/backend"
FRONTEND_DIR="$ROOT/frontend"
LOG_DIR="$ROOT/scripts/.dev-logs"
BACKEND_LOG="$LOG_DIR/backend.log"
FRONTEND_LOG="$LOG_DIR/frontend.log"
BACKEND_PID=""
FRONTEND_PID=""

DO_INSTALL=1
RUN_BACKEND=1
RUN_FRONTEND=1

for arg in "$@"; do
  case "$arg" in
    --no-install) DO_INSTALL=0 ;;
    --backend-only) RUN_FRONTEND=0 ;;
    --frontend-only) RUN_BACKEND=0 ;;
    -h|--help)
      sed -n '2,12p' "$0"
      exit 0
      ;;
  esac
done

mkdir -p "$LOG_DIR"

divider() {
  echo ""
  echo "=================================================="
  echo "$1"
  echo "=================================================="
}

cleanup() {
  echo ""
  echo "Shutting down HireHub local stack..."
  if [[ -n "${FRONTEND_PID}" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
    wait "$FRONTEND_PID" 2>/dev/null || true
  fi
  if [[ -n "${BACKEND_PID}" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
    wait "$BACKEND_PID" 2>/dev/null || true
  fi
  # Kill process groups started in background if still alive
  pkill -P $$ 2>/dev/null || true
  echo "Stopped. Logs kept at: $LOG_DIR"
  exit 0
}
trap cleanup INT TERM EXIT

divider "HireHub local stack"

# ---------- Prerequisites ----------
if [[ ! -f "$ROOT/.env" ]]; then
  echo "WARNING: .env not found at repo root."
  if [[ -f "$ROOT/.env.example" ]]; then
    echo "  Tip: cp .env.example .env   then set MONGO_URL for local Mongo (e.g. mongodb://localhost:27017)"
  fi
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "ERROR: python3 is required for the backend."
  exit 1
fi

if [[ "$RUN_FRONTEND" -eq 1 ]] && ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: npm is required for the frontend."
  exit 1
fi

# Soft Mongo check (backend still starts; DB features need Mongo)
if command -v nc >/dev/null 2>&1; then
  if nc -z localhost 27017 2>/dev/null; then
    echo "MongoDB: reachable on localhost:27017"
  else
    echo "WARNING: MongoDB not reachable on localhost:27017"
    echo "  External tracking APIs need Mongo. Start your local Mongo (or Atlas) before testing."
  fi
fi

# ---------- Install deps (optional) ----------
if [[ "$DO_INSTALL" -eq 1 ]]; then
  if [[ "$RUN_BACKEND" -eq 1 ]]; then
    echo "Ensuring backend Python packages..."
    python3 -m pip install -q -r "$BACKEND_DIR/requirements.txt" || {
      echo "WARNING: pip install had issues — continuing if packages already present."
    }
  fi
  if [[ "$RUN_FRONTEND" -eq 1 ]]; then
    if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
      echo "Installing frontend npm packages (first run)..."
      (cd "$FRONTEND_DIR" && npm install)
    else
      echo "Frontend node_modules: present (skip npm install; use without --no-install to force later)"
    fi
  fi
fi

# ---------- Start backend ----------
if [[ "$RUN_BACKEND" -eq 1 ]]; then
  divider "Starting backend (FastAPI)"
  (
    cd "$BACKEND_DIR"
    # Prefer repo-root .env if tools load from cwd; config usually reads env itself
    export PYTHONUNBUFFERED=1
    python3 main.py
  ) >"$BACKEND_LOG" 2>&1 &
  BACKEND_PID=$!
  echo "Backend PID: $BACKEND_PID"
  echo "Backend log: $BACKEND_LOG"

  # Wait briefly for health
  for i in 1 2 3 4 5 6 7 8 9 10; do
    if curl -sf "http://127.0.0.1:8000/health" >/dev/null 2>&1 \
      || curl -sf "http://127.0.0.1:8000/" >/dev/null 2>&1; then
      echo "Backend: UP → http://localhost:8000"
      echo "Swagger:     http://localhost:8000/docs"
      break
    fi
    if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
      echo "ERROR: Backend exited early. Last log lines:"
      tail -n 40 "$BACKEND_LOG" || true
      exit 1
    fi
    sleep 1
    if [[ "$i" -eq 10 ]]; then
      echo "WARNING: Backend did not respond on :8000 yet — check $BACKEND_LOG"
      echo "  (Port may differ if API_PORT is set in .env)"
      tail -n 20 "$BACKEND_LOG" || true
    fi
  done
fi

# ---------- Start frontend ----------
if [[ "$RUN_FRONTEND" -eq 1 ]]; then
  divider "Starting frontend (Vite)"
  (
    cd "$FRONTEND_DIR"
    # Local Vite → local API (override empty Docker-style VITE_API_URL)
    export VITE_API_URL="${VITE_API_URL:-http://localhost:8000}"
    npm run dev -- --host 127.0.0.1 --port 5173
  ) >"$FRONTEND_LOG" 2>&1 &
  FRONTEND_PID=$!
  echo "Frontend PID: $FRONTEND_PID"
  echo "Frontend log: $FRONTEND_LOG"
  sleep 2
  if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
    echo "ERROR: Frontend exited early. Last log lines:"
    tail -n 40 "$FRONTEND_LOG" || true
    exit 1
  fi
  echo "Frontend: UP → http://localhost:5173"
  echo "Docs:          http://localhost:5173/docs"
  echo "External tracking guide: http://localhost:5173/docs/features/EXTERNAL_APPLICATION_TRACKING"
fi

divider "Ready — test External Application Tracking"
cat <<'EOF'
Quick manual test path
----------------------
1) Open http://localhost:5173
2) CDS Member / Director: Create Drive → Application Channel = External
   - paste a company URL (https://...)
   - add short student instructions
3) Approve if pending (Director)
4) Student: open drive → "Apply on Company Website" → confirm "Yes, I applied"
5) CDS: expand drive → External Tracking Funnel → Import company list (CSV)

Useful commands while running
-----------------------------
  tail -f scripts/.dev-logs/backend.log
  tail -f scripts/.dev-logs/frontend.log

Stop both: Ctrl+C

EOF

# Keep script alive while children run
while true; do
  if [[ "$RUN_BACKEND" -eq 1 ]] && ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "Backend process ended. See $BACKEND_LOG"
    exit 1
  fi
  if [[ "$RUN_FRONTEND" -eq 1 ]] && ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
    echo "Frontend process ended. See $FRONTEND_LOG"
    exit 1
  fi
  sleep 2
done
