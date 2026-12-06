#!/bin/bash
# Bundles the 2023-2026 download: .ccx, unzipped plugin folder, installer scripts and guide.
set -e
cd "$(dirname "$0")/.."
NAME="RazorGrit 2.1 for Photoshop 2023-2026"
T=$(mktemp -d); D="$T/$NAME"; mkdir -p "$D/RazorGrit plugin folder"
cp dist/RazorGrit-2.1.0.ccx "$D/"
(cd "$D/RazorGrit plugin folder" && unzip -q "$OLDPWD/dist/RazorGrit-2.1.0.ccx")
cp installer/uxp/*.bat installer/uxp/*.command "$D/"
sed 's/$/\r/' "installer/uxp/HOW TO INSTALL.txt" > "$D/HOW TO INSTALL.txt"
chmod +x "$D/"*.command
rm -f dist/RazorGrit-2.1-Photoshop2023-2026.zip
(cd "$T" && zip -qr "$OLDPWD/dist/RazorGrit-2.1-Photoshop2023-2026.zip" "$NAME")
rm -rf "$T"
echo "Built dist/RazorGrit-2.1-Photoshop2023-2026.zip"
