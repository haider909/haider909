#!/bin/bash
# =====================================================================
#  HR COLOR LAB - Mac install wizard
#  The executable of "HR COLOR LAB Installer.app" (tools/build_installers.sh).
#  Native macOS dialogs: Welcome -> Photoshop & method -> Install -> Done,
#  plus Uninstall. Written for the bash 3.2 that ships with macOS.
#
#  Method "adobe": Adobe's own plugin installer (UnifiedPluginInstallerAgent
#                  --install <ccx>), the same as double-clicking the .ccx.
#  Method "copy":  copies the plugin into each Photoshop 2023+ Plug-ins folder
#                  (macOS asks for an administrator password).
#  Either way only one copy is left, so Photoshop never loads it twice.
#
#  For the automated tests (tools/test_installers.js) every outside tool and
#  folder can be swapped through HRCL_* environment variables.
# =====================================================================
APP_NAME="HR COLOR LAB"
VERSION="__VERSION__"
RES="${HRCL_RESOURCES:-$(cd "$(dirname "$0")/../Resources" && pwd)}"
CCX="$RES/HR-COLOR-LAB-$VERSION.ccx"
PLUG="$RES/plugin"
GUIDE="$RES/HOW TO INSTALL.txt"
ICON="$RES/AppIcon.icns"
APPS="${HRCL_APPS:-/Applications}"
UPIA="${HRCL_UPIA:-/Library/Application Support/Adobe/Adobe Desktop Common/RemoteComponents/UPI/UnifiedPluginInstallerAgent/UnifiedPluginInstallerAgent.app/Contents/MacOS/UnifiedPluginInstallerAgent}"
OSA="${HRCL_OSASCRIPT:-/usr/bin/osascript}"
PGREP="${HRCL_PGREP:-/usr/bin/pgrep}"
OPEN="${HRCL_OPEN:-/usr/bin/open}"
LOG="${HRCL_LOG:-$HOME/Library/Logs/HR COLOR LAB Installer.log}"
TITLE="$APP_NAME $VERSION"

mkdir -p "$(dirname "$LOG")" 2>/dev/null
log() { echo "$(date '+%Y-%m-%d %H:%M:%S')  $*" >>"$LOG" 2>/dev/null; }
q() { printf '%q' "$1"; }

# ---------- dialogs (AppleScript, text passed as arguments: no quoting issues) ----------
# dialog MESSAGE BUTTON... -> prints the clicked button; "" when cancelled
dialog() {
  "$OSA" - "dialog" "$ICON" "$TITLE" "$@" <<'APPLESCRIPT' 2>>"$LOG"
on run argv
  set ic to item 2 of argv
  set t to item 3 of argv
  set m to item 4 of argv
  set bl to items 5 thru -1 of argv
  try
    try
      set r to display dialog m with title t buttons bl default button (last item of bl) with icon (POSIX file ic)
    on error number n
      if n is -128 then error number -128
      set r to display dialog m with title t buttons bl default button (last item of bl) with icon note
    end try
    return button returned of r
  on error number -128
    return ""
  end try
end run
APPLESCRIPT
}
# choose PROMPT DEFAULT ITEM... -> prints the chosen item; "" when cancelled
choose() {
  "$OSA" - "choose" "$TITLE" "$@" <<'APPLESCRIPT' 2>>"$LOG"
on run argv
  set t to item 2 of argv
  set p to item 3 of argv
  set d to item 4 of argv
  set L to items 5 thru -1 of argv
  set r to choose from list L with title t with prompt p default items {d} OK button name "Install" cancel button name "Cancel"
  if r is false then return ""
  return item 1 of r
end run
APPLESCRIPT
}
# as_admin SHELL-COMMAND -> runs it as administrator (macOS password prompt)
as_admin() {
  log "admin: $1"
  "$OSA" - "admin" "$1" <<'APPLESCRIPT' >>"$LOG" 2>&1
on run argv
  do shell script (item 2 of argv) with prompt "HR COLOR LAB needs an administrator password to change Photoshop's Plug-ins folder." with administrator privileges
  return "ok"
end run
APPLESCRIPT
}
open_guide() { "$OPEN" -e "$GUIDE" >/dev/null 2>&1 || "$OPEN" "$GUIDE" >/dev/null 2>&1; }

