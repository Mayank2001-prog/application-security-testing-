@echo off
echo 🚀 DoS/DDoS Testing Application Setup
echo ======================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+ first.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Backend setup
echo 🐍 Setting up Python backend...
cd backend

REM Create virtual environment
echo Creating Python virtual environment...
python -m venv venv

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install Python dependencies
echo Installing Python dependencies...
python -m pip install --upgrade pip
pip install -r requirements.txt

echo ✅ Backend setup completed
echo.

REM Frontend setup
echo ⚛️  Setting up React frontend...
cd ..\frontend

REM Install Node.js dependencies
echo Installing Node.js dependencies...
npm install

echo ✅ Frontend setup completed
echo.

REM Return to root
cd ..

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📋 Next steps:
echo 1. Start the backend server:
echo    cd backend
echo    venv\Scripts\activate.bat
echo    python app.py
echo.
echo 2. Start the frontend (in a new terminal):
echo    cd frontend
echo    npm start
echo.
echo 3. Open your browser to: http://localhost:3000
echo.
echo ⚠️  IMPORTANT: This tool is for AUTHORIZED security testing only!
echo    Never use against production systems without proper authorization.
echo.
echo 🔗 For localtunnel (as per your preference):
echo    # Backend (Port 5000)
echo    npx localtunnel --port 5000
echo.
echo    # Frontend (Port 3000)
echo    npx localtunnel --port 3000
echo.
pause
