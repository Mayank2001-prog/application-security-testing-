#!/bin/bash
echo "🔧 System Optimization Script"
echo "============================="

# Check current resource usage
echo "📊 Current Resource Usage:"
echo "CPU Usage:"
top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1
echo "Memory Usage:"
free | grep Mem | awk '{printf "%.1f%%\n", $3/$2 * 100.0}'

echo ""
echo "🧹 Cleaning up processes..."

# Stop any running attacks
echo "🛑 Stopping all attacks..."
curl -s -X DELETE http://localhost:5000/api/attacks/$(curl -s http://localhost:5000/api/attacks/active | python3 -c "import sys, json; data=json.load(sys.stdin); print(data['data'][0]['id'] if data['data'] else 'none')" 2>/dev/null) > /dev/null 2>&1

# Kill high CPU processes
echo "🔪 Killing high CPU processes..."
pkill -f "python3 app.py"
pkill -f "simple_ai_api.py"

# Restart services with optimized settings
echo "🚀 Restarting services with optimizations..."

# Start backend with memory limits
cd backend
source ../.venv/bin/activate
export PYTHONUNBUFFERED=1
export MALLOC_TRIM_THRESHOLD_=131072
export MALLOC_MMAP_THRESHOLD_=131072
python3 app.py &
BACKEND_PID=$!
echo $BACKEND_PID > ../.backend.pid

# Start AI service
python3 simple_ai_api.py &
AI_PID=$!
echo $AI_PID > ../.ai.pid

cd ../frontend

# Start frontend with memory limits
NODE_OPTIONS="--max-old-space-size=1024" npm start &
FRONTEND_PID=$!
echo $FRONTEND_PID > ../.frontend.pid

cd ..

echo ""
echo "✅ System optimized and services restarted!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo "🤖 AI Service: http://localhost:5001"

# Monitor for 10 seconds
echo "📊 Monitoring for 10 seconds..."
sleep 10

echo ""
echo "📊 Final Resource Usage:"
echo "CPU Usage:"
top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1
echo "Memory Usage:"
free | grep Mem | awk '{printf "%.1f%%\n", $3/$2 * 100.0}'

echo ""
echo "✅ Optimization complete!"
