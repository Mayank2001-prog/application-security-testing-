#!/usr/bin/env python3
"""
Simple AI API - Basic AI Learning System without ML dependencies
Fallback AI system that works without complex ML libraries
"""

import os
import sys
import json
import logging
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Simple AI responses without ML
SIMPLE_RESPONSES = {
    'attack_help': {
        'http_flood': """
🔴 **HTTP Flood Attack Configuration:**

**Target Settings:**
• Host: Set target IP or domain
• Port: 80 (HTTP) or 443 (HTTPS)
• Path: / (root) or specific endpoint

**Parameters:**
• Request Count: 100-1000 requests
• Concurrent Requests: 10-50 threads
• Duration: 30-300 seconds
• Method: GET, POST, HEAD

**Example Configuration:**
```json
{
  "target": "192.168.1.100",
  "port": 80,
  "path": "/",
  "request_count": 500,
  "concurrent_requests": 25,
  "duration": 60
}
```

**Tips:**
• Start with low intensity
• Monitor system resources
• Check target connectivity first
        """,
        'tcp_syn_flood': """
🔴 **TCP SYN Flood Attack Configuration:**

**Target Settings:**
• Host: Target IP address
• Port: 80, 443, or any open port
• Source IP: Spoofed or real IP

**Parameters:**
• Packet Count: 1000-10000 packets
• Packet Size: 64-1500 bytes
• Delay: 0.001-0.1 seconds
• Timeout: 5-30 seconds

**Example Configuration:**
```json
{
  "target": "192.168.1.100",
  "port": 80,
  "packet_count": 5000,
  "packet_size": 64,
  "delay": 0.01
}
```

**How to Execute:**
1. Go to Attack Panel in the frontend
2. Select "TCP SYN Flood" from attack types
3. Configure target host and port
4. Set packet count and delay parameters
5. Click "Launch Security Test"

**Tips:**
• Use with caution - can be detected
• Monitor network traffic
• Check firewall rules
• Start with low intensity
• Test on isolated network first
        """,
        'udp_flood': """
🔴 **UDP Flood Attack Configuration:**

**Target Settings:**
• Host: Target IP address
• Port: 53 (DNS), 123 (NTP), or any UDP port
• Source Port: Random or specific

**Parameters:**
• Packet Count: 1000-10000 packets
• Packet Size: 64-1500 bytes
• Delay: 0.001-0.1 seconds
• Timeout: 5-30 seconds

**Example Configuration:**
```json
{
  "target": "192.168.1.100",
  "port": 53,
  "packet_count": 3000,
  "packet_size": 512,
  "delay": 0.05
}
```

**Tips:**
• UDP is connectionless - faster
• Can overwhelm target quickly
• Monitor bandwidth usage
        """
    },
    'troubleshooting': {
        'memory_issue': """
🔧 **Memory Usage Troubleshooting:**

**Check Running Processes:**
```bash
ps aux --sort=-%mem | head -10
```

**Check Memory Usage:**
```bash
free -h
top -o %MEM
```

**Common Causes:**
• Too many concurrent attacks
• Memory leaks in code
• Insufficient system RAM
• Background processes

**Solutions:**
• Reduce attack intensity
• Restart services
• Close unnecessary applications
• Add more RAM
        """,
        'network_issue': """
🔧 **Network Issues Troubleshooting:**

**Check Network Connections:**
```bash
netstat -tulpn
ss -tulpn
```

**Check Port Availability:**
```bash
lsof -i :5000
lsof -i :3000
lsof -i :5001
```

**Common Issues:**
• Port already in use
• Firewall blocking
• Network connectivity
• DNS resolution

**Solutions:**
• Kill conflicting processes
• Check firewall settings
• Test connectivity
• Restart network services
        """,
        'attack_not_working': """
🔧 **Attack Not Working Troubleshooting:**

**Check Backend Status:**
• Is backend running on port 5000?
• Check backend logs for errors
• Verify attack configuration

**Check Target:**
• Is target reachable?
• Is port open?
• Is service running?

**Check Parameters:**
• Valid target host/IP
• Correct port number
• Reasonable intensity values
• Proper attack type selection

**Solutions:**
• Restart backend server
• Verify target connectivity
• Check parameter values
• Review error logs
        """
    },
        'website_analysis': """
🔍 **Website Security Analysis Guide:**

**How to Analyze a Website:**
1. **Go to AI Security Analyzer** in the frontend
2. **Enter target URL** (e.g., https://example.com)
3. **Click "Start Analysis"** to begin scanning
4. **Review results** for vulnerabilities

**What We Analyze:**
• **Security Headers** - Missing security headers
• **SSL/TLS Configuration** - Certificate issues
• **Open Ports** - Exposed services
• **Vulnerabilities** - Common web vulnerabilities
• **Technology Stack** - Server and framework detection

**Attack Vectors to Test:**
• **HTTP Flood** - Test server capacity
• **SQL Injection** - Test input validation
• **XSS Attacks** - Test output encoding
• **CSRF** - Test token validation
• **Directory Traversal** - Test file access

**Example Analysis:**
```
Target: https://example.com
Ports: 80, 443, 8080
Headers: Missing X-Frame-Options, CSP
Vulnerabilities: SQL Injection possible
Recommended Attacks: SQLI, XSS, HTTP Flood
```

**Pro Tips:**
• Always get permission before testing
• Start with non-destructive tests
• Document all findings
• Use appropriate attack intensity
        """,
        'tool_guidance': """
🛠️ **Security Testing Platform Guide:**

**Platform Features:**
• **Attack Panel** - Configure and launch attacks
• **AI Security Analyzer** - Website vulnerability analysis
• **Live Monitoring** - Real-time attack monitoring
• **Advanced Attacks** - Sophisticated testing tools
• **AI Learning Chat** - Get instant guidance

**How to Use This Tool:**
1. **Start with Analysis** - Use AI Security Analyzer first
2. **Configure Attacks** - Set appropriate parameters
3. **Monitor Progress** - Watch real-time statistics
4. **Generate Reports** - Document your findings

**Available Attack Types:**
• **HTTP Flood** - Web server stress testing
• **TCP SYN Flood** - Network layer testing
• **UDP Flood** - UDP service testing
• **XSS Attack** - Cross-site scripting testing
• **SQL Injection** - Database security testing
• **Brute Force** - Authentication testing

**Best Practices:**
• Always test on authorized targets
• Start with low intensity
• Monitor system resources
• Document all activities
• Use appropriate attack types

**Quick Start:**
1. Go to Dashboard
2. Click "AI Security Analyzer"
3. Enter target URL
4. Review analysis results
5. Configure appropriate attacks
        """,
        'general_help': """
🤖 **AI Security Assistant Help:**

**What I can help with:**
• Website security analysis
• Attack configuration and execution
• System troubleshooting
• Code debugging
• Performance optimization
• Security testing guidance

**Available Commands:**
• "Analyze this website: https://example.com"
• "How to configure HTTP flood attack?"
• "What attacks should I use for this target?"
• "Memory usage is high, what to do?"
• "Attack is not working, help!"

**Quick Tips:**
• Start with website analysis
• Choose appropriate attack types
• Monitor system resources
• Check logs for errors
• Verify target connectivity

**Need more help?** Just ask me anything!
    """
}