# ---------- what is on this Mac ----------
PS_LIST=""      # Photoshop 2023+ folders, one per line
PS_NAMES=""     # "• Adobe Photoshop 2026" lines for the dialogs
find_photoshop() {
  PS_LIST=""; PS_NAMES=""
  for d in "$APPS"/Adobe\ Photoshop\ 20[2-9][0-9]; do
    [ -d "$d/Plug-ins" ] || continue
    y="${d##*Photoshop }"; y="${y:0:4}"
    case "$y" in 202[0-2]|201*|200*) continue ;; esac
    PS_LIST="$PS_LIST$d
"
    PS_NAMES="$PS_NAMES   •  $(basename "$d")
"
  done
}
have_upia() { [ -x "$UPIA" ]; }
copies() {        # existing copied installs, one per line
  echo -n "$PS_LIST" | while IFS= read -r d; do
    [ -n "$d" ] && [ -f "$d/Plug-ins/$APP_NAME/manifest.json" ] && echo "$d/Plug-ins/$APP_NAME"
  done
}
adobe_has_it() { have_upia && "$UPIA" --list all 2>/dev/null | grep -q "$APP_NAME"; }
photoshop_running() { "$PGREP" -fq "Adobe Photoshop 20[0-9][0-9].app/Contents/MacOS"; }

