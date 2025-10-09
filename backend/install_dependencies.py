#!/usr/bin/env python3
"""
Dependency installer for Security Testing Application
Handles missing dependencies gracefully
"""

import subprocess
import sys
import importlib

def install_package(package):
    """Install a package using pip"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        return True
    except subprocess.CalledProcessError:
        return False

def check_and_install_dependencies():
    """Check for required dependencies and install if missing"""
    
    dependencies = {
        'aiohttp': 'aiohttp==3.9.1',
        'requests': 'requests==2.31.0',
        'flask': 'Flask==3.0.0',
        'flask_cors': 'Flask-CORS==4.0.0',
        'flask_socketio': 'Flask-SocketIO==5.3.6',
        'psutil': 'psutil==5.9.6',
        'scapy': 'scapy==2.5.0',
        'netifaces': 'netifaces==0.11.0'
    }
    
    missing_deps = []
    
    print("Checking dependencies...")
    
    for package, pip_package in dependencies.items():
        try:
            importlib.import_module(package)
            print(f"✅ {package} - OK")
        except ImportError:
            print(f"❌ {package} - Missing")
            missing_deps.append(pip_package)
    
    if missing_deps:
        print(f"\nInstalling {len(missing_deps)} missing dependencies...")
        
        for package in missing_deps:
            print(f"Installing {package}...")
            if install_package(package):
                print(f"✅ {package} installed successfully")
            else:
                print(f"❌ Failed to install {package}")
    else:
        print("\n✅ All dependencies are satisfied!")

if __name__ == "__main__":
    check_and_install_dependencies()
