@echo off
title RAZOR GRIT - panel installer
echo.
echo   R A Z O R   G R I T   2.1  -  panel for Photoshop CC 2015.5 to 2022 (incl. 2019)
echo   by Haider Raza
echo.
set "SRC=%~dp0RazorGrit"
set "DEST=%APPDATA%\Adobe\CEP\extensions\RazorGrit"
if not exist "%SRC%\CSXS\manifest.xml" (
  echo   Can't find the RazorGrit folder next to this file.
  echo   Unzip the whole download first, then run this again.
  pause
  exit /b 1
)
if exist "%DEST%" rmdir /s /q "%DEST%"
xcopy "%SRC%" "%DEST%\" /e /i /y /q >nul
if errorlevel 1 (
  echo   Copy failed. Close Photoshop and try again.
  pause
  exit /b 1
)
rem Allow unsigned panels (Photoshop 2015.5 = CSXS.7 ... 2022 = CSXS.11)
for %%v in (7 8 9 10 11 12) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
echo   Installed to:
echo   %DEST%
echo.
echo   1. Restart Photoshop.
echo   2. Window ^> Extensions ^> Razor Grit
echo   3. Drag the panel tab next to Properties / Layers to dock it.
echo.
pause
