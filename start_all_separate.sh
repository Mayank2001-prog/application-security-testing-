#!/bin/bash
echo "🎯 Setting up and Starting All Services..."

# Function to install packages
install_packages() {
    echo "📦 Installing Backend Dependencies..."
    cd backend
    if [ ! -d "../.venv" ]; then
        echo "Creating Python virtual environment..."
        python3 -m venv ../.venv
    fi
    source ../.venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    cd ..
    
    echo "📦 Installing Frontend Dependencies..."
    cd frontend
    if [ ! -d "node_modules" ]; then
        echo "Installing Node.js packages..."
        npm install
    fi
    cd ..
    
    echo "✅ All packages installed!"
}

# Function to start service in new terminal
start_service() {
    local service_name=$1
    local script_path=$2
    local port=$3
    
    echo "Starting $service_name on port $port..."
    gnome-terminal --title="$service_name" -- bash -c "cd $(pwd) && chmod +x $script_path && ./$script_path; exec bash"
    sleep 2
}

# Install packages first
install_packages

# Make scripts executable
chmod +x start_backend.sh
chmod +x start_frontend.sh  
chmod +x start_ai.sh

# Check if running in code editor terminal
if [ -n "$VSCODE_PID" ] || [ -n "$CURSOR_PID" ] || [ "$TERM_PROGRAM" = "vscode" ] || [ "$TERM_PROGRAM" = "cursor" ]; then
    echo "📝 Running in Code Editor Terminal - Starting services in background..."
    
    # Start services in background
    echo "🚀 Starting Backend..."
    ./start_backend.sh &
    BACKEND_PID=$!
    
    echo "🤖 Starting AI Service..."
    ./start_ai.sh &
    AI_PID=$!
    
    echo "🎨 Starting Frontend..."
    ./start_frontend.sh &
    FRONTEND_PID=$!
    
    echo "📊 Database available at: backend/attacks.db"
    
    # Save PIDs for stopping later
    echo $BACKEND_PID > .backend.pid
    echo $AI_PID > .ai.pid
    echo $FRONTEND_PID > .frontend.pid
    
    echo ""
    echo "✅ All services started in background!"
    echo "📱 Frontend: http://localhost:3000"
    echo "🔧 Backend: http://localhost:5000"
    echo "🤖 AI Service: http://localhost:5001"
    echo "📊 Database: backend/attacks.db"
    echo ""
    echo "🛑 To stop all services, run: ./stop_all.sh"
    echo "📊 To view database, run: ./view_db.sh"
    echo ""
    echo "Services are running in background. You can continue using this terminal."
    
else
    # Start all services in separate terminals (for regular terminal)
    echo "🚀 Starting Backend in Terminal 1..."
    gnome-terminal --title="Backend Server" -- bash -c "cd $(pwd) && ./start_backend.sh; exec bash"

    echo "🤖 Starting AI Service in Terminal 2..."  
    gnome-terminal --title="AI Service" -- bash -c "cd $(pwd) && ./start_ai.sh; exec bash"

    echo "🎨 Starting Frontend in Terminal 3..."
    gnome-terminal --title="Frontend Server" -- bash -c "cd $(pwd) && ./start_frontend.sh; exec bash"

    echo "📊 Starting Database Viewer in Terminal 4..."
    gnome-terminal --title="Database Viewer" -- bash -c "cd $(pwd) && echo 'Database Location: backend/attacks.db' && echo 'View data with: python3 -c \"import sqlite3; conn=sqlite3.connect(\\\"backend/attacks.db\\\"); cursor=conn.cursor(); cursor.execute(\\\"SELECT attack_id, attack_type, target_host, status FROM attacks ORDER BY start_time DESC LIMIT 10\\\"); [print(row) for row in cursor.fetchall()]; conn.close()\"' && echo 'Press any key to exit...' && read -n 1; exec bash"
fi

echo ""
echo "✅ All services started in separate terminals!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo "🤖 AI Service: http://localhost:5001"
echo "📊 Database: backend/attacks.db"
echo ""
echo "🎯 Each service is running in its own terminal window"
echo "🛑 To stop all services, run: ./stop_all.sh"
echo ""
echo "Script completed! Services are running in background terminals."
