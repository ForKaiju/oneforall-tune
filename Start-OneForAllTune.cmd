@echo off
setlocal
title OneForAll Tune
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server\Start.ps1" %*
if errorlevel 1 (
  echo.
  echo OneForAll Tune stopped with an error. Run this file again or check the message above.
  pause
)
endlocal
