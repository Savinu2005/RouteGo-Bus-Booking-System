@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 18+ or use VS Code Live Server.
  pause
  exit /b 1
)
start "" http://localhost:5500
node server.js
pause