def analyze_user_intent(user_input: str) -> str:
    """Simple intent analysis without ML"""
    user_lower = user_input.lower()
    
    # Website analysis patterns
    if any(word in user_lower for word in ['analyze', 'analysis', 'website', 'site', 'url', 'scan', 'vulnerability', 'test']):
        return 'website_analysis'
    
    # Attack help patterns
    if any(word in user_lower for word in ['attack', 'flood', 'dos', 'ddos', 'http', 'tcp', 'udp', 'syn', 'xss', 'sql', 'injection']):
        return 'attack_help'
    
    # Tool guidance patterns
    if any(word in user_lower for word in ['tool', 'platform', 'security', 'testing', 'penetration', 'pentest']):
        return 'tool_guidance'
    
    # Troubleshooting patterns
    if any(word in user_lower for word in ['memory', 'ram', 'usage', 'high']):
        return 'memory_issue'
    if any(word in user_lower for word in ['network', 'connection', 'port', 'firewall']):
        return 'network_issue'
    if any(word in user_lower for word in ['not working', 'failed', 'error', 'problem']):
        return 'attack_not_working'
    
    # General help
    if any(word in user_lower for word in ['help', 'how', 'what', 'why', 'troubleshoot']):
        return 'general_help'
    
    return 'general_help'

