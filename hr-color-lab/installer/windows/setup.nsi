; =====================================================================
;  HR COLOR LAB - Windows setup wizard (NSIS 3, Modern UI 2)
;  Built by tools/build_installers.sh:
;    makensis -DVERSION=1.2.0 -DCCX=... -DCCXNAME=... -DPLUGDIR=... -DGUIDE=... -DART=... -DOUTFILE=... setup.nsi
;
;  Welcome -> Photoshop (what was found, how to install) -> Install -> Finish
;  Method "adobe": Adobe's own plugin installer (UnifiedPluginInstallerAgent /install <ccx>),
;                  the same as double-clicking the .ccx.
;  Method "copy":  copies the plugin into each Photoshop 2023+ "Plug-ins" folder.
;  Either way only one copy is left, so Photoshop never sees the plugin twice.
;  Registered in Settings > Apps (Add/Remove Programs) with an uninstaller.
;  Silent: Setup.exe /S [/METHOD=adobe|copy] [/PS=<Photoshop folder>]
; =====================================================================
Unicode true
Target amd64-unicode            ; Photoshop 2023+ is 64-bit only
ManifestDPIAware true
SetCompressor /SOLID lzma

!ifndef VERSION
  !error "Pass -DVERSION=x.y.z (see tools/build_installers.sh)"
!endif
!define APP       "HR COLOR LAB"
!define PUBLISHER "Haider Raza"
!define UNKEY     "Software\Microsoft\Windows\CurrentVersion\Uninstall\HRColorLab"
!define REGKEY    "Software\Haider Raza\HR COLOR LAB"
!define UPIA_REL  "Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe"
!define UNINST    "Uninstall HR COLOR LAB.exe"

Name "${APP} ${VERSION}"
Caption "${APP} ${VERSION} Setup"
OutFile "${OUTFILE}"
InstallDir "$PROGRAMFILES64\${APP}"
RequestExecutionLevel admin
BrandingText "${APP} · by ${PUBLISHER}"
ShowInstDetails show
ShowUninstDetails show

VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "CompanyName" "${PUBLISHER}"
VIAddVersionKey "FileDescription" "${APP} Setup: cinematic color grading for Adobe Photoshop"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "© ${PUBLISHER}"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "FileFunc.nsh"
!include "StrFunc.nsh"
${StrLoc}
${UnStrLoc}

; ---------- look ----------
!define MUI_ICON   "${ART}/icon.ico"
!define MUI_UNICON "${ART}/icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP   "${ART}/wizard.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${ART}/wizard.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP   "${ART}/header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "${ART}/header.bmp"
!define MUI_BGCOLOR   "0E1016"
!define MUI_TEXTCOLOR "EEF0F4"
!define MUI_ABORTWARNING
!define MUI_ABORTWARNING_TEXT "Stop installing ${APP}?"

; ---------- pages ----------
!define MUI_WELCOMEPAGE_TITLE "Welcome to ${APP} ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "Cinematic color grading for Adobe Photoshop, by ${PUBLISHER}.$\r$\n$\r$\nThis wizard adds the ${APP} panel to Photoshop 2023 or newer (2023, 2024, 2025 and 2026).$\r$\n$\r$\nSave your work and close Photoshop before you continue.$\r$\n$\r$\nClick Next to continue."
!insertmacro MUI_PAGE_WELCOME
Page custom PsPage PsPageLeave
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "${APP} is installed"
!define MUI_FINISHPAGE_TEXT "Open Photoshop and choose Plugins › ${APP}.$\r$\n$\r$\nTip: drag the panel's tab next to Layers to dock it. A short guided tour starts the first time you open it.$\r$\n$\r$\nTo remove it later: Windows Settings › Apps › ${APP}."
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\HOW TO INSTALL.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Open the install guide"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!insertmacro MUI_PAGE_FINISH

!define MUI_UNCONFIRMPAGE_TEXT_TOP "${APP} will be removed from Photoshop and from this PC. Close Photoshop first."
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; ---------- state ----------
Var UPIA        ; Adobe's plugin installer, or ""
Var PSLIST      ; Photoshop folders, each followed by "|"
Var PSCOUNT
Var METHOD      ; adobe | copy
Var hList
Var hAdobe
Var hAdobeNote
Var hCopy

