#!/bin/bash

echo "Installing Python dependencies for Security Testing Application..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Upgrade pip
pip install --upgrade pip

# Install required packages
echo "Installing required packages..."
pip install flask>=2.0.0
pip install flask-cors>=3.0.0
pip install flask-socketio>=5.0.0
pip install python-socketio>=5.0.0
pip install psutil>=5.8.0
pip install netifaces>=0.11.0
pip install flask-limiter>=2.0.0
pip install requests>=2.25.0

# Install optional packages
echo "Installing optional packages..."
pip install aiohttp>=3.8.0 || echo "Warning: aiohttp not installed"
pip install PyJWT>=2.4.0 || echo "Warning: PyJWT not installed"
pip install dnspython>=2.1.0 || echo "Warning: dnspython not installed"

echo "Dependencies installation completed!"
echo "To activate virtual environment, run: source venv/bin/activate"
echo "To start the application, run: python app.py"
