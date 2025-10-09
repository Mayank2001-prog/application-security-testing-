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
from flask import Flask, request, jsonify, render_template, make_response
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
    from attacks.ajax_spider import ajax_spider_attack
    WEB_ATTACKS_AVAILABLE = True
except ImportError as e:
    print(f"Web application attack modules not available: {e}")
    WEB_ATTACKS_AVAILABLE = False

# Import advanced security testing modules
try:
    from attacks.mobile_security import MobileSecurityTest
    from attacks.api_security_advanced import APISecurityAdvanced
    from attacks.password_analyzer import PasswordAnalyzer
    from attacks.waf_bypass import WAFBypassTest
    from attacks.vulnerability_scanner import VulnerabilityScanner
    from attacks.enhanced_web_crawler import EnhancedWebCrawler
    from attacks.enhanced_sql_injection import EnhancedSQLInjection
    from attacks.enhanced_full_analysis import EnhancedFullAnalysis
    from ai.ai_api import ai_bp
    from ai.ai_chat_api import ai_chat_bp
    from ai.enhanced_ai_api import ai_bp as enhanced_ai_bp
    from ai.enhanced_attack_api import enhanced_attack_bp
    ADVANCED_ATTACKS_AVAILABLE = True
except ImportError as e:
    print(f"Advanced attack modules not available: {e}")
    ADVANCED_ATTACKS_AVAILABLE = False

# Import AI Learning System
try:
    from ai_learning_system.ai_integration import get_ai_integration, ai_learn_from_attack
    AI_LEARNING_AVAILABLE = True
    print("AI Learning System loaded successfully")
except ImportError as e:
    print(f"AI Learning System not available: {e}")
    AI_LEARNING_AVAILABLE = False

# Re-import advanced attacks if needed
try:
    from attacks.mobile_security import MobileSecurityTest
    from attacks.api_security_advanced import APISecurityAdvanced
    from attacks.password_analyzer import PasswordAnalyzer
    from attacks.waf_bypass import WAFBypassTest
    from attacks.vulnerability_scanner import VulnerabilityScanner
    ADVANCED_ATTACKS_AVAILABLE = True
except ImportError as e:
    print(f"Advanced attack modules not available: {e}")
    ADVANCED_ATTACKS_AVAILABLE = False

from monitoring.attack_monitor import AttackMonitor
from utils.config import Config
from utils.logger import setup_logger
from database.models import DatabaseManager
from auth.jwt_auth import JWTAuth
from utils.attack_logger import attack_logger

# Setup logging
logger = setup_logger()

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'devsecops-secret-key-2024')
app.config['DEBUG'] = os.environ.get('DEBUG', 'True').lower() == 'true'

# Enable CORS
CORS(app, resources={r"/*": {"origins": "*"}})

# Initialize SocketIO for real-time updates
socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode='threading',
    ping_timeout=30,
    ping_interval=10,
    transports=['polling'],
    logger=False,
    engineio_logger=False,
    always_connect=True,
    allow_upgrades=False
)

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

# Auto-cleanup function
def auto_cleanup_attacks():
    """Automatically clean up stale attacks"""
    current_time = time.time()
    stale_attacks = []
    
    for attack_id, attack_data in list(active_attacks.items()):
        if attack_data.get('status') == 'running':
            start_time = attack_data.get('start_time', 0)
            if isinstance(start_time, str):
                try:
                    start_time = datetime.fromisoformat(start_time.replace('Z', '+00:00')).timestamp()
                except:
                    start_time = 0
            
            # Auto-cleanup after 5 minutes
            if current_time - start_time > 300:
                print(f"🧹 Auto-cleaning stale attack: {attack_id}")
                attack_data['status'] = 'timeout'
                attack_data['end_time'] = datetime.now().isoformat()
                stale_attacks.append(attack_id)
    
    # Remove stale attacks
    for attack_id in stale_attacks:
        if attack_id in active_attacks:
            del active_attacks[attack_id]
        if attack_id in attack_controller.attack_threads:
            del attack_controller.attack_threads[attack_id]
    
    return len(stale_attacks)
