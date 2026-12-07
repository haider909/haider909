#!/usr/bin/env bash
# Tests, screenshots and packages HR COLOR LAB.
#   dist/HR-COLOR-LAB-<v>.ccx                         the plugin (double-click to install)
#   dist/HR-COLOR-LAB-<v>-Photoshop2023-2026.zip      .ccx + plain plugin folder + installers + guide
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(node -e "console.log(require('./plugin/manifest.json').version)")
node tools/smoke.js | tail -1
node tools/build_preview.js
node tools/shots.js
mkdir -p dist && rm -f "dist/HR-COLOR-LAB-$V.ccx"
(cd plugin && zip -qr -X "../dist/HR-COLOR-LAB-$V.ccx" . -x '.*')
echo "Built dist/HR-COLOR-LAB-$V.ccx"
T=$(mktemp -d); D="$T/HR COLOR LAB $V for Photoshop 2023-2026"; mkdir -p "$D/HR COLOR LAB plugin folder"
cp "dist/HR-COLOR-LAB-$V.ccx" "$D/"
cp -R plugin/. "$D/HR COLOR LAB plugin folder/"
cp installer/*.bat installer/*.command "$D/"
sed 's/$/\r/' "installer/HOW TO INSTALL.txt" > "$D/HOW TO INSTALL.txt"
chmod +x "$D/"*.command
rm -f "dist/HR-COLOR-LAB-$V-Photoshop2023-2026.zip"
(cd "$T" && zip -qr -X "$OLDPWD/dist/HR-COLOR-LAB-$V-Photoshop2023-2026.zip" "HR COLOR LAB $V for Photoshop 2023-2026")
rm -rf "$T"
echo "Built dist/HR-COLOR-LAB-$V-Photoshop2023-2026.zip"
