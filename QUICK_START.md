# 🚀 Quick Start Guide - DoS/DDoS Testing Application

## ⚠️ **IMPORTANT DISCLAIMER**
This application is designed for **AUTHORIZED SECURITY TESTING ONLY**. 
- Use only on systems you own or have explicit permission to test
- Never use against production systems without proper authorization
- This tool is for educational and security research purposes

## 🎯 What This Application Does

This is a comprehensive DoS/DDoS testing application that allows you to:

1. **Simulate various attack types**:
   - HTTP Flood (GET/POST/HEAD requests)
   - TCP SYN Flood (connection exhaustion)
   - UDP Flood (packet flooding)
   - ICMP Flood (ping flooding)
   - Slowloris (slow HTTP requests)
   - DNS Amplification (DNS query flooding)

2. **Monitor attacks in real-time**:
   - Real-time statistics and metrics
   - System resource monitoring
   - Network traffic analysis
   - Attack success rate tracking

3. **Configure attack parameters**:
   - Customizable packet counts
   - Adjustable attack rates
   - Target system configuration
   - Payload size customization

## 🛠️ Prerequisites

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **Linux/Windows/macOS** (tested on Linux)

## 🚀 Quick Setup

### Option 1: Automated Setup (Recommended)

**Linux/macOS:**
```bash
./setup.sh
```

**Windows:**
```cmd
setup.bat
```

### Option 2: Manual Setup

#### Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate.bat
pip install -r requirements.txt
```

#### Frontend Setup
```bash
cd frontend
npm install
```

## 🎮 Running the Application

### 1. Start Backend Server
```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate.bat
python app.py
```

**Expected output:**
```
Starting DoS/DDoS Testing Server...
Server will be available at http://localhost:5000
⚠️  WARNING: This tool is for AUTHORIZED testing only!
```

### 2. Start Frontend (New Terminal)
```bash
cd frontend
npm start
```

**Expected output:**
```
Compiled successfully!

You can now view dos-ddos-tester-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

### 3. Open Browser
Navigate to: `http://localhost:3000`

## 🌐 Using Localtunnel (As Per Your Preference)

### Backend (Port 5000)
```bash
npx localtunnel --port 5000
```

### Frontend (Port 3000)
```bash
npx localtunnel --port 3000
```

**Use the localtunnel URLs in your frontend settings for remote access.**

## 🎯 First Attack Test

1. **Navigate to Attack Panel** in the sidebar
2. **Select Attack Type**: Start with "HTTP Flood Attack"
3. **Configure Target**:
   - Host: `localhost` or `127.0.0.1`
   - Port: `80` (or any test port)
4. **Set Parameters**:
   - Request Count: `100` (start small)
   - Concurrent Requests: `10`
   - Method: `GET`
5. **Click "Launch Attack"**
6. **Monitor Results** in the Dashboard and Monitoring sections

## 📊 Understanding the Interface

### Dashboard
- **System Status**: CPU, Memory, Network usage
- **Active Attacks**: Currently running attacks
- **Quick Actions**: Launch attacks, view monitoring

### Attack Panel
- **Attack Configuration**: Select attack type and parameters
- **Target Configuration**: Set target host, port, path
- **Parameter Tuning**: Adjust attack intensity and behavior

### Monitoring
- **Real-time Stats**: Live attack statistics
- **System Metrics**: Resource usage monitoring
- **Network Info**: Interface and connection details

### Settings
- **Connection**: Backend server configuration
- **Display**: Theme and notification preferences
- **Security**: Important usage guidelines

## 🔒 Safety Guidelines

1. **Always test on isolated environments**
2. **Use virtual machines or test networks**
3. **Monitor system resources during testing**
4. **Have emergency stop procedures ready**
5. **Document all testing activities**
6. **Never test production systems without permission**

## 🚨 Emergency Stop

- **Stop All Attacks**: Use the "Stop All Attacks" button in Dashboard
- **Kill Backend**: `Ctrl+C` in the backend terminal
- **Kill Frontend**: `Ctrl+C` in the frontend terminal

## 📝 Logging

- **Backend Logs**: Check console output for detailed attack logs
- **Frontend Logs**: Check browser console for connection issues
- **Attack History**: View completed attacks in the monitoring section

## 🐛 Troubleshooting

### Common Issues

1. **"Module not found" errors**:
   - Ensure virtual environment is activated
   - Reinstall requirements: `pip install -r requirements.txt`

2. **"Port already in use"**:
   - Change ports in `backend/app.py` and `frontend/package.json`
   - Kill processes using the ports

3. **"Connection refused"**:
   - Ensure backend is running
   - Check firewall settings
   - Verify port configuration

4. **"npm install fails"**:
   - Clear npm cache: `npm cache clean --force`
   - Delete `node_modules` and `package-lock.json`
   - Reinstall: `npm install`

### Getting Help

- Check the console output for error messages
- Verify all prerequisites are installed
- Ensure ports are not blocked by firewall
- Check network connectivity

## 🎉 You're Ready!

Your DoS/DDoS testing application is now set up and ready for authorized security testing. Remember to:

- ✅ Always test on systems you own or have permission to test
- ✅ Start with small attack parameters
- ✅ Monitor system resources
- ✅ Document your testing activities
- ✅ Use responsibly and ethically

Happy testing! 🚀
