#!/usr/bin/env bash
# Tests, screenshots and packages HR COLOR LAB.
#   dist/HR-COLOR-LAB-<v>.ccx                         the plugin (double-click to install)
#   dist/HR-COLOR-LAB-<v>-Setup.exe                   Windows setup wizard
#   dist/HR-COLOR-LAB-<v>-Mac-Installer.zip           Mac installer app
#   dist/HR-COLOR-LAB-<v>-Photoshop2023-2026.zip      everything: both wizards, .ccx, plugin folder, scripts, guide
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
bash tools/build_installers.sh
node tools/test_installers.js | tail -1
[ -f "dist/HR-COLOR-LAB-$V-Setup.exe" ] && cp "dist/HR-COLOR-LAB-$V-Setup.exe" "$D/HR COLOR LAB Setup (Windows).exe"
unzip -q "dist/HR-COLOR-LAB-$V-Mac-Installer.zip" -d "$D"
mv "$D/HR COLOR LAB Installer.app" "$D/HR COLOR LAB Installer (Mac).app"
cp "dist/HR-COLOR-LAB-$V.ccx" "$D/"
cp -R plugin/. "$D/HR COLOR LAB plugin folder/"
cp installer/*.bat installer/*.command "$D/"
sed 's/$/\r/' "installer/HOW TO INSTALL.txt" > "$D/HOW TO INSTALL.txt"
chmod +x "$D/"*.command
rm -f "dist/HR-COLOR-LAB-$V-Photoshop2023-2026.zip"
(cd "$T" && zip -qr -X "$OLDPWD/dist/HR-COLOR-LAB-$V-Photoshop2023-2026.zip" "HR COLOR LAB $V for Photoshop 2023-2026")
rm -rf "$T"
echo "Built dist/HR-COLOR-LAB-$V-Photoshop2023-2026.zip"
