@echo off
REM 🚀 Security Testing Platform - Windows Quick Start Script
REM This script starts all services automatically

echo.
echo 🚀 Starting Security Testing Platform...
echo ========================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python first.
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm is available
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ℹ️  Installing Python dependencies...
pip install flask flask-cors requests psutil openai

echo ℹ️  Installing Node.js dependencies...
cd frontend
call npm install
cd ..

echo ℹ️  Starting all services...
echo.

REM Start AI Learning System
echo ℹ️  Starting AI Learning System...
start "AI Learning System" cmd /k "cd ai_learning_system && python simple_ai_api.py"
timeout /t 3 /nobreak >nul

REM Start Backend Server
echo ℹ️  Starting Backend Server...
start "Backend Server" cmd /k "cd backend && python app.py"
timeout /t 3 /nobreak >nul

REM Start Frontend Server
echo ℹ️  Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"
timeout /t 5 /nobreak >nul

echo.
echo ✅ All services started!
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    🎉 ALL SERVICES RUNNING! 🎉               ║
echo ╠══════════════════════════════════════════════════════════════╣
echo ║                                                              ║
echo ║  🌐 Frontend:     http://localhost:3000                     ║
echo ║  🔗 Backend API:  http://localhost:5000                     ║
echo ║  🤖 AI System:    http://localhost:5001                     ║
echo ║                                                              ║
echo ║  💬 AI Chat:      Available in the frontend                 ║
echo ║  📊 Monitoring:   Real-time attack monitoring               ║
echo ║  🧠 AI Learning:  Automatic learning from interactions      ║
echo ║                                                              ║
echo ║  Close all command windows to stop services                 ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Open browser
echo ℹ️  Opening browser...
start http://localhost:3000

echo.
echo ℹ️  All services are running in separate windows.
echo ℹ️  Close the command windows to stop the services.
echo.
pause
