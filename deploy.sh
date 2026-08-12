#!/bin/bash
# HireHub Docker Deployment Script
set -euo pipefail

echo "=================================================="
echo "HireHub - Docker deployment"
echo "=================================================="
echo ""

if [ ! -f .env ]; then
  echo "Missing .env — copy and fill values first:"
  echo "  cp .env.example .env"
  exit 1
fi

set -a
# shellcheck disable=SC1091
source ./.env
set +a

if [ -z "${MONGO_URL:-}" ]; then
  echo "ERROR: MONGO_URL is not set in .env"
  exit 1
fi

if [ -z "${SECRET_KEY:-}" ] || [ "$SECRET_KEY" = "change-me-to-a-long-random-string" ] || [ "$SECRET_KEY" = "change-me" ]; then
  echo "WARNING: SECRET_KEY looks like a placeholder. Set a strong secret before production."
fi

echo "MongoDB: $MONGO_URL"
echo "Database: ${DB_NAME:-hirehub_db}"
echo "Frontend URL: ${FRONTEND_APP_URL:-unset}"
echo "API URL: ${API_PUBLIC_URL:-unset}"
echo "Token lifetime (min): ${ACCESS_TOKEN_EXPIRE_MINUTES:-480}"
echo ""

echo "Stopping previous stack..."
docker compose down 2>/dev/null || true

echo "Building images (backend + frontend)..."
docker compose build

echo "Starting containers..."
docker compose up -d

echo "Waiting for health..."
for i in $(seq 1 30); do
  if docker compose ps | grep -q "healthy"; then
    break
  fi
  sleep 2
done

echo ""
echo "Status:"
docker compose ps

FRONTEND_PORT="${FRONTEND_HOST_PORT:-9080}"
BACKEND_PORT="${BACKEND_HOST_PORT:-9020}"

echo ""
if curl -fsS "http://localhost:${FRONTEND_PORT}" >/dev/null; then
  echo "Frontend OK  → http://localhost:${FRONTEND_PORT}"
else
  echo "Frontend not responding yet on :${FRONTEND_PORT}"
fi

if curl -fsS "http://localhost:${BACKEND_PORT}/openapi.json" >/dev/null; then
  echo "Backend OK   → http://localhost:${BACKEND_PORT}/docs (API swagger)"
else
  echo "Backend not responding yet on :${BACKEND_PORT}"
fi

echo ""
echo "Useful commands:"
echo "  docker compose logs -f"
echo "  docker compose restart"
echo "  docker compose down"
echo "  docker compose up -d --build"
echo ""
echo "App URLs:"
echo "  Landing      → http://localhost:${FRONTEND_PORT}/"
echo "  Docs portal  → http://localhost:${FRONTEND_PORT}/docs"
echo "  API swagger  → http://localhost:${BACKEND_PORT}/docs"
echo ""
echo "Production tip: put a reverse proxy (Caddy/Nginx/Cloudflare) in front of :${FRONTEND_PORT}"
echo "and keep VITE_API_URL empty so /api, /auth, and /queries are proxied by the frontend container."
echo "JWT silent refresh uses POST /auth/refresh (ACCESS_TOKEN_EXPIRE_MINUTES default 480)."
echo "Frontend image build context is the repo root so docs/ is bundled into /doc-files."
