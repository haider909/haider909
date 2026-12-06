#!/usr/bin/env bash
# Builds all three: the UXP .ccx (PS 2023+), the Classic .jsx and the CEP panel zip (PS 2015.5-2022).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(python3 -c "import json;print(json.load(open('plugin/manifest.json'))['version'])")
OUT="dist/RazorGrit-${VERSION}.ccx"
mkdir -p dist && rm -f "$OUT"
node tools/smoke.js
node tools/build_classic.js
node tools/smoke_classic.js | tail -1
node tools/build_cep.js
node tools/smoke_cep.js | tail -1
(cd plugin && zip -qr "../$OUT" . -x '.*')
echo "Built $OUT"
