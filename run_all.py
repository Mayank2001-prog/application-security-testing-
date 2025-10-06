#!/usr/bin/env python3
"""
🚀 Complete System Launcher
Automatically starts Frontend, Backend, and AI Learning System
"""

import os
import sys
import subprocess
import time
import signal
import threading
import webbrowser
from pathlib import Path
import psutil
import requests
from datetime import datetime

class SystemLauncher:
    def __init__(self):
        self.project_root = Path(__file__).parent
        self.processes = {}
        self.running = True
        
        # Colors for output
        self.colors = {
            'red': '\033[91m',
            'green': '\033[92m',
            'yellow': '\033[93m',
            'blue': '\033[94m',
            'purple': '\033[95m',
            'cyan': '\033[96m',
            'white': '\033[97m',
            'bold': '\033[1m',
            'end': '\033[0m'
        }
    
    def print_banner(self):
        """Print startup banner"""
        banner = f"""
{self.colors['cyan']}{self.colors['bold']}
╔══════════════════════════════════════════════════════════════╗
║                    🚀 SECURITY TESTING PLATFORM 🚀           ║
║                                                              ║
║  🤖 AI Learning System  |  🔗 Backend API  |  🎨 Frontend   ║
║                                                              ║
║  Starting all services automatically...                      ║
╚══════════════════════════════════════════════════════════════╝
{self.colors['end']}"""
        print(banner)
    
    def print_status(self, message, status="info"):
        """Print status message with color"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        color = self.colors.get(status, self.colors['white'])
        
        if status == "success":
            icon = "✅"
        elif status == "error":
            icon = "❌"
        elif status == "warning":
            icon = "⚠️"
        elif status == "info":
            icon = "ℹ️"
        else:
            icon = "🔧"
        
        print(f"{color}[{timestamp}] {icon} {message}{self.colors['end']}")
    
    def check_port(self, port):
        """Check if port is available"""
        try:
            for conn in psutil.net_connections():
                if conn.laddr.port == port:
                    return False
            return True
        except:
            return True
    
    def wait_for_service(self, url, name, timeout=None):
        """Wait for service to be ready. If timeout is None, wait indefinitely."""
        self.print_status(f"Waiting for {name} to start...", "info")
        
        start_time = time.time()
        while True:
            try:
                response = requests.get(url, timeout=2)
                if response.status_code == 200:
                    self.print_status(f"{name} is ready!", "success")
                    return True
            except Exception:
                pass
            
            # If timeout specified and exceeded, report but continue waiting to avoid hard fail
            if timeout is not None and (time.time() - start_time) >= timeout:
                self.print_status(f"{name} not ready yet (continuing to wait)...", "warning")
                timeout = None  # Only warn once, then wait indefinitely
            
            time.sleep(2)
    
    def install_dependencies(self):
        """Install required dependencies"""
        self.print_status("Installing dependencies...", "info")
        
        # Install Python dependencies
        try:
            subprocess.run([
                sys.executable, '-m', 'pip', 'install', 
                'flask', 'flask-cors', 'requests', 'psutil'
            ], check=True, capture_output=True)
            self.print_status("Python dependencies installed", "success")
        except subprocess.CalledProcessError as e:
            self.print_status(f"Error installing Python dependencies: {e}", "error")
        
        # Install Node.js dependencies
        frontend_dir = self.project_root / "frontend"
        if frontend_dir.exists():
            try:
                subprocess.run(['npm', 'install'], cwd=frontend_dir, check=True, capture_output=True)
                self.print_status("Node.js dependencies installed", "success")
            except subprocess.CalledProcessError as e:
                self.print_status(f"Error installing Node.js dependencies: {e}", "error")
    
    def start_ai_system(self):
        """Start AI Learning System"""
        self.print_status("Starting AI Learning System...", "info")
        
        if not self.check_port(5001):
            self.print_status("Port 5001 is already in use", "warning")
            # If another instance is already running and healthy, accept it
            if self.wait_for_service("http://localhost:5001/api/ai/health", "AI Learning System", timeout=10):
                self.processes['ai'] = None
                return 'external'
            else:
                return None
        
        try:
            ai_dir = self.project_root / "ai_learning_system"
            process = subprocess.Popen([
                sys.executable, 'simple_ai_api.py'
            ], cwd=ai_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            
            self.processes['ai'] = process
            self.print_status("AI Learning System started (PID: {})".format(process.pid), "success")
            
            # Wait for AI system to be ready (no hard timeout)
            if self.wait_for_service("http://localhost:5001/api/ai/health", "AI Learning System"):
                return process
            else:
                process.terminate()
                return None
                
        except Exception as e:
            self.print_status(f"Error starting AI system: {e}", "error")
            return None
    
    def start_backend(self):
        """Start Backend Server"""
        self.print_status("Starting Backend Server...", "info")
        
        if not self.check_port(5000):
            self.print_status("Port 5000 is already in use", "warning")
            # If an instance is running and healthy, accept it
            if self.wait_for_service("http://localhost:5000/api/system-info", "Backend Server", timeout=10):
                self.processes['backend'] = None
                return 'external'
            else:
                return None
        
        try:
            backend_dir = self.project_root / "backend"
            process = subprocess.Popen([
                sys.executable, 'app.py'
            ], cwd=backend_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            
            self.processes['backend'] = process
            self.print_status("Backend Server started (PID: {})".format(process.pid), "success")
            
            # Wait for backend to be ready (no hard timeout)
            if self.wait_for_service("http://localhost:5000/api/system-info", "Backend Server"):
                return process
            else:
                process.terminate()
                return None
                
        except Exception as e:
            self.print_status(f"Error starting backend: {e}", "error")
            return None
    
    def start_frontend(self):
        """Start Frontend Development Server"""
        self.print_status("Starting Frontend Development Server...", "info")
        
        if not self.check_port(3000):
            self.print_status("Port 3000 is already in use", "warning")
            # If an instance is running and healthy, accept it
            if self.wait_for_service("http://localhost:3000", "Frontend Server", timeout=10):
                self.processes['frontend'] = None
                return 'external'
            else:
                return None
        
        try:
            frontend_dir = self.project_root / "frontend"
            process = subprocess.Popen([
                'npm', 'start'
            ], cwd=frontend_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            
            self.processes['frontend'] = process
            self.print_status("Frontend Server started (PID: {})".format(process.pid), "success")
            
            # Wait for frontend to be ready (no hard timeout)
            if self.wait_for_service("http://localhost:3000", "Frontend Server"):
                return process
            else:
                process.terminate()
                return None
                
        except Exception as e:
            self.print_status(f"Error starting frontend: {e}", "error")
            return None
    
    def open_browser(self):
        """Open browser to the application"""
        time.sleep(2)  # Wait a bit more for frontend to fully load
        try:
            webbrowser.open('http://localhost:3000')
            self.print_status("Browser opened to http://localhost:3000", "success")
        except Exception as e:
            self.print_status(f"Could not open browser: {e}", "warning")
    
    def monitor_processes(self):
        """Monitor all processes and restart if needed"""
        while self.running:
            for name, process in self.processes.items():
                if process and process.poll() is not None:
                    self.print_status(f"{name} process stopped, restarting...", "warning")
                    
                    if name == 'ai':
                        self.start_ai_system()
                    elif name == 'backend':
                        self.start_backend()
                    elif name == 'frontend':
                        self.start_frontend()
            
            time.sleep(5)
    
    def signal_handler(self, sig, frame):
        """Handle shutdown signals"""
        self.print_status("Shutting down all services...", "warning")
        self.running = False
        
        for name, process in self.processes.items():
            if process and process.poll() is None:
                self.print_status(f"Stopping {name}...", "info")
                process.terminate()
                try:
                    process.wait(timeout=5)
                    self.print_status(f"{name} stopped", "success")
                except subprocess.TimeoutExpired:
                    self.print_status(f"Force killing {name}...", "warning")
                    process.kill()
        
        self.print_status("All services stopped. Goodbye! 👋", "success")
        sys.exit(0)
    
    def print_services_info(self):
        """Print services information"""
        info = f"""
{self.colors['green']}{self.colors['bold']}
╔══════════════════════════════════════════════════════════════╗
║                    🎉 ALL SERVICES RUNNING! 🎉               ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  🌐 Frontend:     http://localhost:3000                     ║
║  🔗 Backend API:  http://localhost:5000                     ║
║  🤖 AI System:    http://localhost:5001                     ║
║                                                              ║
║  💬 AI Chat:      Available in the frontend                 ║
║  📊 Monitoring:   Real-time attack monitoring               ║
║  🧠 AI Learning:  Automatic learning from interactions      ║
║                                                              ║
║  Press Ctrl+C to stop all services                          ║
╚══════════════════════════════════════════════════════════════╝
{self.colors['end']}"""
        print(info)
    
    def run(self):
        """Main run function"""
        # Set up signal handlers
        signal.signal(signal.SIGINT, self.signal_handler)
        signal.signal(signal.SIGTERM, self.signal_handler)
        # Ensure children stop if terminal/session closes
        try:
            signal.signal(signal.SIGHUP, self.signal_handler)
        except Exception:
            pass
        
        # Print banner
        self.print_banner()
        
        # Install dependencies
        self.install_dependencies()
        
        # Start all services
        self.print_status("Starting all services...", "info")
        
        # Start AI System (accept existing healthy instance)
        ai_process = self.start_ai_system()
        if not ai_process:
            # As a fallback, keep waiting for an external instance that might be starting elsewhere
            if not self.wait_for_service("http://localhost:5001/api/ai/health", "AI Learning System", timeout=None):
                self.print_status("Failed to start AI system", "error")
                return False
        
        # Start Backend (accept existing healthy instance)
        backend_process = self.start_backend()
        if not backend_process:
            if not self.wait_for_service("http://localhost:5000/api/system-info", "Backend Server", timeout=None):
                self.print_status("Failed to start backend", "error")
                return False
        
        # Start Frontend (accept existing healthy instance)
        frontend_process = self.start_frontend()
        if not frontend_process:
            if not self.wait_for_service("http://localhost:3000", "Frontend Server", timeout=None):
                self.print_status("Failed to start frontend", "error")
                return False
        
        # Print services info
        self.print_services_info()
        
        # Open browser
        self.open_browser()
        
        # Start monitoring
        monitor_thread = threading.Thread(target=self.monitor_processes)
        monitor_thread.daemon = True
        monitor_thread.start()
        
        # Keep main thread alive
        try:
            while self.running:
                time.sleep(1)
        except KeyboardInterrupt:
            self.signal_handler(signal.SIGINT, None)
        
        return True

def main():
    """Main function"""
    launcher = SystemLauncher()
    success = launcher.run()
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
