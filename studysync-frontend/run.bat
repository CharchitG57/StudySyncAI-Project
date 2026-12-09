@echo off
title StudySync AI - Frontend Dev Server (Vite)
echo ======================================================
echo    Starting StudySync AI Frontend Server
echo    URL:  http://localhost:5173
echo ======================================================
cd /d "%~dp0"

if not exist "node_modules\" (
    echo [*] Installing frontend npm dependencies...
    call npm install
)

call npm run dev

pause
