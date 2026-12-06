@echo off
set "DEST=%APPDATA%\Adobe\CEP\extensions\RazorGrit"
if exist "%DEST%" rmdir /s /q "%DEST%"
echo Razor Grit panel removed. Restart Photoshop.
pause
