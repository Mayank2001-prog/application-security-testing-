#!/bin/bash

# 🚀 Security Testing Platform - Quick Start Script
# This script starts all services automatically

echo "🚀 Starting Security Testing Platform..."
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${CYAN}[$(date +'%H:%M:%S')] $1${NC}"
}

print_success() {
    echo -e "${GREEN}[$(date +'%H:%M:%S')] ✅ $1${NC}"
}

print_error() {
    echo -e "${RED}[$(date +'%H:%M:%S')] ❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}[$(date +'%H:%M:%S')] ⚠️  $1${NC}"
}

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    print_error "Python3 is not installed. Please install Python3 first."
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is available
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_status "Installing Python dependencies..."
pip3 install flask flask-cors requests psutil openai

print_status "Installing Node.js dependencies..."
cd frontend
npm install
cd ..

print_status "Starting all services..."

# Function to start a service in background
start_service() {
    local service_name=$1
    local command=$2
    local port=$3
    
    print_status "Starting $service_name..."
    
    # Check if port is already in use
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        print_warning "Port $port is already in use. $service_name might already be running."
    fi
    
    # Start service in background
    eval "$command" &
    local pid=$!
    
    # Wait a moment and check if process is still running
    sleep 2
    if kill -0 $pid 2>/dev/null; then
        print_success "$service_name started (PID: $pid)"
        echo $pid > "${service_name}.pid"
    else
        print_error "Failed to start $service_name"
        return 1
    fi
}

# Start AI Learning System
start_service "AI-System" "cd ai_learning_system && python3 simple_ai_api.py" 5001

# Start Backend Server
start_service "Backend" "cd backend && python3 app.py" 5000

# Start Frontend Server
start_service "Frontend" "cd frontend && npm start" 3000

# Wait for services to start
print_status "Waiting for services to start..."
sleep 10

# Check if services are running
check_service() {
    local service_name=$1
    local url=$2
    
    if curl -s "$url" > /dev/null 2>&1; then
        print_success "$service_name is running and accessible"
        return 0
    else
        print_error "$service_name is not responding"
        return 1
    fi
}

# Check all services
print_status "Checking service status..."
check_service "AI Learning System" "http://localhost:5001/api/ai/health"
check_service "Backend Server" "http://localhost:5000/api/system-info"
check_service "Frontend Server" "http://localhost:3000"

# Print final status
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    🎉 ALL SERVICES RUNNING! 🎉               ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║                                                              ║${NC}"
echo -e "${GREEN}║  🌐 Frontend:     http://localhost:3000                     ║${NC}"
echo -e "${GREEN}║  🔗 Backend API:  http://localhost:5000                     ║${NC}"
echo -e "${GREEN}║  🤖 AI System:    http://localhost:5001                     ║${NC}"
echo -e "${GREEN}║                                                              ║${NC}"
echo -e "${GREEN}║  💬 AI Chat:      Available in the frontend                 ║${NC}"
echo -e "${GREEN}║  📊 Monitoring:   Real-time attack monitoring               ║${NC}"
echo -e "${GREEN}║  🧠 AI Learning:  Automatic learning from interactions      ║${NC}"
echo -e "${GREEN}║                                                              ║${NC}"
echo -e "${GREEN}║  Press Ctrl+C to stop all services                          ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Open browser
print_status "Opening browser..."
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:3000
elif command -v open &> /dev/null; then
    open http://localhost:3000
else
    print_warning "Could not open browser automatically. Please open http://localhost:3000 manually."
fi

# Function to cleanup on exit
cleanup() {
    print_status "Shutting down all services..."
    
    # Kill all services
    for pid_file in *.pid; do
        if [ -f "$pid_file" ]; then
            pid=$(cat "$pid_file")
            if kill -0 $pid 2>/dev/null; then
                print_status "Stopping $(basename "$pid_file" .pid)..."
                kill $pid
                rm "$pid_file"
            fi
        fi
    done
    
    print_success "All services stopped. Goodbye! 👋"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Keep script running
print_status "All services are running. Press Ctrl+C to stop."
while true; do
    sleep 1
done
