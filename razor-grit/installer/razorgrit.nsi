; =====================================================================
;  RAZOR GRIT 2.1 - Windows setup wizard (build: makensis installer/razorgrit.nsi)
;  Installs for the current user only: no admin rights, nothing outside
;  your own user folders except the Adobe "allow unsigned panels" setting.
; =====================================================================
Unicode true
Target amd64-unicode
!define APP      "Razor Grit"
!define VER      "2.1.0"
!define PUB      "Haider Raza"
!define UNKEY    "Software\Microsoft\Windows\CurrentVersion\Uninstall\RazorGrit"
!define PANELDIR "$APPDATA\Adobe\CEP\extensions\RazorGrit"
!define DIST     "..\dist"

Name "${APP} ${VER}"
OutFile "${DIST}\RazorGrit-Setup-${VER}.exe"
InstallDir "$LOCALAPPDATA\Programs\Razor Grit"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "RAZOR GRIT by Haider Raza"

VIProductVersion "2.1.0.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "CompanyName" "${PUB}"
VIAddVersionKey "FileDescription" "${APP} setup: album art plugin for Photoshop"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "LegalCopyright" "${PUB}"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "Sections.nsh"

Var Found       ; list of Photoshop versions found, for the welcome page
Var HasOld      ; 1 = a Photoshop 2015.5-2022 is installed (uses the panel)
Var HasNew      ; 1 = a Photoshop 2023 or newer is installed (uses the .ccx plugin)

; ---------- look ----------
!define MUI_ICON   "art\razorgrit.ico"
!define MUI_UNICON "art\razorgrit.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP   "art\wizard.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "art\wizard.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "art\header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "art\header.bmp"
!define MUI_ABORTWARNING
!define MUI_COMPONENTSPAGE_SMALLDESC

; ---------- pages ----------
!define MUI_WELCOMEPAGE_TITLE "Welcome to RAZOR GRIT ${VER}"
!define MUI_WELCOMEPAGE_TEXT "Grungy and kinetic type, smart cover layouts, looks and color grades for album art.$\r$\nDesigned by Haider Raza.$\r$\n$\r$\nPhotoshop found on this PC:$\r$\n$Found$\r$\n$\r$\nSetup installs for your Windows user only and needs no admin rights. Close Photoshop before you continue."
!insertmacro MUI_PAGE_WELCOME

!define MUI_PAGE_CUSTOMFUNCTION_LEAVE CheckPhotoshopClosed
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "RAZOR GRIT is installed"
!define MUI_FINISHPAGE_TEXT "Open Photoshop, then go to:$\r$\n$\r$\n   Window  >  Extensions  >  Razor Grit$\r$\n$\r$\nDrag the panel tab next to Layers to dock it.$\r$\n$\r$\nTo remove it later: Windows Settings > Apps > Razor Grit > Uninstall."
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\Quick Start.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Show the quick start guide"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; ---------- what gets installed ----------
Section "-Core files" SecCore
  SetOutPath "$INSTDIR"
  File "/oname=Quick Start.txt" "QuickStart.txt"
  File "art\razorgrit.ico"
  WriteUninstaller "$INSTDIR\Uninstall Razor Grit.exe"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP} ${VER} (Photoshop plugin)"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "${PUB}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\razorgrit.ico"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall Razor Grit.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  CreateDirectory "$SMPROGRAMS\Razor Grit"
  CreateShortcut "$SMPROGRAMS\Razor Grit\Quick Start.lnk" "$INSTDIR\Quick Start.txt"
  CreateShortcut "$SMPROGRAMS\Razor Grit\Uninstall Razor Grit.lnk" "$INSTDIR\Uninstall Razor Grit.exe"
SectionEnd

Section "Docked panel  (Photoshop 2015.5 - 2022, incl. 2019)" SecPanel
  DetailPrint "Installing the panel into Adobe's extensions folder..."
  RMDir /r "${PANELDIR}"
  SetOutPath "${PANELDIR}"
  File /r "${DIST}\RazorGrit-Panel-2.1\RazorGrit\*.*"
  ; Photoshop 2015.5-2022 only load panels without an Adobe signature when this is set
  ; (CSXS.7 = 2015.5 ... CSXS.11 = 2022). It is a per-user Adobe setting.
  WriteRegStr HKCU "Software\Adobe\CSXS.7"  "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.8"  "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.9"  "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.10" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.11" "PlayerDebugMode" "1"
  WriteRegStr HKCU "Software\Adobe\CSXS.12" "PlayerDebugMode" "1"
  WriteINIStr "$INSTDIR\install.ini" "parts" "panel" "1"
SectionEnd

Section /o "Classic script  (File > Scripts, any version)" SecClassic
  SetOutPath "$INSTDIR"
  File "${DIST}\RazorGrit-Classic-2.1.jsx"
  CreateShortcut "$SMPROGRAMS\Razor Grit\Razor Grit Classic (run in Photoshop).lnk" "$INSTDIR\RazorGrit-Classic-2.1.jsx"
  DetailPrint "Classic script saved to $INSTDIR. In Photoshop: File > Scripts > Browse... and pick it."
SectionEnd

