#!/usr/bin/env bash
# Lokalne uruchomienie tych samych etapów co w .github/workflows/ci-cd.yml.
# Zatrzymuje się na pierwszym nieudanym etapie (jak needs: w GitHub Actions).
set -uo pipefail
stage() {
  local name="$1"; shift
  echo; echo "=== ${name} ==="
  if "$@"; then echo "--- ${name}: OK"; else echo "--- ${name}: NIEPOWODZENIE – pipeline zatrzymany, wdrożenie NIE zostało wykonane"; exit 1; fi
}
echo "Pipeline CI/CD | commit $(git rev-parse --short HEAD) | gałąź $(git rev-parse --abbrev-ref HEAD) | $(date '+%Y-%m-%d %H:%M:%S')"
stage "01 Commit / Push"  git log -1 --format='%h %s'
stage "02 Build"          bash -c "npm ci --silent && find src test -name '*.js' -print0 | xargs -0 -n1 node --check && echo 'składnia OK'"
stage "03 Testy automatyczne" npm run --silent test:coverage
stage "04 Analiza jakości (Quality Gate)" bash -c "npm run --silent lint && echo 'ESLint: 0 błędów, 0 ostrzeżeń' && npm run --silent audit:deps"
stage "05 Przygotowanie artefaktu" ./scripts/package.sh
stage "06 Deployment na środowisko testowe" env JWT_SECRET="ci-$(date +%s)" ./scripts/deploy-test.sh
echo; echo "PIPELINE ZAKOŃCZONY POWODZENIEM"
