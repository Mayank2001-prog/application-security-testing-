#!/bin/bash
echo "🧹 Cleaning up memory and stopping processes..."

# Stop all attack processes
echo "🛑 Stopping attack processes..."
pkill -f "python3 app.py"
pkill -f "simple_ai_api.py"

# Stop frontend if using too much memory
echo "🛑 Checking frontend memory usage..."
FRONTEND_PID=$(pgrep -f "react-scripts")
if [ ! -z "$FRONTEND_PID" ]; then
    MEMORY_USAGE=$(ps -o pid,rss --no-headers -p $FRONTEND_PID | awk '{print $2}')
    if [ "$MEMORY_USAGE" -gt 1000000 ]; then  # If more than 1GB
        echo "⚠️ Frontend using high memory ($MEMORY_USAGE KB), restarting..."
        kill $FRONTEND_PID
        sleep 2
        echo "🔄 Restarting frontend..."
        cd frontend && npm start &
    fi
fi

# Clear system cache
echo "🧹 Clearing system cache..."
sync
echo 3 | sudo tee /proc/sys/vm/drop_caches > /dev/null

# Show memory usage
echo "📊 Current memory usage:"
free -h

echo "✅ Memory cleanup completed!"
