#!/usr/bin/env python3
"""
Start AI Learning System
Starts the AI learning system independently
"""

import os
import sys
import subprocess
import time
import signal
import threading
from pathlib import Path

def start_ai_api():
    """Start AI API server"""
    try:
        # Change to the project directory
        project_dir = Path(__file__).parent
        os.chdir(project_dir)
        
        # Start AI API server
        ai_api_process = subprocess.Popen([
            sys.executable, '-m', 'ai_learning_system.ai_api'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        print("🤖 AI Learning System started on port 5001")
        print("📊 AI API available at: http://localhost:5001")
        print("💬 AI Chat available at: http://localhost:5001/api/ai/chat")
        
        return ai_api_process
        
    except Exception as e:
        print(f"❌ Error starting AI system: {e}")
        return None

def start_main_backend():
    """Start main backend server"""
    try:
        # Change to backend directory
        backend_dir = Path(__file__).parent / "backend"
        os.chdir(backend_dir)
        
        # Start main backend
        backend_process = subprocess.Popen([
            sys.executable, 'app.py'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        print("🚀 Main Backend started on port 5000")
        print("🔗 Backend API available at: http://localhost:5000")
        
        return backend_process
        
    except Exception as e:
        print(f"❌ Error starting main backend: {e}")
        return None

def start_frontend():
    """Start frontend development server"""
    try:
        # Change to frontend directory
        frontend_dir = Path(__file__).parent / "frontend"
        os.chdir(frontend_dir)
        
        # Start frontend
        frontend_process = subprocess.Popen([
            'npm', 'start'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        print("🎨 Frontend started on port 3000")
        print("🌐 Frontend available at: http://localhost:3000")
        
        return frontend_process
        
    except Exception as e:
        print(f"❌ Error starting frontend: {e}")
        return None

def monitor_process(process, name):
    """Monitor a process and restart if needed"""
    while True:
        if process.poll() is not None:
            print(f"⚠️  {name} process stopped, restarting...")
            if name == "AI API":
                process = start_ai_api()
            elif name == "Backend":
                process = start_main_backend()
            elif name == "Frontend":
                process = start_frontend()
            
            if process is None:
                print(f"❌ Failed to restart {name}")
                break
        
        time.sleep(5)

def signal_handler(sig, frame):
    """Handle shutdown signals"""
    print("\n🛑 Shutting down AI Learning System...")
    sys.exit(0)

def main():
    """Main function"""
    print("🚀 Starting AI Learning System...")
    print("=" * 50)
    
    # Set up signal handlers
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)
    
    # Start all services
    ai_process = start_ai_api()
    backend_process = start_main_backend()
    frontend_process = start_frontend()
    
    if not ai_process:
        print("❌ Failed to start AI system")
        return
    
    print("\n✅ All services started successfully!")
    print("=" * 50)
    print("🌐 Frontend: http://localhost:3000")
    print("🔗 Backend API: http://localhost:5000")
    print("🤖 AI API: http://localhost:5001")
    print("💬 AI Chat: Available in the frontend")
    print("=" * 50)
    print("Press Ctrl+C to stop all services")
    
    try:
        # Monitor processes
        ai_thread = threading.Thread(target=monitor_process, args=(ai_process, "AI API"))
        backend_thread = threading.Thread(target=monitor_process, args=(backend_process, "Backend"))
        frontend_thread = threading.Thread(target=monitor_process, args=(frontend_process, "Frontend"))
        
        ai_thread.daemon = True
        backend_thread.daemon = True
        frontend_thread.daemon = True
        
        ai_thread.start()
        backend_thread.start()
        frontend_thread.start()
        
        # Keep main thread alive
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        if ai_process:
            ai_process.terminate()
        if backend_process:
            backend_process.terminate()
        if frontend_process:
            frontend_process.terminate()
        print("✅ All services stopped")

if __name__ == "__main__":
    main()