def generate_response(user_input: str, context: str = "general") -> str:
    """Generate response using simple pattern matching"""
    try:
        intent = analyze_user_intent(user_input)
        
        if intent == 'website_analysis':
            return SIMPLE_RESPONSES['troubleshooting']['website_analysis']
        
        elif intent == 'tool_guidance':
            return SIMPLE_RESPONSES['troubleshooting']['tool_guidance']
        
        elif intent == 'attack_help':
            # Check for specific attack type
            user_lower = user_input.lower()
            if 'http' in user_lower:
                return SIMPLE_RESPONSES['attack_help']['http_flood']
            elif 'tcp' in user_lower or 'syn' in user_lower:
                return SIMPLE_RESPONSES['attack_help']['tcp_syn_flood']
            elif 'udp' in user_lower:
                return SIMPLE_RESPONSES['attack_help']['udp_flood']
            elif 'xss' in user_lower:
                return """
🔴 **XSS Attack Configuration:**

**Target Settings:**
• URL: Target webpage with input fields
• Method: GET or POST parameters
• Payload: JavaScript injection code

**Example Payloads:**
• `<script>alert('XSS')</script>`
• `javascript:alert('XSS')`
• `<img src=x onerror=alert('XSS')>`

**How to Execute:**
1. Go to Attack Panel
2. Select "XSS Attack"
3. Enter target URL
4. Configure payload parameters
5. Click "Launch Security Test"

**Tips:**
• Test on input fields and URL parameters
• Try different payload variations
• Check for output encoding
• Look for reflected XSS
                """
            elif 'sql' in user_lower or 'injection' in user_lower:
                return """
🔴 **SQL Injection Attack Configuration:**

**Target Settings:**
• URL: Target with database queries
• Parameters: Input fields or URL params
• Database: MySQL, PostgreSQL, etc.

**Example Payloads:**
• `' OR '1'='1`
• `'; DROP TABLE users; --`
• `' UNION SELECT * FROM users --`

**How to Execute:**
1. Go to Attack Panel
2. Select "SQL Injection Attack"
3. Enter target URL
4. Configure injection parameters
5. Click "Launch Security Test"

**Tips:**
• Test on login forms and search fields
• Try different SQL injection techniques
• Check for error messages
• Look for time-based blind SQLi
                """
            else:
                return """
🔴 **Attack Configuration Help:**

**Available Attack Types:**
• HTTP Flood - Web server testing
• TCP SYN Flood - Network testing
• UDP Flood - UDP service testing
• XSS Attack - Cross-site scripting
• SQL Injection - Database security

**General Configuration:**
• Set target host and port
• Configure intensity parameters
• Monitor system resources
• Check target connectivity

**Ask me about specific attacks:**
• "How to configure HTTP flood?"
• "XSS attack setup"
• "SQL injection parameters"
                """
        
        elif intent in ['memory_issue', 'network_issue', 'attack_not_working']:
            return SIMPLE_RESPONSES['troubleshooting'][intent]
        
        else:
            return SIMPLE_RESPONSES['general_help']
            
    except Exception as e:
        logger.error(f"Error generating response: {e}")
        return "I apologize, but I encountered an error. Please try again."

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ai_type': 'Simple AI Learning System',
        'timestamp': datetime.now().isoformat(),
        'features': [
            'Pattern Recognition',
            'Attack Guidance',
            'Troubleshooting Support',
            'Simple Responses',
            'No ML Dependencies'
        ]
    })

@app.route('/api/ai/chat', methods=['POST'])
def chat_with_ai():
    """Chat with AI assistant"""
    try:
        data = request.get_json()
        user_input = data.get('message', '')
        context = data.get('context', 'general')
        
        if not user_input:
            return jsonify({'error': 'Message is required'}), 400
        
        # Generate response
        response = generate_response(user_input, context)
        
        return jsonify({
            'response': response,
            'status': 'success',
            'timestamp': datetime.now().isoformat(),
            'ai_type': 'Simple AI'
        })
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        return jsonify({
            'error': f'Chat error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/learn-attack', methods=['POST'])
def learn_attack():
    """Learn from attack execution"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type', '')
        success = data.get('success', False)
        details = data.get('details', {})
        
        # Simple learning - just log the information
        logger.info(f"Learned from {attack_type} attack: success={success}")
        
        return jsonify({
            'message': f'Learned from {attack_type} attack execution',
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in learn-attack endpoint: {e}")
        return jsonify({
            'error': f'Learning error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/stats', methods=['GET'])
def get_stats():
    """Get AI statistics"""
    return jsonify({
        'ai_type': 'Simple AI Learning System',
        'status': 'running',
        'features_available': [
            'Attack Guidance',
            'Troubleshooting',
            'Pattern Recognition',
            'Simple Learning'
        ],
        'timestamp': datetime.now().isoformat()
    })

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'error': 'Endpoint not found',
        'status': 'error'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({
        'error': 'Internal server error',
        'status': 'error'
    }), 500

def main():
    """Main function to run the Simple AI API"""
    print("🚀 Starting Simple AI Learning System...")
    print("✅ No ML dependencies required")
    print("🤖 AI Features:")
    print("   • Attack Configuration Help")
    print("   • Troubleshooting Support")
    print("   • Pattern Recognition")
    print("   • Simple Learning")
    print()
    print("🌐 Server starting on http://localhost:5001")
    print("📚 API Endpoints:")
    print("   • GET /api/ai/health - Health check")
    print("   • POST /api/ai/chat - Chat with AI")
    print("   • POST /api/ai/learn-attack - Learn from attacks")
    print("   • GET /api/ai/stats - Get statistics")
    print()
    print("Press Ctrl+C to stop the server")
    
    # Run the Flask app
    app.run(
        host='0.0.0.0',
        port=5001,
        debug=True,
        threaded=True
    )

if __name__ == '__main__':
    main()
