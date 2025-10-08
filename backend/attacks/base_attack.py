#!/usr/bin/env python3
"""
Base Attack Class - Abstract base class for all attack modules
"""

from abc import ABC, abstractmethod
import time
import threading
from typing import Dict, Any, Optional

class BaseAttack(ABC):
    """Abstract base class for all attack modules"""
    
    def __init__(self):
        self.is_running = False
        self.attack_thread = None
        self.stats = {
            'packets_sent': 0,
            'bytes_sent': 0,
            'requests_sent': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'response_times': [],
            'status_codes': {},
            'start_time': None,
            'end_time': None,
            'success_rate': 0.0,
            'errors': [],
            'target_responses': [],
            'attack_progress': 0
        }
        self.target = None
        self.params = None
        self.attack_id = None
    
    @abstractmethod
    def get_name(self) -> str:
        """Return the name of the attack"""
        pass
    
    @abstractmethod
    def get_description(self) -> str:
        """Return the description of the attack"""
        pass
    
    @abstractmethod
    def get_parameters(self) -> Dict[str, Any]:
        """Return the required parameters for the attack"""
        pass
    
    @abstractmethod
    def _execute_attack(self) -> None:
        """Execute the actual attack logic"""
        pass
    
    def start(self, target: Dict[str, Any], params: Dict[str, Any], attack_id: str) -> None:
        """Start the attack"""
        try:
            self.target = target
            self.params = params
            self.attack_id = attack_id
            self.is_running = True
            self.stats['start_time'] = time.time()
            
            # Start attack in separate thread
            self.attack_thread = threading.Thread(target=self._run_attack, daemon=True)
            self.attack_thread.start()
            
        except Exception as e:
            self.stats['errors'].append(str(e))
            raise
    
    def stop(self) -> None:
        """Stop the attack"""
        self.is_running = False
        if self.attack_thread and self.attack_thread.is_alive():
            self.attack_thread.join(timeout=5)
        
        self.stats['end_time'] = time.time()
    
    def _run_attack(self) -> None:
        """Main attack loop"""
        try:
            while self.is_running:
                self._execute_attack()
                
                # Check if we should continue
                if not self.is_running:
                    break
                    
                # Add small delay to prevent overwhelming
                time.sleep(0.001)  # 1ms delay
                
        except Exception as e:
            self.stats['errors'].append(str(e))
            self.is_running = False
    
    def get_stats(self) -> Dict[str, Any]:
        """Get current attack statistics"""
        current_stats = self.stats.copy()
        
        if current_stats['start_time'] and current_stats['end_time']:
            current_stats['duration'] = current_stats['end_time'] - current_stats['start_time']
        elif current_stats['start_time']:
            current_stats['duration'] = time.time() - current_stats['start_time']
        else:
            current_stats['duration'] = 0
        
        # Calculate rates
        if current_stats['duration'] > 0:
            current_stats['packets_per_second'] = current_stats['packets_sent'] / current_stats['duration']
            current_stats['bytes_per_second'] = current_stats['bytes_sent'] / current_stats['duration']
            current_stats['requests_per_second'] = current_stats.get('requests_sent', 0) / current_stats['duration']
        else:
            current_stats['packets_per_second'] = 0
            current_stats['bytes_per_second'] = 0
            current_stats['requests_per_second'] = 0
        
        # Add success rate
        total_requests = current_stats.get('requests_sent', 0)
        successful_requests = current_stats.get('successful_requests', 0)
        current_stats['success_rate'] = (successful_requests / total_requests * 100) if total_requests > 0 else 0

        # For packet-based attacks (like ICMP), use packets if requests are 0
        if total_requests == 0 and current_stats.get('packets_sent', 0) > 0:
            total_packets = current_stats.get('packets_sent', 0)
            current_stats['success_rate'] = min(100, (total_packets / max(1, total_packets)) * 100)
        
        return current_stats
    
    def _update_stats(self, packets: int = 0, bytes: int = 0, requests: int = 0, successful_requests: int = 0) -> None:
        """Update attack statistics"""
        self.stats['packets_sent'] += packets
        self.stats['bytes_sent'] += bytes
        self.stats['requests_sent'] += requests
        self.stats['successful_requests'] += successful_requests
        
        # Cap arrays to prevent memory bloat
        if len(self.stats['response_times']) > 500:
            self.stats['response_times'] = self.stats['response_times'][-500:]
        if len(self.stats['errors']) > 100:
            self.stats['errors'] = self.stats['errors'][-100:]
        
        # Force stats update for high concurrency monitoring
        if self.stats['packets_sent'] % 100 == 0:  # Update every 100 packets/requests
            self._force_stats_update()
    
    def _add_error(self, error: str) -> None:
        """Add error to statistics"""
        self.stats['errors'].append(error)
    
    def _force_stats_update(self) -> None:
        """Force stats update for high concurrency monitoring"""
        # This method can be overridden by subclasses for specific stats updates
        pass
    
    def is_attack_running(self) -> bool:
        """Check if attack is currently running"""
        return self.is_running
    
    def get_results(self) -> Dict[str, Any]:
        """Get attack results with detailed impact analysis"""
        stats = self.get_stats()

        # Enhanced analysis
        attack_analysis = self._analyze_attack_execution(stats)
        root_cause_analysis = self._analyze_root_cause(stats)
        protection_analysis = self._analyze_server_protection(stats)
        execution_analysis = self._analyze_execution_method(stats)

        # For TCP attacks, use packets_sent if requests_sent is 0
        total_requests = stats.get('requests_sent', 0)
        if total_requests == 0 and stats.get('packets_sent', 0) > 0:
            total_requests = stats.get('packets_sent', 0)

        # Calculate success rate for TCP attacks
        success_rate = stats.get('success_rate', 0)
        if total_requests > 0 and success_rate == 0 and stats.get('packets_sent', 0) > 0:
            # For TCP attacks, success is based on packets sent vs errors
            error_count = len(stats.get('errors', []))
            success_rate = max(0, (stats.get('packets_sent', 0) - error_count) / stats.get('packets_sent', 1) * 100)

        return {
            'success': True,
            'vulnerabilities': self._get_vulnerabilities(),
            'weak_points': self._get_weak_points(),
            'recommendations': self._get_recommendations(),
            'affected_pages': self._get_affected_pages(),
            'impact_level': self._calculate_impact_level(),
            'security_issues': self._get_security_issues(),
            'performance_impact': self._get_performance_impact(),
            'target_analysis': self._get_target_analysis(),
            'attack_execution_analysis': attack_analysis,
            'root_cause_analysis': root_cause_analysis,
            'server_protection_analysis': protection_analysis,
            'execution_method_analysis': execution_analysis,
            'summary': {
                'total_requests': total_requests,
                'total_packets': stats.get('packets_sent', 0),
                'success_rate': success_rate,
                'avg_response_time': self._calculate_avg_response_time(),
                'risk_level': self._calculate_risk_level(),
                'duration': stats.get('duration', 0),
                'target_affected': success_rate > 50,
                'service_disruption': success_rate > 80,
                'data_exposed': len(self._get_vulnerabilities()) > 0,
                'system_compromised': self._calculate_risk_level() == 'High',
                'attack_method': execution_analysis.get('method_used', 'Unknown'),
                'protection_detected': protection_analysis.get('protection_level', 'Unknown'),
                'root_cause': root_cause_analysis.get('primary_cause', 'Unknown')
            }
        }
    
    def _get_vulnerabilities(self) -> list:
        """Get list of vulnerabilities found"""
        vulnerabilities = []
        
        # Check for common vulnerabilities based on response patterns
        if self.stats.get('target_responses'):
            for response in self.stats['target_responses']:
                status = response.get('status', 0)
                
                # SQL Injection indicators
                if status == 500 and 'sql' in str(response).lower():
                    vulnerabilities.append('Potential SQL Injection vulnerability')
                
                # XSS indicators
                if status == 200 and '<script>' in str(response).lower():
                    vulnerabilities.append('Potential XSS vulnerability')
                
                # Directory traversal indicators
                if status == 200 and '..' in str(response):
                    vulnerabilities.append('Potential Directory Traversal vulnerability')
                
                # Information disclosure
                if status == 200 and 'error' in str(response).lower():
                    vulnerabilities.append('Information disclosure in error messages')
        
        return list(set(vulnerabilities))  # Remove duplicates
    
    def _get_weak_points(self) -> list:
        """Get list of weak points identified"""
        weak_points = []
        
        # Analyze response times for performance issues
        if self.stats.get('response_times'):
            avg_response = sum(self.stats['response_times']) / len(self.stats['response_times'])
            if avg_response > 5000:  # 5 seconds
                weak_points.append('Slow response times indicate performance issues')
        
        # Analyze error rates
        total_requests = self.stats.get('requests_sent', 0)
        failed_requests = self.stats.get('failed_requests', 0)
        if total_requests > 0 and (failed_requests / total_requests) > 0.3:
            weak_points.append('High error rate indicates system instability')
        
        # Analyze status codes
        status_codes = self.stats.get('status_codes', {})
        if status_codes.get('500', 0) > 0:
            weak_points.append('Server errors indicate backend issues')
        if status_codes.get('404', 0) > total_requests * 0.5:
            weak_points.append('High 404 rate indicates poor URL handling')
        
        return weak_points
    
    def _get_recommendations(self) -> list:
        """Get security recommendations"""
        recommendations = []
        
        # Based on vulnerabilities found
        vulnerabilities = self._get_vulnerabilities()
        if any('SQL Injection' in v for v in vulnerabilities):
            recommendations.append('Implement parameterized queries to prevent SQL injection')
        if any('XSS' in v for v in vulnerabilities):
            recommendations.append('Implement input validation and output encoding for XSS prevention')
        if any('Directory Traversal' in v for v in vulnerabilities):
            recommendations.append('Implement proper path validation and sanitization')
        
        # Based on performance issues
        weak_points = self._get_weak_points()
        if any('Slow response' in w for w in weak_points):
            recommendations.append('Optimize database queries and implement caching')
        if any('High error rate' in w for w in weak_points):
            recommendations.append('Implement proper error handling and monitoring')
        
        # General recommendations
        recommendations.extend([
            'Implement rate limiting to prevent DoS attacks',
            'Use HTTPS for all communications',
            'Implement proper authentication and authorization',
            'Regular security audits and penetration testing',
            'Implement Web Application Firewall (WAF)',
            'Keep all software and dependencies updated'
        ])
        
        return list(set(recommendations))  # Remove duplicates
    
    def _get_affected_pages(self) -> list:
        """Get list of affected pages/endpoints"""
        affected_pages = []
        
        if self.target:
            base_url = f"{self.target.get('host', '')}:{self.target.get('port', '')}"
            if self.target.get('path'):
                affected_pages.append(f"{base_url}{self.target['path']}")
            else:
                affected_pages.append(f"{base_url}/")
        
        # Add common endpoints that might be affected
        if self.target and self.target.get('host'):
            common_paths = ['/admin', '/login', '/api', '/dashboard', '/user', '/profile']
            for path in common_paths:
                affected_pages.append(f"{self.target['host']}:{self.target.get('port', 80)}{path}")
        
        return affected_pages
    
    def _calculate_impact_level(self) -> str:
        """Calculate the impact level of the attack"""
        success_rate = self.stats.get('success_rate', 0)
        vulnerabilities = len(self._get_vulnerabilities())
        weak_points = len(self._get_weak_points())
        
        if success_rate > 80 and vulnerabilities > 2:
            return 'High'
        elif success_rate > 50 and (vulnerabilities > 0 or weak_points > 1):
            return 'Medium'
        else:
            return 'Low'
    
    def _get_security_issues(self) -> list:
        """Get detailed security issues"""
        issues = []
        
        # Check for authentication bypass
        if self.stats.get('successful_requests', 0) > 0:
            issues.append('Potential authentication bypass detected')
        
        # Check for information disclosure
        if self.stats.get('target_responses'):
            for response in self.stats['target_responses']:
                if 'error' in str(response).lower() and 'stack trace' in str(response).lower():
                    issues.append('Stack trace information disclosure')
                if 'debug' in str(response).lower():
                    issues.append('Debug information exposed')
        
        return issues
    
    def _get_performance_impact(self) -> dict:
        """Get performance impact analysis"""
        stats = self.get_stats()
        
        return {
            'avg_response_time': self._calculate_avg_response_time(),
            'throughput': stats.get('requests_per_second', 0),
            'error_rate': (stats.get('failed_requests', 0) / max(stats.get('requests_sent', 1), 1)) * 100,
            'resource_utilization': 'High' if stats.get('success_rate', 0) > 80 else 'Medium' if stats.get('success_rate', 0) > 50 else 'Low'
        }
    
    def _get_target_analysis(self) -> dict:
        """Get target analysis"""
        return {
            'host': self.target.get('host', 'Unknown') if self.target else 'Unknown',
            'port': self.target.get('port', 'Unknown') if self.target else 'Unknown',
            'path': self.target.get('path', '/') if self.target else '/',
            'protocol': self.target.get('protocol', 'http') if self.target else 'http',
            'attack_type': self.get_name(),
            'duration': self.stats.get('duration', 0),
            'total_requests': self.stats.get('requests_sent', 0)
        }
    
    def _calculate_avg_response_time(self) -> float:
        """Calculate average response time"""
        if self.stats.get('response_times'):
            return sum(self.stats['response_times']) / len(self.stats['response_times'])
        return 0.0
    
    def _calculate_risk_level(self) -> str:
        """Calculate overall risk level"""
        success_rate = self.stats.get('success_rate', 0)
        vulnerabilities = len(self._get_vulnerabilities())

        if success_rate > 80 and vulnerabilities > 1:
            return 'High'
        elif success_rate > 50 or vulnerabilities > 0:
            return 'Medium'
        else:
            return 'Low'

    def _analyze_attack_execution(self, stats: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze how the attack was executed"""
        packets_sent = stats.get('packets_sent', 0)
        requests_sent = stats.get('requests_sent', 0)
        errors = len(stats.get('errors', []))
        duration = stats.get('duration', 0)

        analysis = {
            'execution_method': 'Unknown',
            'packets_per_second': 0,
            'requests_per_second': 0,
            'error_rate': 0,
            'efficiency_rating': 'Unknown'
        }

        if duration > 0:
            analysis['packets_per_second'] = packets_sent / duration if packets_sent > 0 else 0
            analysis['requests_per_second'] = requests_sent / duration if requests_sent > 0 else 0

        if packets_sent > 0 or requests_sent > 0:
            total_attempts = max(packets_sent, requests_sent)
            analysis['error_rate'] = (errors / total_attempts) * 100 if total_attempts > 0 else 0

            # Determine efficiency
            if analysis['error_rate'] < 10:
                analysis['efficiency_rating'] = 'Excellent'
            elif analysis['error_rate'] < 30:
                analysis['efficiency_rating'] = 'Good'
            elif analysis['error_rate'] < 50:
                analysis['efficiency_rating'] = 'Moderate'
            else:
                analysis['efficiency_rating'] = 'Poor'

        return analysis

    def _analyze_root_cause(self, stats: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze the root cause of attack results"""
        errors = stats.get('errors', [])
        packets_sent = stats.get('packets_sent', 0)
        success_rate = stats.get('success_rate', 0)

        analysis = {
            'primary_cause': 'Unknown',
            'cause_category': 'Unknown',
            'preventable': False,
            'solution_suggestion': 'Review attack parameters and target configuration'
        }

        if not errors:
            if success_rate > 80:
                analysis.update({
                    'primary_cause': 'Successful execution',
                    'cause_category': 'Normal Operation',
                    'preventable': False,
                    'solution_suggestion': 'Attack executed successfully as intended'
                })
            else:
                analysis.update({
                    'primary_cause': 'Low success rate',
                    'cause_category': 'Performance Issue',
                    'preventable': True,
                    'solution_suggestion': 'Increase attack intensity or duration'
                })
        else:
            # Analyze error patterns
            error_texts = [str(error).lower() for error in errors]

            if any('permission' in error or 'operation not permitted' in error for error in error_texts):
                analysis.update({
                    'primary_cause': 'Insufficient privileges',
                    'cause_category': 'System Permissions',
                    'preventable': False,
                    'solution_suggestion': 'Run with appropriate system privileges (sudo/root)'
                })
            elif any('connection' in error or 'timeout' in error for error in error_texts):
                analysis.update({
                    'primary_cause': 'Network connectivity issues',
                    'cause_category': 'Network Problems',
                    'preventable': True,
                    'solution_suggestion': 'Check network connectivity and firewall settings'
                })
            elif any('address' in error or 'dns' in error for error in error_texts):
                analysis.update({
                    'primary_cause': 'Invalid target configuration',
                    'cause_category': 'Configuration Error',
                    'preventable': True,
                    'solution_suggestion': 'Verify target IP address and network configuration'
                })
            else:
                analysis.update({
                    'primary_cause': 'Unknown execution error',
                    'cause_category': 'Technical Issue',
                    'preventable': True,
                    'solution_suggestion': 'Review error logs and attack implementation'
                })

        return analysis

    def _analyze_server_protection(self, stats: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze if server has protection mechanisms"""
        success_rate = stats.get('success_rate', 0)
        errors = stats.get('errors', [])
        packets_sent = stats.get('packets_sent', 0)
        duration = stats.get('duration', 0)

        analysis = {
            'protection_level': 'Unknown',
            'protection_detected': False,
            'protection_type': 'None',
            'bypass_suggestion': 'No protection detected'
        }

        # Analyze protection based on success rate and error patterns
        if success_rate == 0 and packets_sent > 0:
            # High failure rate suggests protection
            error_texts = [str(error).lower() for error in errors]

            if any('rate limit' in error or 'too many requests' in error for error in error_texts):
                analysis.update({
                    'protection_level': 'High',
                    'protection_detected': True,
                    'protection_type': 'Rate Limiting',
                    'bypass_suggestion': 'Use slower attack rate or distributed attack'
                })
            elif any('waf' in error or 'web application firewall' in error for error in error_texts):
                analysis.update({
                    'protection_level': 'High',
                    'protection_detected': True,
                    'protection_type': 'Web Application Firewall',
                    'bypass_suggestion': 'Use different attack vectors or bypass techniques'
                })
            elif any('cloudflare' in error or 'cf-ray' in error for error in error_texts):
                analysis.update({
                    'protection_level': 'High',
                    'protection_detected': True,
                    'protection_type': 'CDN Protection (Cloudflare)',
                    'bypass_suggestion': 'Target origin server directly or use advanced bypass methods'
                })
            elif any('blocked' in error or 'forbidden' in error for error in error_texts):
                analysis.update({
                    'protection_level': 'Medium',
                    'protection_detected': True,
                    'protection_type': 'Access Control',
                    'bypass_suggestion': 'Check access permissions and authentication'
                })
            else:
                analysis.update({
                    'protection_level': 'Medium',
                    'protection_detected': True,
                    'protection_type': 'Generic Protection',
                    'bypass_suggestion': 'Server may have generic DDoS protection active'
                })
        elif success_rate < 30:
            analysis.update({
                'protection_level': 'Medium',
                'protection_detected': True,
                'protection_type': 'Partial Protection',
                'bypass_suggestion': 'Increase attack intensity or use multiple vectors'
            })
        else:
            analysis.update({
                'protection_level': 'Low',
                'protection_detected': False,
                'protection_type': 'Minimal Protection',
                'bypass_suggestion': 'Server appears vulnerable to this attack type'
            })

        return analysis

    def _analyze_execution_method(self, stats: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze the execution method used"""
        attack_type = self.get_name().lower()
        errors = stats.get('errors', [])

        analysis = {
            'method_used': 'Unknown',
            'method_effectiveness': 'Unknown',
            'alternative_methods': [],
            'optimization_suggestions': []
        }

        # Determine method based on attack type and errors
        if 'icmp' in attack_type:
            if any('operation not permitted' in str(error).lower() for error in errors):
                analysis.update({
                    'method_used': 'System ping (fallback)',
                    'method_effectiveness': 'Limited (requires root)',
                    'alternative_methods': ['Raw socket (requires root)', 'Distributed attack'],
                    'optimization_suggestions': ['Run with root privileges', 'Use multiple source IPs']
                })
            else:
                analysis.update({
                    'method_used': 'Raw socket',
                    'method_effectiveness': 'High',
                    'alternative_methods': ['System ping (fallback)'],
                    'optimization_suggestions': ['Monitor network for packet drops', 'Adjust packet size for efficiency']
                })

        elif 'http' in attack_type:
            analysis.update({
                'method_used': 'HTTP requests',
                'method_effectiveness': 'Application level',
                'alternative_methods': ['Slowloris', 'RUDY', 'Layer 7 attacks'],
                'optimization_suggestions': ['Use realistic user agents', 'Randomize request patterns', 'Use proxy chains']
            })

        elif 'tcp' in attack_type or 'syn' in attack_type:
            analysis.update({
                'method_used': 'TCP SYN packets',
                'method_effectiveness': 'Network level',
                'alternative_methods': ['TCP ACK flood', 'TCP RST flood'],
                'optimization_suggestions': ['Randomize source ports', 'Use spoofed IPs', 'Adjust SYN rate']
            })

        elif 'udp' in attack_type:
            analysis.update({
                'method_used': 'UDP packets',
                'method_effectiveness': 'High bandwidth',
                'alternative_methods': ['NTP amplification', 'DNS amplification'],
                'optimization_suggestions': ['Use large packet sizes', 'Target multiple ports', 'Amplification techniques']
            })

        return analysis
