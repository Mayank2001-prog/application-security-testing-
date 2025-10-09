# 🚀 Security Testing Platform - Quick Start

## One-Click Launch Scripts

Maine aapke liye **3 different scripts** banaye hain jo ek baar run karne se sab kuch automatically start ho jayega:

### 🐍 **Python Script (Recommended)**
```bash
python run_all.py
```

### 🐧 **Linux/Mac Bash Script**
```bash
./start.sh
```

### 🪟 **Windows Batch Script**
```cmd
start.bat
```

## 🎯 What These Scripts Do

### ✅ **Automatic Setup:**
- Install all Python dependencies
- Install all Node.js dependencies
- Check if ports are available
- Start all services in correct order

### 🚀 **Services Started:**
1. **AI Learning System** (Port 5001)
2. **Backend API Server** (Port 5000)  
3. **Frontend Development Server** (Port 3000)

### 🌐 **Automatic Browser Opening:**
- Opens http://localhost:3000 automatically
- All services ready to use

## 📊 **Service URLs**

| Service | URL | Description |
|---------|-----|-------------|
| 🌐 **Frontend** | http://localhost:3000 | Main application interface |
| 🔗 **Backend API** | http://localhost:5000 | REST API endpoints |
| 🤖 **AI System** | http://localhost:5001 | AI Learning API |

## 🧠 **AI Learning Features**

### **Automatic Learning:**
- ✅ Learns from codebase analysis
- ✅ Learns from every attack execution
- ✅ Learns from user conversations
- ✅ Stores learning in SQLite database
- ✅ **Simple AI Mode** - Works without complex ML dependencies

### **AI Capabilities:**
- 💬 **Real-time Chat** - Ask questions about attacks, code, troubleshooting
- 🔧 **Code Analysis** - Understands your entire codebase
- 🎯 **Attack Guidance** - Helps configure and optimize attacks
- 🐛 **Troubleshooting** - Provides solutions to problems
- 📚 **Learning Memory** - Remembers all interactions
- 🚀 **Fast Startup** - No ML dependencies required

## 🛠️ **Manual Start (If Scripts Don't Work)**

### **Terminal 1 - AI Learning System:**
```bash
cd ai_learning_system
python simple_ai_api.py
```

### **Terminal 2 - Backend Server:**
```bash
cd backend
python app.py
```

### **Terminal 3 - Frontend Server:**
```bash
cd frontend
npm start
```

## 🔧 **Troubleshooting**

### **Port Already in Use:**
```bash
# Kill processes on ports
sudo lsof -ti:3000 | xargs kill -9
sudo lsof -ti:5000 | xargs kill -9
sudo lsof -ti:5001 | xargs kill -9
```

### **Dependencies Missing:**
```bash
# Install Python dependencies
pip install flask flask-cors requests psutil openai

# Install Node.js dependencies
cd frontend
npm install
```

### **AI System Not Learning:**
- Check if AI service is running on port 5001
- Check database file: `ai_learning_system/ai_learning.db`
- Check logs in terminal

## 🎉 **Features Available After Start**

### **Frontend Interface:**
- 🎨 Modern Material-UI design
- 💬 AI Chat assistant
- 🎯 Attack configuration panel
- 📊 Real-time monitoring
- 🧠 AI learning statistics

### **Backend API:**
- 🔗 REST API endpoints
- 🤖 AI learning integration
- 📈 Attack execution
- 📊 System monitoring

### **AI Learning System:**
- 🧠 Self-learning from codebase
- 💾 SQLite database storage
- 🔄 Continuous improvement
- 🎯 Context-aware responses

## 🚀 **Quick Test**

After starting all services:

1. **Open** http://localhost:3000
2. **Go to** Attack Panel
3. **Configure** an HTTP Flood attack
4. **Launch** the attack
5. **Watch** real-time monitoring
6. **Chat** with AI about the results

## 📝 **Notes**

- **First run** may take longer due to dependency installation
- **AI learning** improves over time with more interactions
- **All data** is stored locally in SQLite database
- **No internet** required for AI functionality
- **Automatic restart** if any service crashes

---

**🎯 Just run `python run_all.py` and everything will start automatically!** 🚀