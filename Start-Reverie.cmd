@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or newer from https://nodejs.org/ and reopen this file.
  pause
  exit /b 1
)
echo Keep this window open while using Reverie. Press Ctrl+C to stop.
node tools\serve.mjs --desktop --open
if errorlevel 1 pause
