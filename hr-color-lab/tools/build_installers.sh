#!/usr/bin/env bash
# Builds the install wizards from dist/HR-COLOR-LAB-<v>.ccx (made by tools/build.sh):
#   dist/HR-COLOR-LAB-<v>-Setup.exe           Windows setup wizard (NSIS 3; skipped if makensis is missing)
#   dist/HR-COLOR-LAB-<v>-Mac-Installer.zip   "HR COLOR LAB Installer.app" (native dialogs)
# Artwork: tools/make_installer_art.js + tools/art_convert.py (run when installer/art is missing).
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(node -e "console.log(require('./plugin/manifest.json').version)")
CCXN="HR-COLOR-LAB-$V.ccx"
[ -f "dist/$CCXN" ] || { echo "dist/$CCXN is missing: run tools/build.sh" >&2; exit 1; }
[ -f installer/art/icon.icns ] || { node tools/make_installer_art.js; python3 tools/art_convert.py; }
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
sed 's/$/\r/' "installer/HOW TO INSTALL.txt" > "$W/guide.txt"

# ---------- Windows: Setup.exe ----------
if command -v makensis >/dev/null 2>&1; then
  makensis -V2 -DVERSION="$V" -DCCX="$PWD/dist/$CCXN" -DCCXNAME="$CCXN" -DPLUGDIR="$PWD/plugin" \
    -DGUIDE="$W/guide.txt" -DART="$PWD/installer/art" -DOUTFILE="$PWD/dist/HR-COLOR-LAB-$V-Setup.exe" \
    installer/windows/setup.nsi | grep -v "Insecure filename" || true
  [ -f "dist/HR-COLOR-LAB-$V-Setup.exe" ] || { echo "makensis failed" >&2; exit 1; }
  echo "Built dist/HR-COLOR-LAB-$V-Setup.exe"
else
  echo "makensis not found (apt install nsis / brew install makensis): skipping the Windows wizard" >&2
fi

# ---------- Mac: HR COLOR LAB Installer.app ----------
A="$W/HR COLOR LAB Installer.app"
mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources"
sed "s/__VERSION__/$V/g" installer/mac/Info.plist > "$A/Contents/Info.plist"
printf 'APPL????' > "$A/Contents/PkgInfo"
sed "s/__VERSION__/$V/g" installer/mac/installer.sh > "$A/Contents/MacOS/install-wizard"
chmod 755 "$A/Contents/MacOS/install-wizard"
cp installer/art/icon.icns "$A/Contents/Resources/AppIcon.icns"
cp "dist/$CCXN" "installer/HOW TO INSTALL.txt" "$A/Contents/Resources/"
cp -R plugin "$A/Contents/Resources/plugin"
rm -f "dist/HR-COLOR-LAB-$V-Mac-Installer.zip"
(cd "$W" && zip -qr -X "$OLDPWD/dist/HR-COLOR-LAB-$V-Mac-Installer.zip" "HR COLOR LAB Installer.app")
echo "Built dist/HR-COLOR-LAB-$V-Mac-Installer.zip"