Section /o "Photoshop 2023+ plugin  (opens in Creative Cloud)" SecUXP
  SetOutPath "$INSTDIR"
  File "${DIST}\RazorGrit-2.1.0.ccx"
  ; Adobe's own plugin installer first (no clicks needed), else hand the .ccx to Creative Cloud
  StrCpy $0 "$COMMONFILES64\Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe"
  StrCpy $1 "1"
  ${If} ${FileExists} "$0"
    DetailPrint "Installing the plugin with Adobe's plugin installer..."
    nsExec::ExecToLog '"$0" /install "$INSTDIR\RazorGrit-2.1.0.ccx"'
    Pop $1
  ${EndIf}
  ${If} $1 != "0"
    DetailPrint "Handing the plugin to Creative Cloud to install..."
    ExecShell "open" "$INSTDIR\RazorGrit-2.1.0.ccx"
  ${EndIf}
SectionEnd

; ---------- find Photoshop (registry keys like 130.0 = Photoshop 2019) ----------
Function .onInit
  StrCpy $Found ""
  StrCpy $HasOld 0
  StrCpy $HasNew 0
  SetRegView 64
  StrCpy $0 0
  loop:
    EnumRegKey $1 HKLM "SOFTWARE\Adobe\Photoshop" $0
    StrCmp $1 "" done
    IntOp $0 $0 + 1
    ReadRegStr $2 HKLM "SOFTWARE\Adobe\Photoshop\$1" "ApplicationPath"
    StrCmp $2 "" loop
    IfFileExists "$2\Photoshop.exe" 0 loop
    ; folder name is the friendly name, e.g. "Adobe Photoshop CC 2019"
    StrCpy $3 $2 1 -1
    ${If} $3 == "\"
      StrCpy $2 $2 -1
    ${EndIf}
    ${GetFileName} $2 $3
    IntOp $4 $1 + 0
    ${If} $4 < 170
      StrCpy $HasOld 1
      StrCpy $Found "$Found   - $3  (uses the docked panel)$\r$\n"
    ${Else}
      StrCpy $HasNew 1
      StrCpy $Found "$Found   - $3  (uses the 2023+ plugin)$\r$\n"
    ${EndIf}
    Goto loop
  done:
  SetRegView lastused
  ${If} $Found == ""
    StrCpy $Found "   (none detected - the panel will be installed anyway)$\r$\n"
    StrCpy $HasOld 1
  ${EndIf}
  ; pre-tick what fits the Photoshop versions on this PC
  ${If} $HasOld == 0
    !insertmacro UnselectSection ${SecPanel}
  ${EndIf}
  ${If} $HasNew == 1
    !insertmacro SelectSection ${SecUXP}
  ${EndIf}
FunctionEnd

Function CheckPhotoshopClosed
  retry:
  FindWindow $0 "Photoshop"
  ${If} $0 <> 0
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Photoshop is still open.$\r$\n$\r$\nSave your work, close Photoshop, then click Retry." IDRETRY retry
    Abort
  ${EndIf}
FunctionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecPanel}   "The RAZOR GRIT panel, docked next to Layers. For Photoshop 2015.5 to 2022, including Photoshop 2019."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecClassic} "A one-window version for any Photoshop. Run it with File > Scripts > Browse."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecUXP}     "For Photoshop 2023 and newer. Creative Cloud opens and asks you to confirm."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; ---------- uninstall: removes everything setup added ----------
Function un.onInit
  retry:
  FindWindow $0 "Photoshop"
  ${If} $0 <> 0
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Please close Photoshop first, then click Retry." IDRETRY retry
    Abort
  ${EndIf}
FunctionEnd

Section "Uninstall"
  RMDir /r "${PANELDIR}"
  Delete "$SMPROGRAMS\Razor Grit\*.lnk"
  RMDir "$SMPROGRAMS\Razor Grit"
  Delete "$INSTDIR\Quick Start.txt"
  Delete "$INSTDIR\razorgrit.ico"
  Delete "$INSTDIR\RazorGrit-Classic-2.1.jsx"
  Delete "$INSTDIR\RazorGrit-2.1.0.ccx"
  Delete "$INSTDIR\install.ini"
  Delete "$INSTDIR\Uninstall Razor Grit.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
  MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONQUESTION "Also turn off Adobe's 'allow unsigned panels' setting?$\r$\n$\r$\nChoose No if you use other free Photoshop panels: they may need it." IDNO keep
    DeleteRegValue HKCU "Software\Adobe\CSXS.7"  "PlayerDebugMode"
    DeleteRegValue HKCU "Software\Adobe\CSXS.8"  "PlayerDebugMode"
    DeleteRegValue HKCU "Software\Adobe\CSXS.9"  "PlayerDebugMode"
    DeleteRegValue HKCU "Software\Adobe\CSXS.10" "PlayerDebugMode"
    DeleteRegValue HKCU "Software\Adobe\CSXS.11" "PlayerDebugMode"
    DeleteRegValue HKCU "Software\Adobe\CSXS.12" "PlayerDebugMode"
  keep:
  DetailPrint "Razor Grit removed. The .ccx plugin (2023+), if installed, is removed in Creative Cloud > Plugins."
SectionEnd
