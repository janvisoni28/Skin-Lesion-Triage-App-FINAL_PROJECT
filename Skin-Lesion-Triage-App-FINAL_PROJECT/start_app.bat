@echo off
setlocal
cd /d "%~dp0"

if exist ".venv\Scripts\python.exe" (
    set "PYTHON=%~dp0.venv\Scripts\python.exe"
) else (
    where python >nul 2>nul
    if errorlevel 1 (
        echo Error: Python was not found.
        echo Activate or create the ".venv" environment, then run this file again.
        pause
        exit /b 1
    )
    set "PYTHON=python"
)

start "Skin Lesion Triage Backend" "%ComSpec%" /k ""%PYTHON%" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"

echo Waiting for the backend to start...
set "ATTEMPTS=0"
:wait
curl.exe --silent --fail --max-time 2 "http://127.0.0.1:8000/" >nul 2>&1
if not errorlevel 1 goto ready
set /a ATTEMPTS+=1
if %ATTEMPTS% GEq 30 (
    echo.
    echo Error: The backend did not start within 30 seconds.
    echo Check the "Skin Lesion Triage Backend" window for the Python error.
    pause
    exit /b 1
)
timeout /t 1 /nobreak >nul
goto wait

:ready
echo Backend is ready.
start "" "http://127.0.0.1:8000/LandingPage/index.html"