db_manager = DatabaseManager()
jwt_auth = JWTAuth()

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
        
        # Add advanced security testing modules if available
        if ADVANCED_ATTACKS_AVAILABLE:
            self.attack_modules.update({
                'mobile_security': MobileSecurityTest(),
                'api_security_advanced': APISecurityAdvanced(),
                'password_analyzer': PasswordAnalyzer(),
                'waf_bypass': WAFBypassTest(),
                'vulnerability_scanner': VulnerabilityScanner(),
                'enhanced_web_crawler': EnhancedWebCrawler(),
                'enhanced_sql_injection': EnhancedSQLInjection(),
                'enhanced_full_analysis': EnhancedFullAnalysis()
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
            
            # Normalize target
            normalized_target = self._normalize_target(target)
            
            # Generate unique attack ID
            attack_id = f"{attack_type}_{int(time.time())}"
            
            # Create attack instance
            attack_instance = self.attack_modules[attack_type].__class__()
            
            # Start attack in separate thread
            attack_thread = threading.Thread(
                target=self._run_attack,
                args=(attack_id, attack_instance, normalized_target, params),
                daemon=True
            )
            
            # Store attack info with normalized target
            active_attacks[attack_id] = {
                'id': attack_id,
                'attack_id': attack_id,  # Include both for compatibility
                'type': attack_type,
                'target': normalized_target,
                'params': params,
                'start_time': datetime.now().isoformat(),
                'end_time': None,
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
    
    def _normalize_target(self, target):
        """Normalize target to ensure consistent format"""
        normalized = target.copy()
        
        # Extract clean hostname
        host = target.get('host', '')
        if host.startswith('http://') or host.startswith('https://'):
            host = host.split('://', 1)[1]
        if '/' in host:
            host = host.split('/', 1)[0]
        if ':' in host and not host.count(':') > 1:  # Not IPv6
            host = host.split(':', 1)[0]
        
        normalized['host'] = host
        normalized['port'] = target.get('port', 80)
        normalized['path'] = target.get('path', '/')
        normalized['protocol'] = 'https' if normalized['port'] == 443 else 'http'
        
        return normalized
    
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
            
            # Log attack start
            attack_logger.log_attack_start(attack_id, active_attacks[attack_id]['type'], target, params)
            
            # Start the attack
            attack_instance.start(target, params, attack_id)
            
            # Monitor attack progress with improved frequency for high concurrency
            update_counter = 0
            # Ensure params is a dict
            if isinstance(params, str):
                try:
                    params = json.loads(params)
                except:
                    params = {}
            max_duration = params.get('duration', 60)  # Default 60 seconds max
            start_time = time.time()
            
            while attack_instance.is_attack_running() and (time.time() - start_time) < max_duration:
                time.sleep(0.5)  # Check every 0.5 seconds for more frequent updates
                update_counter += 1
                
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
                
                # Send updates more frequently for high concurrency attacks
                should_update = (
                    update_counter % 2 == 0 or  # Every 1 second (0.5 * 2)
                    stats.get('requests_sent', 0) % 10 == 0 or  # Every 10 requests
                    stats.get('packets_sent', 0) % 10 == 0 or  # Every 10 packets
                    update_counter % 10 == 0  # Every 5 seconds
                )
                
                # Log progress for monitoring
                if should_update:
                    attack_logger.log_attack_progress(attack_id, stats, f"Progress update #{update_counter}")
                
                if should_update and attack_id in active_attacks:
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
                    logger.info(f"Sent attack update for {attack_id}: {stats.get('requests_sent', 0)} requests sent")
                    print(f"🔄 Emitting attack_update for {attack_id}: {stats.get('requests_sent', 0)} requests, {stats.get('successful_requests', 0)} successful")
            
            # Attack completed
            active_attacks[attack_id]['status'] = 'completed'
            active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
            print(f"🎯 Attack {attack_id} completed successfully")
            
            # Get final results
            final_results = {}
            if hasattr(attack_instance, 'get_results'):
                try:
                    final_results = attack_instance.get_results()
                    active_attacks[attack_id]['results'] = final_results
                except Exception as e:
                    logger.error(f"Error getting results for {attack_id}: {e}")
                    attack_logger.log_attack_error(attack_id, f"Error getting results: {e}")
            
            # Learn from attack execution
            if AI_LEARNING_AVAILABLE:
                try:
                    final_stats = attack_instance.get_stats()
                    success = final_stats.get('successful_requests', 0) > 0
                    details = {
                        'attack_type': active_attacks[attack_id]['type'],
                        'target': target,
                        'params': params,
                        'stats': final_stats,
                        'results': final_results,
                        'success_factors': ['proper_target_config', 'adequate_resources'] if success else [],
                        'failure_reasons': ['target_unreachable', 'insufficient_resources'] if not success else []
                    }
                    ai_learn_from_attack(active_attacks[attack_id]['type'], success, details)
                    logger.info(f"AI learned from {active_attacks[attack_id]['type']} attack execution")
                except Exception as e:
                    logger.error(f"Error in AI learning: {e}")
            
            # Log attack completion
            final_stats = attack_instance.get_stats()
            attack_logger.log_attack_result(attack_id, {
                'status': 'completed',
                'final_stats': final_stats,
                'results': final_results,
                'duration': final_stats.get('duration', 0)
            })
            
            # Save attack to database
            try:
                attack_data = {
                    'attack_id': attack_id,
                    'attack_type': active_attacks[attack_id]['type'],
                    'target_host': active_attacks[attack_id]['target'].get('host', ''),
                    'target_port': active_attacks[attack_id]['target'].get('port', 80),
                    'target_path': active_attacks[attack_id]['target'].get('path', '/'),
                    'target_protocol': active_attacks[attack_id]['target'].get('protocol', 'http'),
                    'parameters': json.dumps(active_attacks[attack_id]['params']),
                    'status': active_attacks[attack_id]['status'],
                    'start_time': active_attacks[attack_id]['start_time'],
                    'end_time': active_attacks[attack_id]['end_time'],
                    'duration': final_stats.get('duration', 0),
                    'results': json.dumps({
                        'final_stats': final_stats,
                        'results': final_results,
                        'summary': {
                            'total_requests': final_stats.get('requests_sent', 0),
                            'total_packets': final_stats.get('packets_sent', 0),
                            'successful_requests': final_stats.get('successful_requests', 0),
                            'success_rate': final_stats.get('success_rate', 0),
                            'avg_response_time': final_stats.get('avg_response_time', 0)
                        }
                    }),
                    'vulnerabilities_found': json.dumps(final_results.get('vulnerabilities', [])),
                    'success': final_stats.get('successful_requests', 0) > 0 or final_stats.get('packets_sent', 0) > 0
                }
                db_manager.save_attack(attack_data)
                logger.info(f"Attack {attack_id} saved to database")
                print(f"💾 Attack {attack_id} saved to database")
            except Exception as e:
                logger.error(f"Error saving attack to database: {e}")
                print(f"❌ Error saving attack to database: {e}")
            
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
                socketio.emit('attack_complete', final_attack_data)
                logger.info(f"Attack {attack_id} completed successfully")
                print(f"📡 Emitted attack_complete event for {attack_id}")
                
                # Remove from active attacks after completion
                if attack_id in active_attacks:
                    # Clean up attack instance to free memory
                    if 'instance' in active_attacks[attack_id]:
                        del active_attacks[attack_id]['instance']
                    del active_attacks[attack_id]
                if attack_id in attack_controller.attack_threads:
                    del attack_controller.attack_threads[attack_id]
                print(f"🧹 Cleaned up attack {attack_id} from active attacks")
                
                # Force garbage collection to free memory
                import gc
                gc.collect()
            
        except Exception as e:
            logger.error(f"Attack {attack_id} failed: {e}")
            active_attacks[attack_id]['status'] = 'failed'
            active_attacks[attack_id]['error'] = str(e)
            active_attacks[attack_id]['end_time'] = datetime.now().isoformat()
            
            # Log attack error
            attack_logger.log_attack_error(attack_id, str(e), {
                'attack_type': active_attacks[attack_id].get('type', 'unknown'),
                'target': active_attacks[attack_id].get('target', {}),
                'params': active_attacks[attack_id].get('params', {})
            })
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
            print(f"🛑 Stopping attack {attack_id}, current status: {attack_info['status']}")
            
            if attack_info['status'] in ['running', 'starting']:
                attack_info['status'] = 'stopping'
                
                # Stop the attack instance
                if 'instance' in attack_info and attack_info['instance']:
                    try:
                        attack_info['instance'].stop()
                        print(f"✅ Attack instance stopped for {attack_id}")
                    except Exception as e:
                        print(f"⚠️ Error stopping attack instance: {e}")
                
                # Wait for thread to finish
                if attack_id in self.attack_threads:
                    thread = self.attack_threads[attack_id]
                    if thread.is_alive():
                        print(f"⏳ Waiting for attack thread to finish...")
                        thread.join(timeout=5)
                        if thread.is_alive():
                            print(f"⚠️ Thread still alive after timeout, force stopping...")
                
                attack_info['status'] = 'stopped'
                attack_info['end_time'] = datetime.now().isoformat()
                
                # Remove from active attacks
                del active_attacks[attack_id]
                if attack_id in self.attack_threads:
                    del self.attack_threads[attack_id]
                
                # Force garbage collection after stopping attack
                import gc
                gc.collect()
                print(f"🧹 Memory cleaned up for attack {attack_id}")
                
                # Create serializable data for socket emission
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
                socketio.emit('attack_complete', serializable_data)
                logger.info(f"✅ Successfully stopped attack {attack_id}")
                print(f"✅ Attack {attack_id} stopped and removed from active attacks")
            else:
                print(f"ℹ️ Attack {attack_id} is already {attack_info['status']}")
            
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to stop attack {attack_id}: {e}")
            print(f"❌ Error stopping attack {attack_id}: {e}")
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
        
        # Handle case where target is a string
        if isinstance(target, str):
            target = {'host': target, 'port': 80}
        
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

@app.route('/api/attacks/history', methods=['GET'])
def get_attack_history():
    """Get attack history from database"""
    try:
        limit = request.args.get('limit', 100, type=int)
        offset = request.args.get('offset', 0, type=int)
        attack_type = request.args.get('attack_type', None)

        history = db_manager.get_attack_history(limit, offset, attack_type)
        # Normalize and enrich results to ensure reasonable success indication
        enriched = []
        for item in history:
            results = item.get('results') or {}
            if isinstance(results, str):
                try:
                    results = json.loads(results)
                except Exception:
                    results = {}
            final_stats = results.get('final_stats') or {}
            summary = results.get('summary') or {}
            # If success_rate missing/zero but DB success flag is true, show 100% as fallback
            sr = summary.get('success_rate') or final_stats.get('success_rate') or 0
            if (not sr or sr == 0) and item.get('success'):
                summary['success_rate'] = 100
                results['summary'] = summary
                item['results'] = results
            # Build lite summary for frontend rendering
            try:
                total_requests = summary.get('total_requests') or final_stats.get('requests_sent') or 0
                total_packets = summary.get('total_packets') or final_stats.get('packets_sent') or 0
                avg_rt = summary.get('avg_response_time') or final_stats.get('avg_response_time') or 0
                status_codes = results.get('status_codes') or final_stats.get('status_codes') or {}
                throughput = final_stats.get('requests_per_second') or 0
                error_rate = final_stats.get('error_rate') or 0
                failed = final_stats.get('failed_requests') or 0
                denom = total_packets or total_requests or 0
                computed_sr = summary.get('success_rate') or (max(0, ((denom - failed) / denom) * 100) if denom > 0 else 0)
                item['lite_summary'] = {
                    'total_requests': total_requests,
                    'total_packets': total_packets,
                    'success_rate': computed_sr,
                    'avg_response_time': avg_rt,
                    'status_codes': status_codes,
                    'throughput': throughput,
                    'error_rate': error_rate,
                }
            except Exception:
                item['lite_summary'] = {}
            enriched.append(item)
        
        return jsonify({
            'success': True,
            'data': enriched
        })
    except Exception as e:
        logger.error(f"Error getting attack history: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attacks/history/<attack_id>', methods=['GET'])
def get_attack_details(attack_id):
    """Get detailed attack information"""
    try:
        details = db_manager.get_attack_by_id(attack_id)
        if details:
            return jsonify({
                'success': True,
                'data': details
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Attack not found'
            }), 404
    except Exception as e:
        logger.error(f"Error getting attack details: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/vulnerabilities', methods=['GET'])
def get_vulnerability_reports():
    """Get vulnerability reports"""
    try:
        attack_id = request.args.get('attack_id')
        reports = db_manager.get_vulnerability_reports(attack_id)
        
        return jsonify({
            'success': True,
            'data': reports
        })
    except Exception as e:
        logger.error(f"Error getting vulnerability reports: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attack-report/<attack_id>', methods=['GET'])
def generate_attack_report(attack_id):
    """Generate comprehensive attack report"""
    try:
        # Get attack details from database
        attack_data = db_manager.get_attack_by_id(attack_id)
        if not attack_data:
            return jsonify({
                'success': False,
                'error': 'Attack not found'
            }), 404
        
        # Get attack results if available
        results = {}
        attack_instance = None

        if attack_id in active_attacks:
            attack_instance = active_attacks[attack_id].get('instance')
            if attack_instance and hasattr(attack_instance, 'get_results'):
                try:
                    results = attack_instance.get_results()
                except:
                    results = {}

        # Fallback to stored DB results if live results aren't available
        if not results:
            try:
                stored_results = attack_data.get('results') or {}
                # In DB, results is JSON with keys: final_stats, results, summary
                if isinstance(stored_results, str):
                    import json as _json
                    stored_results = _json.loads(stored_results)
                results = stored_results
            except Exception:
                results = {}

        # Generate enhanced analysis for completed attacks
        if results and 'final_stats' in results:
            try:
                # Create a temporary attack instance for analysis
                attack_type = attack_data.get('attack_type', '')
                temp_instance = None

                if attack_type == 'icmp_flood':
                    from attacks.icmp_flood import ICMPFloodAttack
                    temp_instance = ICMPFloodAttack()
                elif attack_type == 'http_flood':
                    from attacks.http_flood import HTTPFloodAttack
                    temp_instance = HTTPFloodAttack()
                elif attack_type == 'tcp_syn_flood':
                    from attacks.tcp_syn_flood import TCPSynFloodAttack
                    temp_instance = TCPSynFloodAttack()
                elif attack_type == 'udp_flood':
                    from attacks.udp_flood import UDPFloodAttack
                    temp_instance = UDPFloodAttack()

                if temp_instance:
                    # Set the stored stats for analysis
                    temp_instance.stats = results.get('final_stats', {})

                    # Generate enhanced analysis
                    attack_analysis = temp_instance._analyze_attack_execution(temp_instance.stats)
                    root_cause_analysis = temp_instance._analyze_root_cause(temp_instance.stats)
                    protection_analysis = temp_instance._analyze_server_protection(temp_instance.stats)
                    execution_analysis = temp_instance._analyze_execution_method(temp_instance.stats)

                    # Add analysis to results
                    results['attack_execution_analysis'] = attack_analysis
                    results['root_cause_analysis'] = root_cause_analysis
                    results['server_protection_analysis'] = protection_analysis
                    results['execution_method_analysis'] = execution_analysis

            except Exception as e:
                logger.warning(f"Could not generate enhanced analysis: {e}")
        
        # Normalize target and params from DB schema
        target_info = {
            'host': attack_data.get('target_host', ''),
            'port': attack_data.get('target_port', 80),
            'path': attack_data.get('target_path', '/'),
            'protocol': attack_data.get('target_protocol', 'http')
        }
        try:
            params_info = attack_data.get('parameters') or {}
            if isinstance(params_info, str):
                import json as _json
                params_info = _json.loads(params_info)
        except Exception:
            params_info = {}
        
        # Generate report data
        report_data = {
            'attack_info': {
                'id': attack_id,
                'type': attack_data.get('attack_type', 'Unknown'),
                'target': target_info,
                'params': params_info,
                'start_time': attack_data.get('start_time'),
                'end_time': attack_data.get('end_time'),
                'status': attack_data.get('status', 'Unknown')
            },
            'results': results,
            'generated_at': time.time(),
            'generated_by': 'Security Testing Framework'
        }
        
        return jsonify({
            'success': True,
            'data': report_data
        })
        
    except Exception as e:
        logger.error(f"Error generating attack report: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attack-report/<attack_id>/download', methods=['GET'])
def download_attack_report(attack_id):
    """Download attack report as JSON/PDF"""
    try:
        format_type = request.args.get('format', 'json')
        
        # Get attack details
        attack_data = db_manager.get_attack_by_id(attack_id)
        if not attack_data:
            return jsonify({
                'success': False,
                'error': 'Attack not found'
            }), 404
        
        # Get attack results
        results = {}
        if attack_id in active_attacks:
            attack_instance = active_attacks[attack_id].get('instance')
            if attack_instance and hasattr(attack_instance, 'get_results'):
                try:
                    results = attack_instance.get_results()
                except:
                    results = {}
        if not results:
            try:
                stored_results = attack_data.get('results') or {}
                if isinstance(stored_results, str):
                    import json as _json
                    stored_results = _json.loads(stored_results)
                results = stored_results
            except Exception:
                results = {}
        
        # Normalize target and params like in generate_attack_report
        target_info = {
            'host': attack_data.get('target_host', ''),
            'port': attack_data.get('target_port', 80),
            'path': attack_data.get('target_path', '/'),
            'protocol': attack_data.get('target_protocol', 'http')
        }
        try:
            params_info = attack_data.get('parameters') or {}
            if isinstance(params_info, str):
                import json as _json
                params_info = _json.loads(params_info)
        except Exception:
            params_info = {}
        
        # Generate report data
        report_data = {
            'attack_info': {
                'id': attack_id,
                'type': attack_data.get('attack_type', 'Unknown'),
                'target': target_info,
                'params': params_info,
                'start_time': attack_data.get('start_time'),
                'end_time': attack_data.get('end_time'),
                'status': attack_data.get('status', 'Unknown')
            },
            'results': results,
            'generated_at': time.time(),
            'generated_by': 'Security Testing Framework'
        }
        
        if format_type == 'json':
            # Return JSON report
            response = make_response(json.dumps(report_data, indent=2, default=str))
            response.headers['Content-Type'] = 'application/json'
            response.headers['Content-Disposition'] = f'attachment; filename=attack_report_{attack_id}_{int(time.time())}.json'
            return response
        
        elif format_type == 'pdf':
            # For PDF generation, we'll return JSON for now
            # In production, you'd use libraries like reportlab or weasyprint
            response = make_response(json.dumps(report_data, indent=2, default=str))
            response.headers['Content-Type'] = 'application/json'
            response.headers['Content-Disposition'] = f'attachment; filename=attack_report_{attack_id}_{int(time.time())}.json'
            return response
        
        else:
            return jsonify({
                'success': False,
                'error': 'Unsupported format'
            }), 400
            
    except Exception as e:
        logger.error(f"Error downloading attack report: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/statistics', methods=['GET'])
def get_attack_statistics():
    """Get attack statistics"""
    try:
        stats = db_manager.get_attack_statistics()
        
        return jsonify({
            'success': True,
            'data': stats
        })
    except Exception as e:
        logger.error(f"Error getting attack statistics: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attacks/<attack_id>/logs', methods=['GET'])
def get_attack_logs(attack_id):
    """Get logs for a specific attack"""
    try:
        logs = attack_logger.get_attack_logs(attack_id)
        return jsonify({
            'success': True,
            'data': logs
        })
    except Exception as e:
        logger.error(f"Error getting attack logs: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/logs', methods=['GET'])
def get_all_logs():
    """Get all attack logs"""
    try:
        logs = attack_logger.get_all_attack_logs()
        return jsonify({
            'success': True,
            'data': logs
        })
    except Exception as e:
        logger.error(f"Error getting all logs: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/attacks/active', methods=['GET'])
def get_active_attacks():
    """Get all active attacks with detailed information"""
    try:
        # Clean up stale attacks first
        current_time = time.time()
        stale_attacks = []
        
        for attack_id, attack_data in list(active_attacks.items()):
            if attack_data.get('status') == 'running':
                start_time = attack_data.get('start_time', 0)
                if isinstance(start_time, str):
                    try:
                        start_time = datetime.fromisoformat(start_time.replace('Z', '+00:00')).timestamp()
                    except:
                        start_time = 0
                
                # If attack running for more than 5 minutes, mark as stale
                if current_time - start_time > 300:  # 5 minutes
                    print(f"🧹 Cleaning up stale attack: {attack_id}")
                    attack_data['status'] = 'timeout'
                    attack_data['end_time'] = datetime.now().isoformat()
                    stale_attacks.append(attack_id)
        
        # Remove stale attacks
        for attack_id in stale_attacks:
            if attack_id in active_attacks:
                del active_attacks[attack_id]
            if attack_id in attack_controller.attack_threads:
                del attack_controller.attack_threads[attack_id]
        
        attacks = []
        for attack_id, attack_data in active_attacks.items():
            attack_info = {
                'id': attack_id,
                'type': attack_data.get('type', 'unknown'),
                'target': attack_data.get('target', {}),
                'status': attack_data.get('status', 'unknown'),
                'start_time': attack_data.get('start_time', ''),
                'end_time': attack_data.get('end_time', ''),
                'stats': attack_data.get('stats', {}),
                'results': attack_data.get('results', {}),
                'params': attack_data.get('params', {})
            }
            attacks.append(attack_info)
        
        return jsonify({
            'success': True,
            'data': attacks
        })
    except Exception as e:
        logger.error(f"Error getting active attacks: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        
        if not data or 'username' not in data or 'password' not in data:
            return jsonify({
                'success': False,
                'error': 'Username and password required'
            }), 400
        
        # For demo purposes, using hardcoded credentials
        # In production, this should query the database
        if data['username'] == 'admin' and data['password'] == 'admin123':
            user_data = {
                'user_id': 1,
                'username': 'admin',
                'role': 'admin'
            }
            
            tokens = jwt_auth.generate_user_tokens(user_data)
            
            return jsonify({
                'success': True,
                'data': tokens
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Invalid credentials'
            }), 401
            
    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/auth/refresh', methods=['POST'])
def refresh_token():
    """Refresh access token"""
    try:
        data = request.get_json()
        
        if not data or 'refresh_token' not in data:
            return jsonify({
                'success': False,
                'error': 'Refresh token required'
            }), 400
        
        tokens = jwt_auth.refresh_access_token(data['refresh_token'])
        
        if tokens:
            return jsonify({
                'success': True,
                'data': tokens
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Invalid refresh token'
            }), 401
            
    except Exception as e:
        logger.error(f"Token refresh error: {e}")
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

# Add alias for system-info endpoint
@app.route('/api/system-info')
def get_system_info_alias():
    """Alias for /api/system/info endpoint"""
    return get_system_info()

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
            'Web Application': ['xss_attack', 'sqli_attack', 'enhanced_web_crawler', 'enhanced_sql_injection', 'enhanced_full_analysis'],
            'Advanced Security': ['mobile_security', 'api_security_advanced', 'password_analyzer', 'waf_bypass', 'vulnerability_scanner']
        },
        'websocket_events': {
            'connect': 'Client connection',
            'disconnect': 'Client disconnection',
            'subscribe_attacks': 'Subscribe to attack updates',
            'attack_update': 'Real-time attack updates'
        }
    }
    
    return jsonify(docs)

# Register AI blueprints
try:
    app.register_blueprint(ai_bp)
    app.register_blueprint(ai_chat_bp)
    app.register_blueprint(enhanced_ai_bp)
    app.register_blueprint(enhanced_attack_bp)
    print("AI Security Assistant modules loaded successfully")
except Exception as e:
    print(f"AI Security Assistant modules not available: {e}")

# Background cleanup thread
def cleanup_worker():
    """Background worker for periodic cleanup"""
    while True:
        try:
            time.sleep(60)  # Run every minute
            cleaned = auto_cleanup_attacks()
            if cleaned > 0:
                print(f"🧹 Auto-cleaned {cleaned} stale attacks")
        except Exception as e:
            print(f"❌ Cleanup error: {e}")

@app.route('/api/ajax-spider', methods=['POST'])
def run_ajax_spider_attack():
    """Run AJAX Spider attack to discover hidden endpoints and AJAX calls"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        target_url = data.get('target_url')
        if not target_url:
            return jsonify({
                'success': False,
                'error': 'target_url is required'
            }), 400
        
        # Validate URL
        if not target_url.startswith(('http://', 'https://')):
            target_url = 'https://' + target_url
        
        # Get parameters
        headless = data.get('headless', True)
        max_depth = data.get('max_depth', 2)
        max_pages = data.get('max_pages', 30)
        
        logger.info(f"Starting AJAX Spider on: {target_url}")
        
        # Run the fast AJAX Spider
        import asyncio
        result = asyncio.run(ajax_spider_attack.execute_attack(
            target=target_url,
            max_depth=max_depth,
            max_pages=max_pages
        ))
        
        return jsonify({
            'success': True,
            'result': result
        })
        
    except Exception as e:
        logger.error(f"AJAX Spider error: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# Start cleanup thread
cleanup_thread = threading.Thread(target=cleanup_worker, daemon=True)
cleanup_thread.start()

if __name__ == '__main__':
    # Ensure proper port binding
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')
    
    logger.info(f"Starting Security Testing Application on {host}:{port}")
    logger.info(f"Available attack modules: {len(attack_controller.attack_modules)}")
    logger.info(f"Password attacks available: {PASSWORD_ATTACKS_AVAILABLE}")
    logger.info(f"Web application attacks available: {WEB_ATTACKS_AVAILABLE}")
    logger.info("🧹 Auto-cleanup enabled (5min timeout)")
    
    # Start the application
    socketio.run(
        app,
        host=host,
        port=port,
        debug=app.config['DEBUG'],
        allow_unsafe_werkzeug=True  # For development only
    )
