#!/usr/bin/env python3
"""
DoS/DDoS Testing Application - Main Flask Server
Author: DevSecOps Engineer
Purpose: Security Testing and Penetration Testing
"""

import os
import json
import logging
import threading
import time
from datetime import datetime
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import psutil
import netifaces

# Import attack modules
from attacks.http_flood import HTTPFloodAttack
from attacks.tcp_syn_flood import TCPSynFloodAttack
from attacks.udp_flood import UDPFloodAttack
from attacks.icmp_flood import ICMPFloodAttack
from attacks.slowloris import SlowlorisAttack
from attacks.dns_amplification import DNSAmplificationAttack

# Import password attack modules
try:
    from attacks.brute_force import BruteForceAttack
    from attacks.auth_protection_test import AuthProtectionTest
    from attacks.credential_stuffing import CredentialStuffingAttack
    PASSWORD_ATTACKS_AVAILABLE = True
except ImportError as e:
    logger.warning(f"Password attack modules not available: {e}")
    PASSWORD_ATTACKS_AVAILABLE = False

from monitoring.attack_monitor import AttackMonitor
from utils.config import Config
from utils.logger import setup_logger

# Setup logging
logger = setup_logger()

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'devsecops-secret-key-2024')
app.config['DEBUG'] = os.environ.get('DEBUG', 'True').lower() == 'true'

# Enable CORS
CORS(app, resources={r"/*": {"origins": "*"}})

# Initialize SocketIO for real-time updates
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# Initialize rate limiter (temporarily disabled for development)
limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["10000 per day", "1000 per hour"]
)

# Global variables
active_attacks = {}
attack_monitor = AttackMonitor()
config = Config()

