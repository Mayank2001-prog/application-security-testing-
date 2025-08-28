# DoS/DDoS Testing Application

A comprehensive security testing application for simulating and testing various DoS/DDoS attack scenarios.

## 🚨 **IMPORTANT DISCLAIMER**
This application is designed for **AUTHORIZED SECURITY TESTING ONLY**. 
- Use only on systems you own or have explicit permission to test
- Never use against production systems without proper authorization
- This tool is for educational and security research purposes

## 🏗️ Architecture

```
attack/
├── backend/                 # Python Flask API
│   ├── app.py             # Main Flask application
│   ├── attacks/           # Attack simulation modules
│   ├── monitoring/        # Real-time monitoring
│   └── requirements.txt   # Python dependencies
├── frontend/              # React application
│   ├── src/              # React source code
│   ├── public/           # Static assets
│   └── package.json      # Node dependencies
└── docs/                 # Documentation
```

## 🚀 Quick Start

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Using Localtunnel (as per your preference)
```bash
# Backend (Port 5000)
npx localtunnel --port 5000

# Frontend (Port 3000)
npx localtunnel --port 3000
```

## 🎯 Attack Types Supported

1. **HTTP Flood** - HTTP GET/POST request flooding
2. **TCP SYN Flood** - TCP SYN packet flooding
3. **UDP Flood** - UDP packet flooding
4. **ICMP Flood** - ICMP packet flooding
5. **Slowloris** - Slow HTTP request attack
6. **DNS Amplification** - DNS query amplification
7. **Custom Payload** - Custom attack patterns

## 📊 Monitoring Features

- Real-time attack statistics
- Network traffic analysis
- Response time monitoring
- Attack success rate tracking
- Logging and reporting

## 🔒 Security Features

- Rate limiting
- Authentication for admin functions
- Attack validation and safety checks
- Configurable attack intensity limits

## 📝 Usage

1. Start the backend server
2. Open the frontend application
3. Configure target system details
4. Select attack type and parameters
5. Monitor real-time results
6. Generate detailed reports

## ⚠️ Safety Guidelines

- Always test on isolated environments
- Use virtual machines or test networks
- Monitor system resources during testing
- Have emergency stop procedures ready
- Document all testing activities

## 🛠️ Development

This application is built with:
- **Backend**: Python Flask, asyncio, aiohttp
- **Frontend**: React, TypeScript, Material-UI
- **Monitoring**: WebSocket, real-time updates
- **Database**: SQLite for logging and configuration
