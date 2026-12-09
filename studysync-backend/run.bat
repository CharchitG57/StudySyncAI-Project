@echo off
title StudySync AI - Backend Server (FastAPI)
echo ======================================================
echo    Starting StudySync AI Backend Server
echo    URL:       http://localhost:8000
echo    API Docs:  http://localhost:8000/docs
echo ======================================================
cd /d "%~dp0"

if exist ".venv\Scripts\python.exe" (
    echo [OK] Using virtual environment .venv
    ".venv\Scripts\python.exe" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
) else (
    echo [!] Virtual environment not found, falling back to system Python...
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
)

pause
