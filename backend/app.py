#!/usr/bin/env python3
"""
Security Testing Application - Main Flask Server
Author: DevSecOps Engineer  
Purpose: Comprehensive Security Testing and Penetration Testing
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

# Import DoS/DDoS attack modules
from attacks.http_flood import HTTPFloodAttack
from attacks.tcp_syn_flood import TCPSynFloodAttack
from attacks.udp_flood import UDPFloodAttack
from attacks.icmp_flood import ICMPFloodAttack
from attacks.slowloris import SlowlorisAttack
from attacks.dns_amplification import DNSAmplificationAttack

# Import authentication attack modules
try:
    from attacks.brute_force import BruteForceAttack
    from attacks.auth_protection_test import AuthProtectionTest
    from attacks.credential_stuffing import CredentialStuffingAttack
    PASSWORD_ATTACKS_AVAILABLE = True
except ImportError as e:
    print(f"Password attack modules not available: {e}")
    PASSWORD_ATTACKS_AVAILABLE = False

# Import web application attack modules
try:
    from attacks.xss_attack import XSSAttack
    from attacks.sqli_attack import SQLInjectionAttack
    WEB_ATTACKS_AVAILABLE = True
except ImportError as e:
    print(f"Web application attack modules not available: {e}")
    WEB_ATTACKS_AVAILABLE = False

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
            # DoS/DDoS attacks
            'http_flood': HTTPFloodAttack(),
            'tcp_syn_flood': TCPSynFloodAttack(),
            'udp_flood': UDPFloodAttack(),
            'icmp_flood': ICMPFloodAttack(),
            'slowloris': SlowlorisAttack(),
            'dns_amplification': DNSAmplificationAttack()
        }
        
        # Add authentication attacks if available
        if PASSWORD_ATTACKS_AVAILABLE:
            self.attack_modules.update({
                'brute_force': BruteForceAttack(),
                'auth_protection_test': AuthProtectionTest(),
                'credential_stuffing': CredentialStuffingAttack()
            })
        
        # Add web application attacks if available
        if WEB_ATTACKS_AVAILABLE:
            self.attack_modules.update({
                'xss_attack': XSSAttack(),
                'sqli_attack': SQLInjectionAttack()
            })
        
        self.attack_threads = {}
    
    def get_attack_types(self):
        """Get all available attack types with their parameters"""
        attack_types = []
        
        for attack_id, attack_module in self.attack_modules.items():
            try:
                attack_type = {
                    'id': attack_id,
                    'name': attack_module.get_name(),
                    'description': attack_module.get_description(),
                    'parameters': attack_module.get_parameters(),
                    'category': getattr(attack_module, 'category', 'DoS/DDoS')
                }
                attack_types.append(attack_type)
            except Exception as e:
                logger.error(f"Error getting attack type {attack_id}: {e}")
        
        return attack_types
    
    def start_attack(self, attack_type, target, params):
        """Start a new attack"""
        try:
            if attack_type not in self.attack_modules:
                raise ValueError(f"Unknown attack type: {attack_type}")
            
            # Validate target
            if not target.get('host'):
                raise ValueError("Target host is required")
            
            # Generate unique attack ID
            attack_id = f"{attack_type}_{int(time.time())}"
            
            # Create attack instance
            attack_instance = self.attack_modules[attack_type].__class__()
            
            # Start attack in separate thread
            attack_thread = threading.Thread(
                target=self._run_attack,
                args=(attack_id, attack_instance, target, params),
                daemon=True
            )
            
            # Store attack info
            active_attacks[attack_id] = {
                'id': attack_id,
                'type': attack_type,
                'target': target,
                'params': params,
                'start_time': datetime.now().isoformat(),
                'status': 'starting',
                'stats': attack_instance.get_stats(),
                'instance': attack_instance
            }
            
            self.attack_threads[attack_id] = attack_thread
            attack_thread.start()
            
            logger.info(f"Started attack {attack_id} of type {attack_type}")
            return attack_id
            
        except Exception as e:
            logger.error(f"Failed to start attack: {e}")
            raise
    
    def _run_attack(self, attack_id, attack_instance, target, params):
        """Run attack in background thread"""
        try:
            # Update status
            active_attacks[attack_id]['status'] = 'running'
            # Create serializable data for socket emission
            if attack_id in active_attacks:
                attack_data = {
                    'id': attack_id,
                    'type': active_attacks[attack_id]['type'],
                    'status': active_attacks[attack_id]['status'],
                    'target': active_attacks[attack_id]['target'],
                    'params': active_attacks[attack_id]['params'],
                    'start_time': active_attacks[attack_id]['start_time'],
                    'stats': active_attacks[attack_id].get('stats', {})
                }
                socketio.emit('attack_update', attack_data)
            
            # Start the attack
            attack_instance.start(target, params, attack_id)
            
            # Monitor attack progress
            while attack_instance.is_attack_running():
                time.sleep(1)
                
                # Update stats
                stats = attack_instance.get_stats()
                active_attacks[attack_id]['stats'] = stats
                
                # Get results if available (for web application attacks)
                if hasattr(attack_instance, 'get_results'):
                    try:
                        results = attack_instance.get_results()
                        active_attacks[attack_id]['results'] = results
                    except:
                        pass
                
                # Create serializable data for socket emission
                if attack_id in active_attacks:
                    attack_data = {
                        'id': attack_id,
                        'type': active_attacks[attack_id]['type'],
                        'status': active_attacks[attack_id]['status'],
                        'target': active_attacks[attack_id]['target'],
                        'params': active_attacks[attack_id]['params'],
                        'start_time': active_attacks[attack_id]['start_time'],
                        'stats': active_attacks[attack_id].get('stats', {}),
                        'results': active_attacks[attack_id].get('results', [])
                    }
                    socketio.emit('attack_update', attack_data)
            
            # Attack completed
            active_attacks[attack_id]['status'] = 'completed'
            active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
            
            # Get final results
            if hasattr(attack_instance, 'get_results'):
                try:
                    results = attack_instance.get_results()
                    active_attacks[attack_id]['results'] = results
                except Exception as e:
                    logger.error(f"Error getting results for {attack_id}: {e}")
            
            # Final update with completion status
            if attack_id in active_attacks:
                final_attack_data = {
                    'id': attack_id,
                    'type': active_attacks[attack_id]['type'],
                    'status': active_attacks[attack_id]['status'],
                    'target': active_attacks[attack_id]['target'],
                    'params': active_attacks[attack_id]['params'],
                    'start_time': active_attacks[attack_id]['start_time'],
                    'end_time': active_attacks[attack_id].get('end_time'),
                    'stats': active_attacks[attack_id].get('stats', {}),
                    'results': active_attacks[attack_id].get('results', [])
                }
                socketio.emit('attack_update', final_attack_data)
            logger.info(f"Attack {attack_id} completed")
            
        except Exception as e:
            logger.error(f"Attack {attack_id} failed: {e}")
            active_attacks[attack_id]['status'] = 'failed'
            active_attacks[attack_id]['error'] = str(e)
            active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
            # Error update with serializable data
            if attack_id in active_attacks:
                error_attack_data = {
                    'id': attack_id,
                    'type': active_attacks[attack_id]['type'],
                    'status': active_attacks[attack_id]['status'],
                    'target': active_attacks[attack_id]['target'],
                    'params': active_attacks[attack_id]['params'],
                    'start_time': active_attacks[attack_id]['start_time'],
                    'end_time': active_attacks[attack_id].get('end_time'),
                    'error': active_attacks[attack_id].get('error', ''),
                    'stats': active_attacks[attack_id].get('stats', {})
                }
                socketio.emit('attack_update', error_attack_data)
    
    def stop_attack(self, attack_id):
        """Stop a running attack"""
        try:
            if attack_id not in active_attacks:
                raise ValueError(f"Attack {attack_id} not found")
            
            attack_info = active_attacks[attack_id]
            if attack_info['status'] == 'running':
                attack_info['status'] = 'stopping'
                attack_info['instance'].stop()
                
                # Wait for thread to finish
                if attack_id in self.attack_threads:
                    self.attack_threads[attack_id].join(timeout=10)
                
                attack_info['status'] = 'stopped'
                attack_info['end_time'] = datetime.now().isoformat()
                
                # Create serializable data for socket emission (exclude 'instance')
                serializable_data = {
                    'id': attack_info['id'],
                    'type': attack_info['type'],
                    'status': attack_info['status'],
                    'target': attack_info['target'],
                    'params': attack_info['params'],
                    'start_time': attack_info['start_time'],
                    'end_time': attack_info.get('end_time'),
                    'stats': attack_info.get('stats', {}),
                    'results': attack_info.get('results', [])
                }
                
                socketio.emit('attack_update', serializable_data)
                logger.info(f"Stopped attack {attack_id}")
            
            return True
            
        except Exception as e:
            logger.error(f"Failed to stop attack {attack_id}: {e}")
            raise
    
    def get_attack_status(self, attack_id):
        """Get status of a specific attack"""
        if attack_id not in active_attacks:
            raise ValueError(f"Attack {attack_id} not found")
        
        return active_attacks[attack_id]
    
    def list_attacks(self):
        """List all attacks"""
        return list(active_attacks.values())

# Initialize attack controller
attack_controller = AttackController()

# API Routes
@app.route('/')
def index():
    """Main page"""
    return jsonify({
        'message': 'Security Testing Application API',
        'version': '2.0.0',
        'available_attacks': len(attack_controller.attack_modules),
        'documentation': '/docs',
        'status': 'operational'
    })

@app.route('/api/attack-types', methods=['GET'])
def get_attack_types():
    """Get available attack types"""
    try:
        attack_types = attack_controller.get_attack_types()
        return jsonify({
            'success': True,
            'data': attack_types
        })
    except Exception as e:
        logger.error(f"Error getting attack types: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attacks', methods=['POST'])
def start_attack():
    """Start a new attack"""
    try:
        data = request.get_json()
        
        # Validate request
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        attack_type = data.get('attack_type')
        target = data.get('target', {})
        params = data.get('params', {})
        
        if not attack_type:
            return jsonify({
                'success': False,
                'error': 'Attack type is required'
            }), 400
        
        # Start attack
        attack_id = attack_controller.start_attack(attack_type, target, params)
        
        return jsonify({
            'success': True,
            'attack_id': attack_id,
            'message': f'Attack {attack_id} started successfully'
        })
        
    except Exception as e:
        logger.error(f"Error starting attack: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attacks/<attack_id>', methods=['DELETE'])
def stop_attack(attack_id):
    """Stop an attack"""
    try:
        attack_controller.stop_attack(attack_id)
        return jsonify({
            'success': True,
            'message': f'Attack {attack_id} stopped successfully'
        })
    except Exception as e:
        logger.error(f"Error stopping attack: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attacks/<attack_id>', methods=['GET'])
def get_attack_status(attack_id):
    """Get attack status"""
    try:
        status = attack_controller.get_attack_status(attack_id)
        return jsonify({
            'success': True,
            'data': status
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 404

@app.route('/api/attacks', methods=['GET'])
def list_attacks():
    """List all attacks"""
    try:
        attacks = attack_controller.list_attacks()
        return jsonify({
            'success': True,
            'data': attacks
        })
    except Exception as e:
        logger.error(f"Error listing attacks: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/system/info', methods=['GET'])
def get_system_info():
    """Get system information"""
    try:
        # Get CPU and memory info
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        
        # Get network interfaces
        interfaces = {}
        for interface in netifaces.interfaces():
            addrs = netifaces.ifaddresses(interface)
            if netifaces.AF_INET in addrs:
                interfaces[interface] = addrs[netifaces.AF_INET][0]['addr']
        
        system_info = {
            'cpu_percent': cpu_percent,
            'memory_percent': memory.percent,
            'memory_available': memory.available,
            'network_interfaces': interfaces,
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify({
            'success': True,
            'data': system_info
        })
        
    except Exception as e:
        logger.error(f"Error getting system info: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/monitoring/stats', methods=['GET'])
def get_monitoring_stats():
    """Get monitoring statistics"""
    try:
        stats = attack_monitor.get_stats()
        return jsonify({
            'success': True,
            'data': stats
        })
    except Exception as e:
        logger.error(f"Error getting monitoring stats: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# SocketIO Events
@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    logger.info(f"Client connected: {request.sid}")
    emit('connected', {'data': 'Connected successfully'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    logger.info(f"Client disconnected: {request.sid}")

@socketio.on('subscribe_attacks')
def handle_subscribe_attacks():
    """Subscribe to attack updates"""
    logger.info(f"Client {request.sid} subscribed to attack updates")
    # Send current attacks
    emit('attack_list', list(active_attacks.values()))

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

# Development routes
@app.route('/docs')
def api_docs():
    """API documentation"""
    docs = {
        'title': 'Security Testing Application API',
        'version': '2.0.0',
        'description': 'Comprehensive security testing suite for DoS/DDoS, Web Application, and Authentication testing',
        'endpoints': {
            'GET /': 'API information',
            'GET /api/attack-types': 'Get available attack types',
            'POST /api/attacks': 'Start a new attack',
            'GET /api/attacks': 'List all attacks',
            'GET /api/attacks/<id>': 'Get attack status',
            'DELETE /api/attacks/<id>': 'Stop an attack',
            'GET /api/system/info': 'Get system information',
            'GET /api/monitoring/stats': 'Get monitoring statistics'
        },
        'attack_categories': {
            'DoS/DDoS': ['http_flood', 'tcp_syn_flood', 'udp_flood', 'icmp_flood', 'slowloris', 'dns_amplification'],
            'Authentication': ['brute_force', 'credential_stuffing', 'auth_protection_test'],
            'Web Application': ['xss_attack', 'sqli_attack']
        },
        'websocket_events': {
            'connect': 'Client connection',
            'disconnect': 'Client disconnection',
            'subscribe_attacks': 'Subscribe to attack updates',
            'attack_update': 'Real-time attack updates'
        }
    }
    
    return jsonify(docs)

if __name__ == '__main__':
    # Ensure proper port binding
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')
    
    logger.info(f"Starting Security Testing Application on {host}:{port}")
    logger.info(f"Available attack modules: {len(attack_controller.attack_modules)}")
    logger.info(f"Password attacks available: {PASSWORD_ATTACKS_AVAILABLE}")
    logger.info(f"Web application attacks available: {WEB_ATTACKS_AVAILABLE}")
    
    # Start the application
    socketio.run(
        app,
        host=host,
        port=port,
        debug=app.config['DEBUG'],
        allow_unsafe_werkzeug=True  # For development only
    )
