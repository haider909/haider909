@echo off
setlocal EnableDelayedExpansion
title HR COLOR LAB - installer for Photoshop 2023 to 2026
echo.
echo   C I N E R A Z A   1.0   for Photoshop 2023 - 2026
echo   by Haider Raza
echo.
set "HERE=%~dp0"
set "CCX=%HERE%HR-COLOR-LAB-1.2.0.ccx"
set "PLUG=%HERE%HR COLOR LAB plugin folder"
if not exist "%CCX%" (
  echo   Can't find HR-COLOR-LAB-1.2.0.ccx next to this file. Unzip the whole download first.
  pause & exit /b 1
)
tasklist /fi "imagename eq Photoshop.exe" 2>nul | find /i "Photoshop.exe" >nul
if not errorlevel 1 (
  echo   Photoshop is open. Save your work, close Photoshop, then run this again.
  pause & exit /b 1
)

rem ---- Method 1: Adobe's own plugin installer (comes with the Creative Cloud app) ----
set "UPIA=%CommonProgramFiles%\Adobe\Adobe Desktop Common\RemoteComponents\UPI\UnifiedPluginInstallerAgent\UnifiedPluginInstallerAgent.exe"
if exist "%UPIA%" (
  echo   [1] Installing with Adobe's plugin installer...
  "%UPIA%" /install "%CCX%"
  if not errorlevel 1 (
    echo.
    echo   Done. Open Photoshop:  Plugins ^> HR COLOR LAB
    echo.
    pause & exit /b 0
  )
  echo   Adobe's installer didn't finish. Trying the next method...
) else (
  echo   [1] Adobe's plugin installer wasn't found ^(is the Creative Cloud app installed?^).
)

rem ---- Method 2: copy the plugin into each Photoshop 2023+ "Plug-ins" folder (needs admin) ----
echo.
echo   [2] Copying into Photoshop's Plug-ins folder...
net session >nul 2>&1
if errorlevel 1 (
  echo   This step needs administrator rights.
  echo   Right-click this file and choose "Run as administrator".
  echo.
  echo   Or use method 3 in "HOW TO INSTALL.txt" ^(UXP Developer Tool^).
  pause & exit /b 1
)
set "COPIED=0"
for /f "tokens=2,*" %%a in ('reg query "HKLM\SOFTWARE\Adobe\Photoshop" /s /v ApplicationPath 2^>nul ^| findstr /i "ApplicationPath"') do (
  set "PS=%%b"
  set "NEW=0"
  for %%y in (2023 2024 2025 2026 2027 2028 2029) do if not "!PS:Photoshop %%y=!"=="!PS!" set "NEW=1"
  if "!NEW!"=="1" (
    if exist "!PS!\Plug-ins" (
      if exist "!PS!\Plug-ins\HR COLOR LAB" rmdir /s /q "!PS!\Plug-ins\HR COLOR LAB"
      xcopy "%PLUG%" "!PS!\Plug-ins\HR COLOR LAB\" /e /i /y /q >nul && (
        echo     installed in !PS!Plug-ins\HR COLOR LAB
        set "COPIED=1"
      )
    )
  )
)
if "!COPIED!"=="1" (
  echo.
  echo   Done. Open Photoshop:  Plugins ^> HR COLOR LAB
) else (
  echo   No Photoshop 2023 or newer was found. Use method 3 in "HOW TO INSTALL.txt".
)
echo.
pause