class AttackController:
    """Central controller for managing all attack operations"""
    
    def __init__(self):
        self.attack_modules = {
            'http_flood': HTTPFloodAttack(),
            'tcp_syn_flood': TCPSynFloodAttack(),
            'udp_flood': UDPFloodAttack(),
            'icmp_flood': ICMPFloodAttack(),
            'slowloris': SlowlorisAttack(),
            'dns_amplification': DNSAmplificationAttack()
        }
        
        # Add password attacks if available
        if PASSWORD_ATTACKS_AVAILABLE:
            self.attack_modules.update({
                'brute_force': BruteForceAttack(),
                'auth_protection_test': AuthProtectionTest(),
                'credential_stuffing': CredentialStuffingAttack()
            })
        
        self.attack_threads = {}
    
    def start_attack(self, attack_type, target, params):
        """Start a new attack"""
        try:
            if attack_type not in self.attack_modules:
                raise ValueError(f"Unknown attack type: {attack_type}")
            
            # Validate target
            if not self._validate_target(target):
                raise ValueError("Invalid target configuration")
            
            # Create attack ID
            attack_id = f"{attack_type}_{int(time.time())}"
            
            # Start attack in separate thread
            attack_thread = threading.Thread(
                target=self._run_attack,
                args=(attack_id, attack_type, target, params),
                daemon=True
            )
            
            self.attack_threads[attack_id] = attack_thread
            active_attacks[attack_id] = {
                'type': attack_type,
                'target': target,
                'params': params,
                'start_time': datetime.now().isoformat(),
                'status': 'running',
                'stats': {}
            }
            
            attack_thread.start()
            
            # Start monitoring
            attack_monitor.start_monitoring(attack_id)
            
            logger.info(f"Started {attack_type} attack against {target['host']}:{target['port']}")
            return {'success': True, 'attack_id': attack_id}
            
        except Exception as e:
            logger.error(f"Failed to start attack: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    def stop_attack(self, attack_id):
        """Stop a running attack"""
        try:
            if attack_id in active_attacks:
                active_attacks[attack_id]['status'] = 'stopping'
                
                # Stop monitoring
                attack_monitor.stop_monitoring(attack_id)
                
                # Clean up thread
                if attack_id in self.attack_threads:
                    del self.attack_threads[attack_id]
                
                # Update status
                active_attacks[attack_id]['status'] = 'stopped'
                active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
                
                logger.info(f"Stopped attack: {attack_id}")
                return {'success': True, 'message': 'Attack stopped successfully'}
            else:
                return {'success': False, 'error': 'Attack not found'}
                
        except Exception as e:
            logger.error(f"Failed to stop attack: {str(e)}")
            return {'success': False, 'error': str(e)}
    
    def get_attack_status(self, attack_id=None):
        """Get status of attacks"""
        if attack_id:
            return active_attacks.get(attack_id, {})
        return active_attacks
    
    def _run_attack(self, attack_id, attack_type, target, params):
        """Run the actual attack"""
        try:
            attack_module = self.attack_modules[attack_type]
            
            # Start the attack
            attack_module.start(target, params, attack_id)
            
            # Update status
            active_attacks[attack_id]['status'] = 'completed'
            active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
            
        except Exception as e:
            logger.error(f"Attack {attack_id} failed: {str(e)}")
            active_attacks[attack_id]['status'] = 'failed'
            active_attacks[attack_id]['error'] = str(e)
            active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
    
    def _validate_target(self, target):
        """Validate target configuration"""
        required_fields = ['host', 'port']
        return all(field in target for field in required_fields)

# Initialize attack controller
attack_controller = AttackController()

# Routes
@app.route('/')
def index():
    """Main application page"""
    return jsonify({
        'message': 'DoS/DDoS Testing API Server',
        'status': 'running',
        'endpoints': [
            '/health',
            '/system',
            '/attacks',
            '/attack-types',
            '/monitoring/stats'
        ]
    })

@app.route('/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.route('/system/info')
def system_info():
    """Get system information"""
    try:
        # CPU and memory info
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        
        # Network interfaces
        network_info = {}
        for interface in netifaces.interfaces():
            try:
                addrs = netifaces.ifaddresses(interface)
                if netifaces.AF_INET in addrs:
                    network_info[interface] = addrs[netifaces.AF_INET][0]['addr']
            except:
                continue
        
        return jsonify({
            'cpu_percent': cpu_percent,
            'memory_percent': memory.percent,
            'memory_available': memory.available,
            'network_interfaces': network_info,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/attacks/start', methods=['POST'])
@limiter.limit("10 per minute")
def start_attack():
    """Start a new attack with immediate monitoring"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        required_fields = ['attack_type', 'target', 'params']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        result = attack_controller.start_attack(
            data['attack_type'],
            data['target'],
            data['params']
        )
        
        if result['success']:
            attack_id = result['attack_id']
            
            # Get immediate attack stats
            attack_stats = attack_monitor.get_attack_stats(attack_id)
            system_info = {
                'cpu_percent': psutil.cpu_percent(),
                'memory_percent': psutil.virtual_memory().percent,
                'timestamp': datetime.now().isoformat()
            }
            
            # Return comprehensive attack info
            return jsonify({
                'success': True,
                'attack_id': attack_id,
                'attack_stats': attack_stats,
                'system_info': system_info,
                'message': f"Attack {data['attack_type']} started successfully"
            }), 200
        else:
            return jsonify(result), 400
            
    except Exception as e:
        logger.error(f"Error starting attack: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/attacks/stop/<attack_id>', methods=['POST'])
@limiter.limit("20 per minute")
def stop_attack(attack_id):
    """Stop a running attack"""
    try:
        result = attack_controller.stop_attack(attack_id)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 400
            
    except Exception as e:
        logger.error(f"Error stopping attack: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/attacks/status')
def get_attack_status():
    """Get status of all attacks"""
    try:
        attack_id = request.args.get('attack_id')
        status = attack_controller.get_attack_status(attack_id)
        return jsonify(status), 200
    except Exception as e:
        logger.error(f"Error getting attack status: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/attack-types')
def get_attack_types():
    """Get available attack types"""
    try:
        attack_types = []
        for attack_type, module in attack_controller.attack_modules.items():
            # Get parameters from module
            raw_params = module.get_parameters()
            parameters = []
            
            # Handle both dict and list formats
            if isinstance(raw_params, dict):
                # Dictionary format (old attacks)
                for param_name, param_data in raw_params.items():
                    parameters.append({
                        'name': param_name,
                        'type': param_data['type'],
                        'default': param_data['default'],
                        'min': param_data.get('min'),
                        'max': param_data.get('max'),
                        'options': param_data.get('options'),
                        'description': param_data['description']
                    })
            elif isinstance(raw_params, list):
                # List format (password attacks)
                parameters = raw_params
            else:
                # Fallback for unexpected format
                logger.warning(f"Unexpected parameter format for {attack_type}: {type(raw_params)}")
                parameters = []
            
            attack_types.append({
                'id': attack_type,
                'name': module.get_name(),
                'description': module.get_description(),
                'parameters': parameters
            })
        return jsonify(attack_types), 200
    except Exception as e:
        logger.error(f"Error getting attack types: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/monitoring')
def monitoring_page():
    """Monitoring page endpoint"""
    try:
        # Get comprehensive monitoring data
        monitoring_data = {
            'system_info': {
                'cpu_percent': psutil.cpu_percent(),
                'memory_percent': psutil.virtual_memory().percent,
                'memory_available': psutil.virtual_memory().available,
                'network_interfaces': len(netifaces.interfaces()),
                'timestamp': datetime.now().isoformat()
            },
            'active_attacks': active_attacks,
            'attack_statistics': attack_monitor.get_statistics(),
            'network_traffic': attack_monitor.get_network_traffic(),
            'performance_metrics': attack_monitor.get_performance_metrics()
        }
        return jsonify(monitoring_data), 200
    except Exception as e:
        logger.error(f"Error getting monitoring data: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/monitoring/stats')
def get_monitoring_stats():
    """Get monitoring statistics"""
    try:
        stats = attack_monitor.get_statistics()
        return jsonify(stats), 200
    except Exception as e:
        logger.error(f"Error getting monitoring stats: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/monitoring/network-traffic')
def get_network_traffic():
    """Get network traffic statistics"""
    try:
        traffic = attack_monitor.get_network_traffic()
        return jsonify(traffic), 200
    except Exception as e:
        logger.error(f"Error getting network traffic: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/monitoring/performance')
def get_performance_metrics():
    """Get performance metrics"""
    try:
        metrics = attack_monitor.get_performance_metrics()
        return jsonify(metrics), 200
    except Exception as e:
        logger.error(f"Error getting performance metrics: {str(e)}")
        return jsonify({'error': str(e)}), 500

# WebSocket events
@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    logger.info(f"Client connected: {request.sid}")
    emit('connected', {'data': 'Connected to DoS/DDoS Testing Server'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    logger.info(f"Client disconnected: {request.sid}")

@socketio.on('subscribe_to_attack')
def handle_subscribe_to_attack(data):
    """Subscribe to attack updates"""
    attack_id = data.get('attack_id')
    if attack_id:
        logger.info(f"Client {request.sid} subscribed to attack {attack_id}")
        # Join room for specific attack
        socketio.join_room(attack_id, sid=request.sid)

# Background task for sending updates
def send_updates():
    """Send periodic updates to connected clients"""
    while True:
        try:
            # Send attack status updates every 1 second
            for attack_id, attack_data in active_attacks.items():
                if attack_data['status'] == 'running':
                    # Get real-time attack stats
                    attack_stats = attack_monitor.get_attack_stats(attack_id)
                    system_impact = {
                        'cpu_percent': psutil.cpu_percent(),
                        'memory_percent': psutil.virtual_memory().percent,
                        'network_traffic': attack_monitor.get_network_traffic()
                    }
                    
                    socketio.emit('attack_update', {
                        'attack_id': attack_id,
                        'attack_data': attack_data,
                        'attack_stats': attack_stats,
                        'system_impact': system_impact,
                        'timestamp': datetime.now().isoformat()
                    }, room=attack_id)
            
            # Send system info updates
            system_info = {
                'cpu_percent': psutil.cpu_percent(),
                'memory_percent': psutil.virtual_memory().percent,
                'active_attacks_count': len([a for a in active_attacks.values() if a['status'] == 'running']),
                'timestamp': datetime.now().isoformat()
            }
            socketio.emit('system_update', system_info)
            
            time.sleep(1)  # Update every 1 second for real-time feel
            
        except Exception as e:
            logger.error(f"Error in update loop: {str(e)}")
            time.sleep(5)

if __name__ == '__main__':
    # Start background update thread
    update_thread = threading.Thread(target=send_updates, daemon=True)
    update_thread.start()
    
    # Start the server
    logger.info("Starting DoS/DDoS Testing Server...")
    logger.info("Server will be available at http://localhost:5000")
    logger.info("⚠️  WARNING: This tool is for AUTHORIZED testing only!")
    
    socketio.run(
        app,
        host='0.0.0.0',
        port=5000,
        debug=app.config['DEBUG'],
        use_reloader=False
    )
