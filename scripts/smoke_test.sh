#!/usr/bin/env bash
# End-to-end smoke test on a THROWAWAY copy of the whole stack (own database, own photo storage, port 8001).
# Your running app and its data are not touched. Usage: ./scripts/smoke_test.sh
set -euo pipefail
cd "$(dirname "$0")/.."
C=(docker compose -p nagarseva-smoke -f docker-compose.yml -f scripts/smoke.compose.yml)
cleanup() { "${C[@]}" down -v >/dev/null 2>&1 || true; }
trap cleanup EXIT
echo "==> Starting a throwaway stack (database, MinIO, app on 127.0.0.1:8001)"
"${C[@]}" up -d --build >/dev/null 2>&1
for _ in $(seq 1 90); do curl -fs http://127.0.0.1:8001/api/health >/dev/null 2>&1 && break; sleep 2; done
"${C[@]}" exec -T -w /app/backend api python /app/scripts/smoke_test.py