; pops the first "|"-terminated item of LIST into OUT ("" when the list is empty)
!macro PopItem LIST OUT
  !define _PI ${__LINE__}
  Push $R8
  Push $R9
  StrCpy $R9 0
  StrCpy ${OUT} ""
  _pi_loop_${_PI}:
    StrCpy $R8 ${LIST} 1 $R9
    StrCmp $R8 "" _pi_done_${_PI}
    StrCmp $R8 "|" _pi_found_${_PI}
    IntOp $R9 $R9 + 1
    Goto _pi_loop_${_PI}
  _pi_found_${_PI}:
    StrCpy ${OUT} ${LIST} $R9
    IntOp $R9 $R9 + 1
    StrCpy ${LIST} ${LIST} "" $R9
  _pi_done_${_PI}:
  Pop $R9
  Pop $R8
  !undef _PI
!macroend

!macro FindUpia
  StrCpy $UPIA ""
  ${If} ${FileExists} "$COMMONFILES64\${UPIA_REL}"
    StrCpy $UPIA "$COMMONFILES64\${UPIA_REL}"
  ${ElseIf} ${FileExists} "$COMMONFILES\${UPIA_REL}"
    StrCpy $UPIA "$COMMONFILES\${UPIA_REL}"
  ${EndIf}
!macroend

; ---------- finding Photoshop ----------
; adds the folder on the stack if it is Photoshop 2023 or newer (ANY=1: any folder with Plug-ins)
Function AddPs
  Exch $R0      ; folder
  Exch
  Exch $R3      ; 1 = don't check the year
  Push $R1
  Push $R2
  StrCpy $R1 $R0 1 -1
  ${If} $R1 == "\"
    StrCpy $R0 $R0 -1
  ${EndIf}
  ${IfNot} ${FileExists} "$R0\Plug-ins\*.*"
    Goto addps_done
  ${EndIf}
  ${If} $R3 != 1
    ${StrLoc} $R1 "$R0" "Photoshop 20" ">"
    ${If} $R1 == ""
      Goto addps_done
    ${EndIf}
    IntOp $R1 $R1 + 12
    StrCpy $R2 $R0 2 $R1         ; "23" in "Photoshop 2023"
    IntCmp $R2 23 0 addps_done 0
  ${EndIf}
  ${StrLoc} $R1 "|$PSLIST" "|$R0|" ">"
  ${If} $R1 == ""
    StrCpy $PSLIST "$PSLIST$R0|"
    IntOp $PSCOUNT $PSCOUNT + 1
  ${EndIf}
  addps_done:
  Pop $R2
  Pop $R1
  Pop $R3
  Pop $R0
FunctionEnd
!macro AddPs DIR ANY
  Push "${ANY}"
  Push "${DIR}"
  Call AddPs
!macroend

Function DetectPhotoshop
  StrCpy $PSLIST ""
  StrCpy $PSCOUNT 0
  ; Photoshop records where it lives in the registry...
  StrCpy $0 0
  detect_loop:
    EnumRegKey $1 HKLM "SOFTWARE\Adobe\Photoshop" $0
    StrCmp $1 "" detect_folders
    ReadRegStr $2 HKLM "SOFTWARE\Adobe\Photoshop\$1" "ApplicationPath"
    ${If} $2 != ""
      !insertmacro AddPs "$2" 0
    ${EndIf}
    IntOp $0 $0 + 1
    Goto detect_loop
  ; ...and the standard folders, in case the registry is incomplete
  detect_folders:
  ${For} $0 2023 2029
    !insertmacro AddPs "$PROGRAMFILES64\Adobe\Adobe Photoshop $0" 0
  ${Next}
FunctionEnd

