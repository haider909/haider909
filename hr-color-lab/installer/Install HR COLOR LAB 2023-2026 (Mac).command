#!/bin/bash
# HR COLOR LAB 1.2 - installer for Photoshop 2023-2026 (Mac). by Haider Raza
cd "$(dirname "$0")"
CCX="$(pwd)/HR-COLOR-LAB-1.2.0.ccx"
PLUG="$(pwd)/HR COLOR LAB plugin folder"
[ -f "$CCX" ] || { echo "Can't find HR-COLOR-LAB-1.2.0.ccx next to this file. Unzip the whole download first."; read -n 1 -s; exit 1; }
if pgrep -fq "Adobe Photoshop 20[0-9][0-9].app/Contents/MacOS"; then
  echo "Photoshop is open. Save your work, quit Photoshop, then run this again."; read -n 1 -s; exit 1
fi
# Method 1: Adobe's own plugin installer (comes with the Creative Cloud app)
UPIA="/Library/Application Support/Adobe/Adobe Desktop Common/RemoteComponents/UPI/UnifiedPluginInstallerAgent/UnifiedPluginInstallerAgent.app/Contents/MacOS/UnifiedPluginInstallerAgent"
if [ -x "$UPIA" ]; then
  echo "[1] Installing with Adobe's plugin installer..."
  if "$UPIA" --install "$CCX"; then echo; echo "Done. Open Photoshop: Plugins > HR COLOR LAB"; read -n 1 -s; exit 0; fi
  echo "Adobe's installer didn't finish. Trying the next method..."
else
  echo "[1] Adobe's plugin installer wasn't found (is the Creative Cloud app installed?)."
fi
# Method 2: copy into each Photoshop 2023+ Plug-ins folder (asks for your Mac password)
echo; echo "[2] Copying into Photoshop's Plug-ins folder (your Mac password may be asked)..."
n=0
for app in /Applications/Adobe\ Photoshop\ 202[3-9]; do
  [ -d "$app/Plug-ins" ] || continue
  sudo rm -rf "$app/Plug-ins/HR COLOR LAB"
  sudo cp -R "$PLUG" "$app/Plug-ins/HR COLOR LAB" && { echo "  installed in $app/Plug-ins/HR COLOR LAB"; n=1; }
done
[ $n = 1 ] && echo "Done. Open Photoshop: Plugins > HR COLOR LAB" || echo "No Photoshop 2023 or newer found in /Applications. Use method 3 in HOW TO INSTALL.txt."
read -n 1 -s -r -p "Press any key to close"
