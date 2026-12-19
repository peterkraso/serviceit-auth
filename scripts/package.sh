#!/usr/bin/env bash
# Etap 05: przygotowanie artefaktu – paczka nowej wersji aplikacji.
set -euo pipefail
VERSION=$(node -p "require('./package.json').version")
SHA=$(git rev-parse --short HEAD 2>/dev/null || echo local)
NAME="serviceit-api-${VERSION}-${SHA}"
mkdir -p dist
tar -czf "dist/${NAME}.tar.gz" src package.json package-lock.json
echo "${NAME}" > dist/ARTIFACT_NAME
echo "Artefakt: dist/${NAME}.tar.gz ($(du -h "dist/${NAME}.tar.gz" | cut -f1))"
