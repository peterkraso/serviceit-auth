#!/usr/bin/env bash
# Etap 06: wdrożenie artefaktu na środowisko testowe i test dymny (smoke test).
# Środowisko testowe jest tworzone od zera z samej paczki – bez kodu z repozytorium.
set -euo pipefail
ARTIFACT=$(ls dist/*.tar.gz | head -1)
TARGET=$(mktemp -d)
PORT=${PORT:-3100}
export PORT
export JWT_SECRET=${JWT_SECRET:?Brak JWT_SECRET dla środowiska testowego}

echo "Wdrażanie ${ARTIFACT} do ${TARGET}"
tar -xzf "${ARTIFACT}" -C "${TARGET}"
(cd "${TARGET}" && npm ci --omit=dev --silent)

node "${TARGET}/src/server.js" > "${TARGET}/app.log" 2>&1 &
APP_PID=$!
trap 'kill ${APP_PID} 2>/dev/null || true' EXIT

for _ in $(seq 1 20); do
  curl -fs "http://localhost:${PORT}/health" > /dev/null && break
  sleep 0.5
done

BASE="http://localhost:${PORT}"
echo "Smoke test 1/3: GET /health"
curl -fs "${BASE}/health"; echo
EMAIL="smoke-$(date +%s)@example.com"
PASS=$(node -e "console.log(require('crypto').randomBytes(12).toString('base64url'))")
echo "Smoke test 2/3: rejestracja"
curl -fs -X POST "${BASE}/api/auth/register" -H 'Content-Type: application/json' \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASS}\",\"firstName\":\"Smoke\",\"lastName\":\"Test\"}"; echo
echo "Smoke test 3/3: logowanie"
curl -fs -X POST "${BASE}/api/auth/login" -H 'Content-Type: application/json' \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASS}\"}" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const r=JSON.parse(d);if(!r.token)process.exit(1);console.log('token JWT otrzymany, rola:',r.user.role)})"
echo "Wdrożenie na środowisko testowe zakończone powodzeniem"