Function .onInit
  SetRegView 64
  !insertmacro FindUpia
  Call DetectPhotoshop
  ${If} $UPIA != ""
    StrCpy $METHOD "adobe"
  ${Else}
    StrCpy $METHOD "copy"
  ${EndIf}
  ; command line (also used by the automated tests)
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/METHOD=" $R1
  ${IfNot} ${Errors}
    StrCpy $METHOD $R1
  ${EndIf}
  ClearErrors
  ${GetOptions} $R0 "/PS=" $R1
  ${IfNot} ${Errors}
    !insertmacro AddPs "$R1" 1
  ${EndIf}
FunctionEnd

; ---------- Photoshop must be closed ----------
Function CheckPsClosed
  check_ps:
  nsExec::ExecToStack '"$SYSDIR\tasklist.exe" /FI "IMAGENAME eq Photoshop.exe" /NH'
  Pop $0
  Pop $1
  ${StrLoc} $2 "$1" "Photoshop.exe" ">"
  ${If} $2 != ""
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Photoshop is open.$\r$\n$\r$\nSave your work and close Photoshop, then click Retry." /SD IDCANCEL IDRETRY check_ps
    Push "open"
    Return
  ${EndIf}
  Push "closed"
FunctionEnd
Function un.CheckPsClosed
  un_check_ps:
  nsExec::ExecToStack '"$SYSDIR\tasklist.exe" /FI "IMAGENAME eq Photoshop.exe" /NH'
  Pop $0
  Pop $1
  ${UnStrLoc} $2 "$1" "Photoshop.exe" ">"
  ${If} $2 != ""
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Photoshop is open.$\r$\n$\r$\nSave your work and close Photoshop, then click Retry." /SD IDCANCEL IDRETRY un_check_ps
    Push "open"
    Return
  ${EndIf}
  Push "closed"
FunctionEnd

; ---------- the Photoshop page ----------
Function ListText
  ; the found folders, one per line, for the page
  Push $R0
  Push $R1
  Push $R2
  StrCpy $R1 $PSLIST
  StrCpy $R2 ""
  listtext_loop:
    !insertmacro PopItem $R1 $R0
    StrCmp $R0 "" listtext_done
    StrCpy $R2 "$R2      $R0$\r$\n"
    Goto listtext_loop
  listtext_done:
  ${If} $PSCOUNT == 0
    StrCpy $R2 "No Photoshop 2023 or newer was found in the usual places.$\r$\nIf yours is installed somewhere else, use Add a Photoshop folder."
  ${Else}
    StrCpy $R2 "Photoshop 2023 or newer on this PC:$\r$\n$R2"
  ${EndIf}
  StrCpy $R0 $R2        ; the result
  Pop $R2
  Pop $R1
  Exch $R0              ; restore $R0, leave the result on the stack
FunctionEnd

Function PsPage
  !insertmacro MUI_HEADER_TEXT "Photoshop" "Choose how ${APP} is added to Photoshop."
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}
  Call ListText
  Pop $1
  ${NSD_CreateLabel} 0 0 100% 44u "$1"
  Pop $hList

  ${NSD_CreateRadioButton} 0 50u 100% 12u "Install with Adobe's plugin installer   (recommended)"
  Pop $hAdobe
  ${NSD_CreateLabel} 13u 63u 96% 20u "The same as double-clicking the .ccx file. Updates and removal also work from the Creative Cloud app › Plugins."
  Pop $hAdobeNote
  ${NSD_CreateRadioButton} 0 88u 100% 12u "Copy into Photoshop's Plug-ins folder"
  Pop $hCopy
  ${NSD_CreateLabel} 13u 101u 96% 20u "Works without the Creative Cloud app. Installs for every Photoshop listed above."
  Pop $0
  ${NSD_CreateButton} 13u 122u 110u 14u "Add a Photoshop folder…"
  Pop $0
  ${NSD_OnClick} $0 OnBrowsePs

  ${If} $UPIA == ""
    EnableWindow $hAdobe 0
    ${NSD_SetText} $hAdobeNote "Not available: the Creative Cloud app's plugin installer isn't on this PC."
    StrCpy $METHOD "copy"
  ${EndIf}
  ${If} $METHOD == "adobe"
    ${NSD_Check} $hAdobe
  ${Else}
    ${NSD_Check} $hCopy
  ${EndIf}
  nsDialogs::Show