wait_for_photoshop_closed() {
  while photoshop_running; do
    b=$(dialog "Photoshop is open.

Save your work and quit Photoshop, then click Try Again." "Cancel" "Try Again")
    [ "$b" = "Try Again" ] || { log "cancelled: Photoshop open"; exit 0; }
  done
}

# ---------- install / remove ----------
remove_copies() {     # as administrator, if there are any
  c=$(copies)
  [ -n "$c" ] || return 0
  cmd=""
  while IFS= read -r t; do [ -n "$t" ] && cmd="$cmd rm -rf $(q "$t") || exit 1;"; done <<EOF
$c
EOF
  as_admin "$cmd"
}
install_adobe() {
  log "adobe: $UPIA --install $CCX"
  "$UPIA" --install "$CCX" >>"$LOG" 2>&1 || return 1
  remove_copies || log "couldn't remove an older copied install"
  return 0
}
install_copy() {
  if have_upia; then "$UPIA" --remove "$APP_NAME" >>"$LOG" 2>&1; fi   # avoid loading it twice
  cmd=""
  while IFS= read -r d; do
    [ -n "$d" ] || continue
    t="$d/Plug-ins/$APP_NAME"
    cmd="$cmd rm -rf $(q "$t") && cp -R $(q "$PLUG") $(q "$t") || exit 1; xattr -dr com.apple.quarantine $(q "$t") 2>/dev/null || true;"
  done <<EOF
$PS_LIST
EOF
  as_admin "$cmd"
}

done_dialog() {
  b=$(dialog "$APP_NAME is installed.

Open Photoshop and choose Plugins › $APP_NAME.
Tip: drag the panel's tab next to Layers to dock it. A short guided tour starts the first time you open it." "Open Guide" "Done")
  [ "$b" = "Open Guide" ] && open_guide
  log "installed"
  exit 0
}
fail_dialog() {
  b=$(dialog "$APP_NAME couldn't be installed automatically.

$1

The install guide shows other ways that always work (double-click the .ccx file, or the UXP Developer Tool)." "Close" "Open Guide")
  [ "$b" = "Open Guide" ] && open_guide
  log "failed: $1"
  exit 1
}

uninstall() {
  b=$(dialog "Remove $APP_NAME from Photoshop?" "Cancel" "Remove")
  [ "$b" = "Remove" ] || exit 0
  wait_for_photoshop_closed
  ok=1
  if adobe_has_it; then "$UPIA" --remove "$APP_NAME" >>"$LOG" 2>&1 || ok=0
  elif have_upia; then "$UPIA" --remove "$APP_NAME" >>"$LOG" 2>&1; fi   # harmless if it isn't there
  remove_copies || ok=0
  if [ $ok = 1 ]; then
    dialog "$APP_NAME has been removed." "Done" >/dev/null
    log "uninstalled"; exit 0
  fi
  fail_dialog "Removing it didn't finish. You can also remove it in the Creative Cloud app › Plugins, or delete the $APP_NAME folder from Photoshop's Plug-ins folder."
}

# ---------- the wizard ----------
log "---- $TITLE installer"
if [ ! -f "$CCX" ] || [ ! -f "$PLUG/manifest.json" ]; then
  dialog "This installer is incomplete. Download $APP_NAME again and run the installer from the unzipped folder." "OK" >/dev/null
  exit 1
fi
find_photoshop

# 1. welcome
WELCOME="Cinematic color grading for Adobe Photoshop, by Haider Raza.

This installer adds the $APP_NAME panel to Photoshop 2023 or newer (2023, 2024, 2025 and 2026).

Save your work and quit Photoshop before you continue."
if [ -n "$(copies)" ] || adobe_has_it; then
  b=$(dialog "$WELCOME

$APP_NAME is already installed: Continue to update or reinstall it." "Cancel" "Uninstall" "Continue")
  [ "$b" = "Uninstall" ] && uninstall
else
  b=$(dialog "$WELCOME" "Cancel" "Continue")
fi
[ "$b" = "Continue" ] || { log "cancelled at welcome"; exit 0; }

# 2. Photoshop and method
OPT_ADOBE="Adobe's plugin installer   (recommended)"
OPT_COPY="Copy into Photoshop's Plug-ins folder"
if [ -n "$PS_LIST" ]; then FOUND="Photoshop on this Mac:
$PS_NAMES"; else FOUND="Photoshop 2023 or newer wasn't found in $APPS."; fi
if have_upia && [ -n "$PS_LIST" ]; then
  m=$(choose "$FOUND
How should $APP_NAME be added?
The recommended way is the same as double-clicking the .ccx; updates and removal also work from the Creative Cloud app." "$OPT_ADOBE" "$OPT_ADOBE" "$OPT_COPY")
elif have_upia; then
  b=$(dialog "$FOUND

$APP_NAME will be installed with Adobe's plugin installer, which finds Photoshop for you." "Cancel" "Install")
  [ "$b" = "Install" ] && m="$OPT_ADOBE" || m=""
elif [ -n "$PS_LIST" ]; then
  b=$(dialog "$FOUND
The Creative Cloud app's plugin installer isn't on this Mac, so $APP_NAME will be copied into Photoshop's Plug-ins folder. macOS will ask for your password." "Cancel" "Install")
  [ "$b" = "Install" ] && m="$OPT_COPY" || m=""
else
  fail_dialog "Photoshop 2023 or newer wasn't found in $APPS, and the Creative Cloud app isn't installed."
fi
[ -n "$m" ] || { log "cancelled at method"; exit 0; }

# 3. Photoshop must be closed
wait_for_photoshop_closed

# 4. install
if [ "$m" = "$OPT_ADOBE" ]; then
  install_adobe && done_dialog
  if [ -n "$PS_LIST" ]; then
    b=$(dialog "Adobe's plugin installer didn't finish.

Copy $APP_NAME into Photoshop's Plug-ins folder instead?" "Cancel" "Copy Instead")
    [ "$b" = "Copy Instead" ] || exit 1
    install_copy && done_dialog
    fail_dialog "Copying into Photoshop's Plug-ins folder didn't finish (the password was cancelled, or Photoshop is still open)."
  fi
  fail_dialog "Adobe's plugin installer didn't finish. Details are in ~/Library/Logs/HR COLOR LAB Installer.log."
else
  install_copy && done_dialog
  fail_dialog "Copying into Photoshop's Plug-ins folder didn't finish (the password was cancelled, or Photoshop is still open)."
fi
