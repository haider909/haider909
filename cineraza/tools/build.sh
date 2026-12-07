#!/usr/bin/env bash
# Tests, screenshots and packages CINERAZA.
#   dist/CINERAZA-<v>.ccx                         the plugin (double-click to install)
#   dist/CINERAZA-<v>-Photoshop2023-2026.zip      .ccx + plain plugin folder + installers + guide
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(node -e "console.log(require('./plugin/manifest.json').version)")
node tools/smoke.js | tail -1
node tools/build_preview.js
node tools/shots.js
mkdir -p dist && rm -f "dist/CINERAZA-$V.ccx"
(cd plugin && zip -qr -X "../dist/CINERAZA-$V.ccx" . -x '.*')
echo "Built dist/CINERAZA-$V.ccx"
T=$(mktemp -d); D="$T/CINERAZA $V for Photoshop 2023-2026"; mkdir -p "$D/CINERAZA plugin folder"
cp "dist/CINERAZA-$V.ccx" "$D/"
cp -R plugin/. "$D/CINERAZA plugin folder/"
cp installer/*.bat installer/*.command "$D/"
sed 's/$/\r/' "installer/HOW TO INSTALL.txt" > "$D/HOW TO INSTALL.txt"
chmod +x "$D/"*.command
rm -f "dist/CINERAZA-$V-Photoshop2023-2026.zip"
(cd "$T" && zip -qr -X "$OLDPWD/dist/CINERAZA-$V-Photoshop2023-2026.zip" "CINERAZA $V for Photoshop 2023-2026")
rm -rf "$T"
echo "Built dist/CINERAZA-$V-Photoshop2023-2026.zip"