FunctionEnd

Function OnBrowsePs
  Pop $0
  nsDialogs::SelectFolderDialog "Choose your Photoshop folder (the one that contains Photoshop.exe)" "$PROGRAMFILES64\Adobe"
  Pop $0
  ${If} $0 == error
  ${OrIf} $0 == ""
    Return
  ${EndIf}
  ${IfNot} ${FileExists} "$0\Plug-ins\*.*"
    MessageBox MB_OK|MB_ICONEXCLAMATION "That folder has no Plug-ins folder, so it doesn't look like Photoshop.$\r$\n$\r$\nChoose the folder that contains Photoshop.exe, for example:$\r$\nC:\Program Files\Adobe\Adobe Photoshop 2026"
    Return
  ${EndIf}
  !insertmacro AddPs "$0" 1
  Call ListText
  Pop $1
  ${NSD_SetText} $hList "$1"
  ${NSD_Uncheck} $hAdobe
  ${NSD_Check} $hCopy
FunctionEnd

Function PsPageLeave
  ${NSD_GetState} $hAdobe $0
  ${If} $0 == ${BST_CHECKED}
    StrCpy $METHOD "adobe"
  ${Else}
    StrCpy $METHOD "copy"
    ${If} $PSCOUNT == 0
      MessageBox MB_OK|MB_ICONEXCLAMATION "Photoshop 2023 or newer wasn't found.$\r$\n$\r$\nClick Add a Photoshop folder and choose the folder that contains Photoshop.exe."
      Abort
    ${EndIf}
  ${EndIf}
  Call CheckPsClosed
  Pop $0
  ${If} $0 == "open"
    Abort
  ${EndIf}
FunctionEnd

; ---------- install ----------
Function RemoveCopies     ; removes "Plug-ins\HR COLOR LAB" from every Photoshop found
  Push $R0
  Push $R1
  StrCpy $R1 $PSLIST
  rc_loop:
    !insertmacro PopItem $R1 $R0
    StrCmp $R0 "" rc_done
    ${If} ${FileExists} "$R0\Plug-ins\${APP}\manifest.json"
      DetailPrint "Removing the older copy in $R0\Plug-ins\${APP}"
      RMDir /r "$R0\Plug-ins\${APP}"
    ${EndIf}
    Goto rc_loop
  rc_done:
  Pop $R1
  Pop $R0
FunctionEnd

