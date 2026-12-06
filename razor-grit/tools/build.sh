#!/usr/bin/env bash
# Package the UXP plugin into an installable .ccx (a zip with manifest.json at its root).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(python3 -c "import json;print(json.load(open('plugin/manifest.json'))['version'])")
OUT="dist/RazorGrit-${VERSION}.ccx"
mkdir -p dist && rm -f "$OUT"
node tools/smoke.js
(cd plugin && zip -qr "../$OUT" . -x '.*')
echo "Built $OUT"
