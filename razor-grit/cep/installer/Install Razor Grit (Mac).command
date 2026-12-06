#!/bin/bash
# RAZOR GRIT 2.1 - panel installer for Photoshop CC 2015.5 to 2022 (incl. 2019). by Haider Raza
cd "$(dirname "$0")"
SRC="$(pwd)/RazorGrit"
DEST="$HOME/Library/Application Support/Adobe/CEP/extensions/RazorGrit"
if [ ! -f "$SRC/CSXS/manifest.xml" ]; then
  echo "Can't find the RazorGrit folder next to this file. Unzip the whole download first."
  read -n 1 -s -r -p "Press any key to close"; exit 1
fi
mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
cp -R "$SRC" "$DEST"
xattr -dr com.apple.quarantine "$DEST" 2>/dev/null
# Allow unsigned panels (Photoshop 2015.5 = CSXS.7 ... 2022 = CSXS.11)
for v in 7 8 9 10 11 12; do defaults write "com.adobe.CSXS.$v" PlayerDebugMode 1; done
echo
echo "Installed to: $DEST"
echo
echo "1. Restart Photoshop."
echo "2. Window > Extensions > Razor Grit"
echo "3. Drag the panel tab next to Properties / Layers to dock it."
echo
read -n 1 -s -r -p "Press any key to close"