Section "Install"
  SetRegView 64
  ${If} $METHOD == "adobe"
  ${AndIf} $UPIA == ""
    DetailPrint "Adobe's plugin installer isn't on this PC, so the plugin is copied into Photoshop instead."
    StrCpy $METHOD "copy"
  ${EndIf}
  ${If} $METHOD == "copy"
  ${AndIf} $PSCOUNT == 0
    MessageBox MB_OK|MB_ICONSTOP "Photoshop 2023 or newer wasn't found, so there is nowhere to install ${APP}.$\r$\n$\r$\nInstall Photoshop 2023 or newer, or see the install guide for other options." /SD IDOK
    Abort "Photoshop 2023 or newer wasn't found."
  ${EndIf}

  SetOutPath "$INSTDIR"
  File "${CCX}"
  File "/oname=HOW TO INSTALL.txt" "${GUIDE}"
  File "/oname=icon.ico" "${ART}/icon.ico"
  SetOutPath "$INSTDIR\plugin"
  File /r "${PLUGDIR}/*"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\${UNINST}"

  StrCpy $R9 ""      ; where it was copied to
  ${If} $METHOD == "adobe"
    DetailPrint "Installing with Adobe's plugin installer…"
    nsExec::ExecToLog '"$UPIA" /install "$INSTDIR\${CCXNAME}"'
    Pop $0
    ${If} $0 == 0
      DetailPrint "Adobe's plugin installer: done."
      Call RemoveCopies           ; an older copied version would load twice
    ${Else}
      DetailPrint "Adobe's plugin installer didn't finish (code $0). Copying into Photoshop's Plug-ins folder instead."
      StrCpy $METHOD "copy"
    ${EndIf}
  ${EndIf}

  ${If} $METHOD == "copy"
    ${If} $UPIA != ""
      ; a version installed through Creative Cloud would load twice
      nsExec::ExecToLog '"$UPIA" /remove "${APP}"'
      Pop $0
    ${EndIf}
    StrCpy $R1 $PSLIST
    copy_loop:
      !insertmacro PopItem $R1 $R0
      StrCmp $R0 "" copy_done
      DetailPrint "Copying into $R0\Plug-ins\${APP}"
      RMDir /r "$R0\Plug-ins\${APP}"
      ClearErrors
      CreateDirectory "$R0\Plug-ins\${APP}"
      CopyFiles /SILENT "$INSTDIR\plugin\*.*" "$R0\Plug-ins\${APP}"
      ${If} ${Errors}
      ${OrIfNot} ${FileExists} "$R0\Plug-ins\${APP}\manifest.json"
        DetailPrint "Couldn't copy into $R0\Plug-ins (is Photoshop still open?)"
      ${Else}
        StrCpy $R9 "$R9$R0|"
      ${EndIf}
      Goto copy_loop
    copy_done:
    ${If} $R9 == ""
      MessageBox MB_OK|MB_ICONSTOP "${APP} couldn't be copied into Photoshop.$\r$\n$\r$\nClose Photoshop and run Setup again, or see the install guide for other options." /SD IDOK
      Abort "Nothing was installed."
    ${EndIf}
  ${EndIf}

  ; remember what was done, for the uninstaller
  WriteRegStr HKLM "${REGKEY}" "Method" "$METHOD"
  WriteRegStr HKLM "${REGKEY}" "CopiedTo" "$R9"
  WriteRegStr HKLM "${REGKEY}" "Version" "${VERSION}"
  ; Settings > Apps
  WriteRegStr HKLM "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKLM "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKLM "${UNKEY}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKLM "${UNKEY}" "Comments" "Cinematic color grading panel for Adobe Photoshop"
  WriteRegStr HKLM "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKLM "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKLM "${UNKEY}" "UninstallString" '"$INSTDIR\${UNINST}"'
  WriteRegStr HKLM "${UNKEY}" "QuietUninstallString" '"$INSTDIR\${UNINST}" /S'
  WriteRegDWORD HKLM "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKLM "${UNKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKLM "${UNKEY}" "EstimatedSize" "$0"
  DetailPrint "${APP} ${VERSION} is installed. Open Photoshop: Plugins › ${APP}."
SectionEnd

; ---------- uninstall ----------
Function un.onInit
  SetRegView 64
FunctionEnd

Section "Uninstall"
  SetRegView 64
  ${IfNot} ${Silent}
    Call un.CheckPsClosed
    Pop $0
    ${If} $0 == "open"
      Abort "Photoshop is open."
    ${EndIf}
  ${EndIf}
  ReadRegStr $R2 HKLM "${REGKEY}" "Method"
  ReadRegStr $R1 HKLM "${REGKEY}" "CopiedTo"
  ${If} $R2 == "adobe"
    !insertmacro FindUpia
    ${If} $UPIA != ""
      DetailPrint "Removing with Adobe's plugin installer…"
      nsExec::ExecToLog '"$UPIA" /remove "${APP}"'
      Pop $0
    ${EndIf}
  ${EndIf}
  un_loop:
    !insertmacro PopItem $R1 $R0
    StrCmp $R0 "" un_done
    DetailPrint "Removing $R0\Plug-ins\${APP}"
    RMDir /r "$R0\Plug-ins\${APP}"
    Goto un_loop
  un_done:
  RMDir /r "$INSTDIR\plugin"
  Delete "$INSTDIR\*.ccx"
  Delete "$INSTDIR\HOW TO INSTALL.txt"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\${UNINST}"
  RMDir "$INSTDIR"
  DeleteRegKey HKLM "${UNKEY}"
  DeleteRegKey HKLM "${REGKEY}"
  DeleteRegKey /ifempty HKLM "Software\Haider Raza"
SectionEnd
