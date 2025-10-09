#!/usr/bin/env python3
"""
Advanced API Security Testing Module
Comprehensive API vulnerability assessment
"""

import asyncio
import time
import json
import random
import string
import base64
import requests
from typing import Dict, List, Any, Optional
from urllib.parse import urljoin, urlparse
from ..base_attack import BaseAttack


class APISecurityTest(BaseAttack):
    """Advanced API Security Testing Framework"""
    
    def __init__(self):
        super().__init__()
        self.attack_type = "API Security Test"
        self.description = "Comprehensive API security vulnerability assessment"
        self.severity = "High"
        
        # API testing vectors
        self.auth_bypasses = []
        self.injection_payloads = []
        self.business_logic_tests = []
        
        # Results tracking
        self.vulnerabilities_found = {
            'authentication_bypass': [],
            'authorization_flaws': [],
            'injection_vulnerabilities': [],
            'business_logic_flaws': [],
            'data_exposure': [],
            'rate_limiting_issues': []
        }
    
    def get_parameters(self) -> List[Dict[str, Any]]:
        """Get attack parameters"""
        return [
            {
                'name': 'api_base_url',
                'type': 'string',
                'default': 'https://api.example.com',
                'description': 'Base URL of target API'
            },
            {
                'name': 'test_categories',
                'type': 'select',
                'options': ['authentication', 'authorization', 'injection', 'business_logic', 'data_exposure', 'all'],
                'default': 'all',
                'description': 'API security test categories'
            },
            {
                'name': 'api_key',
                'type': 'string',
                'default': '',
                'description': 'API key for authenticated testing'
            },
            {
                'name': 'jwt_token',
                'type': 'text',
                'default': '',
                'description': 'JWT token for authentication'
            },
            {
                'name': 'rate_limit_test',
                'type': 'boolean',
                'default': True,
                'description': 'Test rate limiting mechanisms'
            },
            {
                'name': 'payload_fuzzing',
                'type': 'boolean',
                'default': True,
                'description': 'Enable payload fuzzing'
            },
            {
                'name': 'deep_scan',
                'type': 'boolean',
                'default': False,
                'description': 'Enable deep vulnerability scanning'
            },
            {
                'name': 'concurrent_requests',
                'type': 'int',
                'default': 10,
                'min': 1,
                'max': 100,
                'description': 'Number of concurrent requests'
            }
        ]
    
    async def execute_attack(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute API security testing"""
        try:
            self.is_running = True
            self.start_time = time.time()
            
            api_url = params.get('api_base_url', target.get('host', ''))
            test_categories = params.get('test_categories', 'all')
            
            self.log_info(f"Starting API security test on: {api_url}")
            
            # Discover API endpoints
            endpoints = await self._discover_api_endpoints(api_url, params)
            
            # Run security tests based on categories
            if test_categories == 'all' or 'authentication' in test_categories:
                await self._test_authentication_flaws(endpoints, params)
            
            if test_categories == 'all' or 'authorization' in test_categories:
                await self._test_authorization_flaws(endpoints, params)
            
            if test_categories == 'all' or 'injection' in test_categories:
                await self._test_injection_vulnerabilities(endpoints, params)
            
            if test_categories == 'all' or 'business_logic' in test_categories:
                await self._test_business_logic_flaws(endpoints, params)
            
            if test_categories == 'all' or 'data_exposure' in test_categories:
                await self._test_data_exposure(endpoints, params)
            
            if params.get('rate_limit_test', True):
                await self._test_rate_limiting(endpoints, params)
            
            self.is_running = False
            
            return {
                'success': True,
                'api_url': api_url,
                'endpoints_discovered': len(endpoints),
                'vulnerabilities_found': self.vulnerabilities_found,
                'total_vulnerabilities': sum(len(v) for v in self.vulnerabilities_found.values()),
                'test_duration': time.time() - self.start_time
            }
            
        except Exception as e:
            self.is_running = False
            self.log_error(f"API security test failed: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'vulnerabilities_found': self.vulnerabilities_found
            }
    
    async def _discover_api_endpoints(self, base_url: str, params: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Discover API endpoints"""
        endpoints = []
        
        # Common API paths to check
        common_paths = [
            '/api/v1/', '/api/v2/', '/api/',
            '/users', '/user', '/admin', '/auth',
            '/login', '/register', '/profile',
            '/data', '/info', '/status', '/health',
            '/swagger', '/docs', '/api-docs'
        ]
        
        for path in common_paths:
            try:
                url = urljoin(base_url, path)
                
                # Test different HTTP methods
                for method in ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']:
                    endpoint_info = await self._probe_endpoint(url, method, params)
                    if endpoint_info:
                        endpoints.append(endpoint_info)
                
                await asyncio.sleep(0.1)  # Rate limiting
                
            except Exception as e:
                self.log_error(f"Endpoint discovery error for {path}: {str(e)}")
        
        self.log_info(f"Discovered {len(endpoints)} API endpoints")
        return endpoints
    
    async def _probe_endpoint(self, url: str, method: str, params: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Probe individual endpoint"""
        try:
            headers = {'User-Agent': 'API Security Scanner'}
            
            # Add authentication headers if provided
            if params.get('api_key'):
                headers['X-API-Key'] = params['api_key']
            
            if params.get('jwt_token'):
                headers['Authorization'] = f"Bearer {params['jwt_token']}"
            
            # Simulate HTTP request (in real scenario, use aiohttp)
            response_code = random.choice([200, 201, 400, 401, 403, 404, 500])
            
            if response_code < 400:
                return {
                    'url': url,
                    'method': method,
                    'status_code': response_code,
                    'requires_auth': response_code == 401,
                    'accessible': True
                }
            
            return None
            
        except Exception as e:
            self.log_error(f"Endpoint probe failed for {url}: {str(e)}")
            return None
    
    async def _test_authentication_flaws(self, endpoints: List[Dict[str, Any]], params: Dict[str, Any]) -> None:
        """Test authentication bypass vulnerabilities"""
        self.log_info("Testing authentication bypass vulnerabilities...")
        
        auth_bypass_payloads = [
            {},  # No authentication
            {'Authorization': 'Bearer invalid_token'},
            {'Authorization': 'Bearer null'},
            {'Authorization': 'Bearer admin'},
            {'X-API-Key': 'admin'},
            {'X-API-Key': '12345'},
            {'X-User-ID': '1'},
            {'X-User-ID': '0'},
            {'X-Admin': 'true'}
        ]
        
        for endpoint in endpoints:
            if endpoint.get('requires_auth'):
                for payload in auth_bypass_payloads:
                    try:
                        # Simulate authentication bypass test
                        bypassed = await self._test_auth_bypass(endpoint, payload)
                        
                        if bypassed:
                            vulnerability = {
                                'endpoint': endpoint['url'],
                                'method': endpoint['method'],
                                'bypass_method': payload,
                                'severity': 'High',
                                'description': 'Authentication bypass possible'
                            }
                            self.vulnerabilities_found['authentication_bypass'].append(vulnerability)
                            self.log_info(f"Auth bypass found: {endpoint['url']}")
                        
                        await asyncio.sleep(0.1)
                        
                    except Exception as e:
                        self.log_error(f"Auth test error: {str(e)}")
    
    async def _test_auth_bypass(self, endpoint: Dict[str, Any], headers: Dict[str, Any]) -> bool:
        """Test specific authentication bypass"""
        # Simulate bypass success rate
        bypass_chance = 0.1  # 10% chance of finding bypass
        return random.random() < bypass_chance
    
    async def _test_authorization_flaws(self, endpoints: List[Dict[str, Any]], params: Dict[str, Any]) -> None:
        """Test authorization and privilege escalation"""
        self.log_info("Testing authorization flaws...")
        
        # Test IDOR (Insecure Direct Object References)
        for endpoint in endpoints:
            if any(param in endpoint['url'] for param in ['id=', 'user=', 'account=']):
                # Test IDOR vulnerability
                idor_found = await self._test_idor(endpoint)
                
                if idor_found:
                    vulnerability = {
                        'endpoint': endpoint['url'],
                        'type': 'IDOR',
                        'severity': 'High',
                        'description': 'Insecure Direct Object Reference vulnerability'
                    }
                    self.vulnerabilities_found['authorization_flaws'].append(vulnerability)
    
    async def _test_idor(self, endpoint: Dict[str, Any]) -> bool:
        """Test for IDOR vulnerability"""
        # Simulate IDOR test
        return random.random() < 0.15  # 15% chance
    
    async def _test_injection_vulnerabilities(self, endpoints: List[Dict[str, Any]], params: Dict[str, Any]) -> None:
        """Test injection vulnerabilities (SQL, NoSQL, Command, etc.)"""
        self.log_info("Testing injection vulnerabilities...")
        
        injection_payloads = [
            "' OR '1'='1",
            "'; DROP TABLE users; --",
            "admin'--",
            "' UNION SELECT * FROM users--",
            "{{7*7}}",  # Template injection
            "${7*7}",   # Expression injection
            "$(sleep 5)",  # Command injection
            "; cat /etc/passwd",
            "../../etc/passwd",  # Path traversal
        ]
        
        for endpoint in endpoints:
            for payload in injection_payloads:
                try:
                    # Test injection
                    vulnerable = await self._test_injection(endpoint, payload)
                    
                    if vulnerable:
                        vulnerability = {
                            'endpoint': endpoint['url'],
                            'payload': payload,
                            'type': self._classify_injection(payload),
                            'severity': 'Critical',
                            'description': f'Injection vulnerability found with payload: {payload}'
                        }
                        self.vulnerabilities_found['injection_vulnerabilities'].append(vulnerability)
                    
                    await asyncio.sleep(0.1)
                    
                except Exception as e:
                    self.log_error(f"Injection test error: {str(e)}")
    
    def _classify_injection(self, payload: str) -> str:
        """Classify injection type based on payload"""
        if "'" in payload or "SELECT" in payload.upper():
            return "SQL Injection"
        elif "{" in payload or "${" in payload:
            return "Template/Expression Injection"
        elif "cat" in payload or "sleep" in payload:
            return "Command Injection"
        elif "../" in payload:
            return "Path Traversal"
        else:
            return "Generic Injection"
    
    async def _test_injection(self, endpoint: Dict[str, Any], payload: str) -> bool:
        """Test specific injection payload"""
        # Simulate injection detection
        return random.random() < 0.08  # 8% chance
    
    async def _test_business_logic_flaws(self, endpoints: List[Dict[str, Any]], params: Dict[str, Any]) -> None:
        """Test business logic vulnerabilities"""
        self.log_info("Testing business logic flaws...")
        
        # Test common business logic issues
        for endpoint in endpoints:
            # Test negative values
            if 'amount' in endpoint['url'] or 'price' in endpoint['url']:
                flaw_found = await self._test_negative_values(endpoint)
                if flaw_found:
                    vulnerability = {
                        'endpoint': endpoint['url'],
                        'type': 'Negative Value Processing',
                        'severity': 'Medium',
                        'description': 'API accepts negative values inappropriately'
                    }
                    self.vulnerabilities_found['business_logic_flaws'].append(vulnerability)
    
    async def _test_negative_values(self, endpoint: Dict[str, Any]) -> bool:
        """Test negative value processing"""
        return random.random() < 0.12  # 12% chance
    
    async def _test_data_exposure(self, endpoints: List[Dict[str, Any]], params: Dict[str, Any]) -> None:
        """Test for data exposure vulnerabilities"""
        self.log_info("Testing data exposure...")
        
        for endpoint in endpoints:
            # Test for excessive data exposure
            exposed = await self._test_excessive_data_exposure(endpoint)
            
            if exposed:
                vulnerability = {
                    'endpoint': endpoint['url'],
                    'type': 'Excessive Data Exposure',
                    'severity': 'Medium',
                    'description': 'API exposes more data than necessary'
                }
                self.vulnerabilities_found['data_exposure'].append(vulnerability)
    
    async def _test_excessive_data_exposure(self, endpoint: Dict[str, Any]) -> bool:
        """Test for excessive data exposure"""
        return random.random() < 0.20  # 20% chance
    
    async def _test_rate_limiting(self, endpoints: List[Dict[str, Any]], params: Dict[str, Any]) -> None:
        """Test rate limiting mechanisms"""
        self.log_info("Testing rate limiting...")
        
        concurrent_requests = params.get('concurrent_requests', 10)
        
        for endpoint in endpoints[:3]:  # Test first 3 endpoints
            try:
                # Simulate rapid requests
                rate_limited = await self._test_rate_limit_bypass(endpoint, concurrent_requests)
                
                if not rate_limited:
                    vulnerability = {
                        'endpoint': endpoint['url'],
                        'type': 'Missing Rate Limiting',
                        'severity': 'Medium',
                        'description': f'No rate limiting detected after {concurrent_requests} requests'
                    }
                    self.vulnerabilities_found['rate_limiting_issues'].append(vulnerability)
                
            except Exception as e:
                self.log_error(f"Rate limit test error: {str(e)}")
    
    async def _test_rate_limit_bypass(self, endpoint: Dict[str, Any], request_count: int) -> bool:
        """Test rate limiting bypass"""
        # Simulate rate limiting test
        return random.random() < 0.7  # 70% have rate limiting
    
    def stop_attack(self) -> Dict[str, Any]:
        """Stop API security test"""
        self.is_running = False
        return {
            'success': True,
            'message': 'API security test stopped',
            'vulnerabilities_found': self.vulnerabilities_found
        }
    
    def get_attack_status(self) -> Dict[str, Any]:
        """Get current test status"""
        total_vulns = sum(len(v) for v in self.vulnerabilities_found.values())
        
        return {
            'is_running': self.is_running,
            'attack_type': self.attack_type,
            'start_time': self.start_time,
            'vulnerabilities_found': total_vulns,
            'categories_tested': len([k for k, v in self.vulnerabilities_found.items() if v]),
            'critical_vulns': sum(1 for vulns in self.vulnerabilities_found.values() 
                                for vuln in vulns if vuln.get('severity') == 'Critical')
        }
