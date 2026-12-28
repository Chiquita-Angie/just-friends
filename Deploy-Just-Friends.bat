@echo off
cd /d "%~dp0"
node scripts/update-dan-deploy.mjs
echo.
pause
