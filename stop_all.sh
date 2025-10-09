#!/bin/bash
echo "🛑 Stopping All Services..."

# Stop using PIDs if available
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    echo "Stopping Backend (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null
    rm .backend.pid
fi

if [ -f ".ai.pid" ]; then
    AI_PID=$(cat .ai.pid)
    echo "Stopping AI Service (PID: $AI_PID)..."
    kill $AI_PID 2>/dev/null
    rm .ai.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    echo "Stopping Frontend (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null
    rm .frontend.pid
fi

# Fallback: Stop by process name
echo "Stopping Backend processes..."
pkill -f "python3 app.py"

echo "Stopping AI Service processes..."
pkill -f "simple_ai_api.py"

echo "Stopping Frontend processes..."
pkill -f "npm start"
pkill -f "react-scripts"

echo "Stopping Node processes..."
pkill -f "node.*start.js"

echo "✅ All services stopped!"
