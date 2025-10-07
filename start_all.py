#!/usr/bin/env python3
"""
Complete Application Startup Script
Starts Backend, Frontend, and AI services with proper cleanup
"""

import subprocess
import time
import signal
import sys
import os
import psutil
from pathlib import Path

class ServiceManager:
    def __init__(self):
        self.processes = {}
        self.running = True
        
    def kill_existing_processes(self):
        """Kill existing processes on required ports"""
        ports = [3000, 5000, 5001]
        for port in ports:
            try:
                for proc in psutil.process_iter(['pid', 'name', 'connections']):
                    try:
                        for conn in proc.info['connections'] or []:
                            if conn.laddr.port == port:
                                print(f"🔄 Killing process {proc.info['pid']} on port {port}")
                                proc.kill()
                                time.sleep(1)
                    except (psutil.NoSuchProcess, psutil.AccessDenied):
                        pass
            except Exception as e:
                print(f"⚠️ Error killing processes on port {port}: {e}")
    
    def start_backend(self):
        """Start Flask backend"""
        print("🚀 Starting Backend...")
        try:
            os.chdir("backend")
            proc = subprocess.Popen([
                "python3", "app.py"
            ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            self.processes['backend'] = proc
            print("✅ Backend started")
            return True
        except Exception as e:
            print(f"❌ Backend failed: {e}")
            return False
    
    def start_frontend(self):
        """Start React frontend"""
        print("🚀 Starting Frontend...")
        try:
            os.chdir("../frontend")
            proc = subprocess.Popen([
                "npm", "start"
            ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            self.processes['frontend'] = proc
            print("✅ Frontend started")
            return True
        except Exception as e:
            print(f"❌ Frontend failed: {e}")
            return False
    
    def start_ai(self):
        """Start AI service"""
        print("🚀 Starting AI Service...")
        try:
            os.chdir("../ai_learning_system")
            proc = subprocess.Popen([
                "python3", "simple_ai_api.py"
            ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            self.processes['ai'] = proc
            print("✅ AI Service started")
            return True
        except Exception as e:
            print(f"❌ AI Service failed: {e}")
            return False
    
    def cleanup(self):
        """Cleanup all processes"""
        print("\n🛑 Shutting down all services...")
        for name, proc in self.processes.items():
            if proc and proc.poll() is None:
                print(f"🔄 Stopping {name}...")
                proc.terminate()
                try:
                    proc.wait(timeout=5)
                    print(f"✅ {name} stopped")
                except subprocess.TimeoutExpired:
                    print(f"⚠️ Force killing {name}...")
                    proc.kill()
        
        # Force cleanup of any remaining processes
        self.kill_existing_processes()
        print("✅ All services stopped")
    
    def signal_handler(self, sig, frame):
        """Handle shutdown signals"""
        self.running = False
        self.cleanup()
        sys.exit(0)
    
    def run(self):
        """Main run method"""
        # Setup signal handlers
        signal.signal(signal.SIGINT, self.signal_handler)
        signal.signal(signal.SIGTERM, self.signal_handler)
        
        print("🎯 Starting Security Testing Application...")
        
        # Kill existing processes
        self.kill_existing_processes()
        time.sleep(2)
        
        # Start services
        success = True
        success &= self.start_backend()
        time.sleep(3)
        
        success &= self.start_ai()
        time.sleep(2)
        
        success &= self.start_frontend()
        
        if success:
            print("\n🎉 All services started successfully!")
            print("📱 Frontend: http://localhost:3000")
            print("🔧 Backend: http://localhost:5000")
            print("🤖 AI Service: http://localhost:5001")
            print("\nPress Ctrl+C to stop all services")
            
            # Keep running
            try:
                while self.running:
                    time.sleep(1)
            except KeyboardInterrupt:
                pass
        else:
            print("❌ Some services failed to start")
            self.cleanup()
            sys.exit(1)

if __name__ == "__main__":
    manager = ServiceManager()
    manager.run()
