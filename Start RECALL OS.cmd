@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 start "" "%~dp0index.html"
 exit /b
)
start "" /min cmd /c "timeout /t 2 >nul & start http://127.0.0.1:3000/"
if exist .env (node --env-file=.env server.js) else (node server.js)
pause
