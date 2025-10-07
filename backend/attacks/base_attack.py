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
                'system_compromised': self._calculate_risk_level() == 'High'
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
