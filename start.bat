@echo off
echo ========================================
echo   Gemini Multimodal Chat - Startup
echo ========================================
echo.

REM Check Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Python is not installed
    pause
    exit /b 1
)

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed
    pause
    exit /b 1
)

echo Starting backend...
cd backend

REM Create virtual environment if not exists
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
if not exist "venv\.installed" (
    echo Installing backend dependencies...
    pip install -r requirements.txt
    echo. > venv\.installed
)

REM Start backend in new window
cd app
start "Backend Server" cmd /k "uvicorn main:app --host 0.0.0.0 --port 8000"
cd ..\..

echo Backend started in new window
echo.

REM Wait for backend to start
timeout /t 3 /nobreak >nul

echo Starting frontend...
cd frontend

REM Install dependencies
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install
)

REM Start frontend in new window
start "Frontend Server" cmd /k "npm run dev"
cd ..

echo.
echo ========================================
echo   Services Started!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
echo.
echo Close this window after closing both server windows
echo.
pause
