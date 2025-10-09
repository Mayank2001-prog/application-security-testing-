# Application Testing Attacks

A comprehensive web application security testing platform with AI-powered vulnerability analysis and automated attack execution.

## Features

- **AI-Powered Analysis** - Intelligent vulnerability detection and website analysis
- **Automated Attacks** - SQL injection, XSS, and other security testing
- **Web Crawling** - Automated website discovery and form analysis
- **Real-time Monitoring** - Live attack progress and results tracking
- **Educational Guidance** - Step-by-step attack execution with explanations

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- Python 3.8+
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd application-testing-attacks
```

2. **Backend Setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

3. **Frontend Setup**
```bash
cd frontend
npm install
npm start
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

1. Open http://localhost:3000
2. Navigate to "Enhanced AI Analyzer"
3. Enter a target URL
4. Click "Execute Attack" to start security testing
5. Monitor real-time results and analysis

## Project Structure

```
application-testing-attacks/
├── frontend/                 # React TypeScript frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── services/         # API services
│   │   └── types/           # TypeScript definitions
│   └── package.json
├── backend/                  # Flask Python backend
│   ├── ai/                  # AI system modules
│   ├── attacks/             # Attack implementations
│   ├── auth/                # Authentication
│   ├── database/            # Database models
│   └── utils/               # Utility functions
└── README.md
```

## API Endpoints

### Enhanced Attack API

- `POST /api/enhanced-attack/spider-crawl` - Crawl website for vulnerabilities
- `POST /api/enhanced-attack/full-attack-analysis` - Complete attack analysis

### AI Analysis API

- `POST /api/ai/analyze-website` - Analyze website for vulnerabilities
- `POST /api/ai/execute-attack` - Execute specific attack with AI guidance

## Development

### Frontend Development
```bash
cd frontend
npm install
npm start
```

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Disclaimer

⚠️ **This tool is for educational and authorized testing purposes only. Always ensure you have proper authorization before testing any website or application.**