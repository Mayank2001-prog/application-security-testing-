#!/usr/bin/env python3
"""
Authentication Protection Testing Module
Tests various authentication security measures and bypass techniques
"""

import asyncio
import aiohttp
import time
import random
import json
from typing import Dict, List, Any, Optional
from urllib.parse import urljoin
import requests
from requests.sessions import Session
from .base_attack import BaseAttack

class AuthProtectionTest(BaseAttack):
    """Test authentication protection mechanisms and bypass techniques"""
    
    def __init__(self):
        super().__init__()
        self.category = "Authentication Security"
        
        # Test statistics
        self.lockout_tests = 0
        self.lockout_bypassed = 0
        self.captcha_triggered = 0
        self.captcha_bypassed = 0
        self.rate_limits_hit = 0
        self.rate_limits_bypassed = 0
        self.successful_bypasses = []
        
        # Protection mechanisms detected
        self.protections_detected = {
            'account_lockout': False,
            'captcha': False,
            'rate_limiting': False,
            'ip_blocking': False,
            'progressive_delay': False,
            'two_factor_auth': False,
            'session_timeout': False
        }
        
        # Bypass techniques
        self.bypass_techniques = {
            'session_rotation': True,
            'ip_rotation': False,  # Would need proxy list
            'user_agent_rotation': True,
            'delay_randomization': True,
            'header_spoofing': True,
            'cookie_manipulation': True
        }
    
    def get_name(self) -> str:
        """Return the name of the attack"""
        return "Authentication Protection Test"
    
    def get_description(self) -> str:
        """Return the description of the attack"""
        return "Test auth lockout, CAPTCHA, rate limiting, and bypass techniques"
    
    def get_parameters(self) -> Dict[str, Any]:
        """Define test parameters"""
        return [
            {
                "name": "test_username",
                "type": "string",
                "description": "Username to test protection mechanisms",
                "default": "testuser"
            },
            {
                "name": "wrong_password",
                "type": "string",
                "description": "Wrong password to trigger protection",
                "default": "wrongpassword"
            },
            {
                "name": "lockout_threshold",
                "type": "int",
                "description": "Expected lockout threshold (attempts before lockout)",
                "min": 1,
                "max": 20,
                "default": 3
            },
            {
                "name": "test_captcha_bypass",
                "type": "bool",
                "description": "Test CAPTCHA bypass techniques",
                "default": True
            },
            {
                "name": "test_rate_limiting",
                "type": "bool",
                "description": "Test rate limiting bypass",
                "default": True
            },
            {
                "name": "test_session_fixation",
                "type": "bool",
                "description": "Test session fixation vulnerabilities",
                "default": True
            },
            {
                "name": "test_concurrent_sessions",
                "type": "bool",
                "description": "Test concurrent session limits",
                "default": True
            },
            {
                "name": "bypass_attempts",
                "type": "int",
                "description": "Number of bypass attempts per technique",
                "min": 1,
                "max": 50,
                "default": 10
            },
            {
                "name": "delay_between_tests",
                "type": "float",
                "description": "Delay between test attempts (seconds)",
                "min": 0.1,
                "max": 10.0,
                "default": 2.0
            },
            {
                "name": "login_endpoint",
                "type": "string",
                "description": "Login endpoint path",
                "default": "/login"
            },
            {
                "name": "username_field",
                "type": "string",
                "description": "Username field name",
                "default": "username"
            },
            {
                "name": "password_field",
                "type": "string",
                "description": "Password field name",
                "default": "password"
            }
        ]
    
    def _create_test_session(self, custom_headers: Optional[Dict] = None) -> Session:
        """Create a test session with custom headers"""
        session = requests.Session()
        
        # Base headers
        headers = {
            'User-Agent': self._get_random_user_agent(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
        }
        
        # Add custom headers if provided
        if custom_headers:
            headers.update(custom_headers)
            
        session.headers.update(headers)
        return session
    
    def _get_random_user_agent(self) -> str:
        """Get random user agent for rotation"""
        user_agents = [
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:89.0) Gecko/20100101 Firefox/89.0",
            "Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Mobile/15E148 Safari/604.1",
            "Mozilla/5.0 (Android 11; Mobile; rv:89.0) Gecko/89.0 Firefox/89.0"
        ]
        return random.choice(user_agents)
    
    async def _test_account_lockout(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Test account lockout mechanism"""
        self.log("Testing account lockout mechanism...")
        
        login_url = f"http://{target['host']}:{target['port']}{params['login_endpoint']}"
        username = params['test_username']
        wrong_password = params['wrong_password']
        lockout_threshold = params['lockout_threshold']
        
        lockout_result = {
            'lockout_triggered': False,
            'attempts_before_lockout': 0,
            'lockout_duration': None,
            'bypass_successful': False,
            'bypass_techniques_used': []
        }
        
        session = self._create_test_session()
        
        # Test normal lockout
        for attempt in range(1, lockout_threshold + 5):  # Try a few extra to be sure
            try:
                login_data = {
                    params['username_field']: username,
                    params['password_field']: wrong_password
                }
                
                response = session.post(login_url, data=login_data, timeout=10)
                response_text = response.text.lower()
                
                # Check for lockout indicators
                lockout_indicators = [
                    'locked', 'blocked', 'suspended', 'disabled', 'too many attempts',
                    'account locked', 'temporarily disabled', 'rate limited',
                    'maximum attempts exceeded', 'please try again later'
                ]
                
                if any(indicator in response_text for indicator in lockout_indicators):
                    lockout_result['lockout_triggered'] = True
                    lockout_result['attempts_before_lockout'] = attempt
                    self.protections_detected['account_lockout'] = True
                    self.lockout_tests += 1
                    self.log(f"Account lockout triggered after {attempt} attempts")
                    break
                    
                await asyncio.sleep(params['delay_between_tests'])
                
            except Exception as e:
                self.log(f"Error during lockout test: {str(e)}")
                break
        
        # If lockout was triggered, test bypass techniques
        if lockout_result['lockout_triggered']:
            bypass_result = await self._test_lockout_bypass(target, params, username, wrong_password)
            lockout_result.update(bypass_result)
        
        return lockout_result
    
    async def _test_lockout_bypass(self, target: Dict[str, Any], params: Dict[str, Any], 
                                 username: str, password: str) -> Dict[str, Any]:
        """Test various lockout bypass techniques"""
        self.log("Testing lockout bypass techniques...")
        
        login_url = f"http://{target['host']}:{target['port']}{params['login_endpoint']}"
        bypass_result = {
            'bypass_successful': False,
            'bypass_techniques_used': [],
            'successful_techniques': []
        }
        
        # Technique 1: Session rotation
        if self.bypass_techniques['session_rotation']:
            self.log("Testing session rotation bypass...")
            try:
                new_session = self._create_test_session()
                login_data = {
                    params['username_field']: username,
                    params['password_field']: password
                }
                
                response = new_session.post(login_url, data=login_data, timeout=10)
                if not self._is_lockout_response(response.text):
                    bypass_result['bypass_successful'] = True
                    bypass_result['successful_techniques'].append('session_rotation')
                    self.lockout_bypassed += 1
                    self.log("Session rotation bypass successful!")
                
                bypass_result['bypass_techniques_used'].append('session_rotation')
                new_session.close()
                
            except Exception as e:
                self.log(f"Session rotation bypass failed: {str(e)}")
        
        # Technique 2: User-Agent rotation
        if self.bypass_techniques['user_agent_rotation']:
            self.log("Testing User-Agent rotation bypass...")
            try:
                custom_headers = {'User-Agent': self._get_random_user_agent()}
                ua_session = self._create_test_session(custom_headers)
                
                login_data = {
                    params['username_field']: username,
                    params['password_field']: password
                }
                
                response = ua_session.post(login_url, data=login_data, timeout=10)
                if not self._is_lockout_response(response.text):
                    bypass_result['bypass_successful'] = True
                    bypass_result['successful_techniques'].append('user_agent_rotation')
                    self.lockout_bypassed += 1
                    self.log("User-Agent rotation bypass successful!")
                
                bypass_result['bypass_techniques_used'].append('user_agent_rotation')
                ua_session.close()
                
            except Exception as e:
                self.log(f"User-Agent rotation bypass failed: {str(e)}")
        
        # Technique 3: Header spoofing (X-Forwarded-For, X-Real-IP)
        if self.bypass_techniques['header_spoofing']:
            self.log("Testing header spoofing bypass...")
            try:
                spoofed_headers = {
                    'X-Forwarded-For': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}",
                    'X-Real-IP': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}",
                    'X-Originating-IP': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}",
                    'X-Remote-IP': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}",
                    'X-Client-IP': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}"
                }
                
                spoof_session = self._create_test_session(spoofed_headers)
                login_data = {
                    params['username_field']: username,
                    params['password_field']: password
                }
                
                response = spoof_session.post(login_url, data=login_data, timeout=10)
                if not self._is_lockout_response(response.text):
                    bypass_result['bypass_successful'] = True
                    bypass_result['successful_techniques'].append('header_spoofing')
                    self.lockout_bypassed += 1
                    self.log("Header spoofing bypass successful!")
                
                bypass_result['bypass_techniques_used'].append('header_spoofing')
                spoof_session.close()
                
            except Exception as e:
                self.log(f"Header spoofing bypass failed: {str(e)}")
        
        return bypass_result
    
    def _is_lockout_response(self, response_text: str) -> bool:
        """Check if response indicates account lockout"""
        lockout_indicators = [
            'locked', 'blocked', 'suspended', 'disabled', 'too many attempts',
            'account locked', 'temporarily disabled', 'rate limited',
            'maximum attempts exceeded', 'please try again later'
        ]
        return any(indicator in response_text.lower() for indicator in lockout_indicators)
    
    async def _test_captcha_protection(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Test CAPTCHA protection mechanism"""
        self.log("Testing CAPTCHA protection...")
        
        captcha_result = {
            'captcha_triggered': False,
            'trigger_threshold': None,
            'captcha_type': None,
            'bypass_attempted': False,
            'bypass_successful': False
        }
        
        login_url = f"http://{target['host']}:{target['port']}{params['login_endpoint']}"
        username = params['test_username']
        wrong_password = params['wrong_password']
        
        session = self._create_test_session()
        
        # Make multiple failed attempts to trigger CAPTCHA
        for attempt in range(1, 10):
            try:
                login_data = {
                    params['username_field']: username,
                    params['password_field']: wrong_password
                }
                
                response = session.post(login_url, data=login_data, timeout=10)
                response_text = response.text.lower()
                
                # Check for CAPTCHA indicators
                captcha_indicators = [
                    'captcha', 'recaptcha', 'verification', 'prove you are human',
                    'security check', 'image verification', 'solve the puzzle',
                    'anti-robot', 'human verification'
                ]
                
                if any(indicator in response_text for indicator in captcha_indicators):
                    captcha_result['captcha_triggered'] = True
                    captcha_result['trigger_threshold'] = attempt
                    self.protections_detected['captcha'] = True
                    self.captcha_triggered += 1
                    
                    # Detect CAPTCHA type
                    if 'recaptcha' in response_text:
                        captcha_result['captcha_type'] = 'reCAPTCHA'
                    elif 'image' in response_text:
                        captcha_result['captcha_type'] = 'Image CAPTCHA'
                    else:
                        captcha_result['captcha_type'] = 'Unknown'
                    
                    self.log(f"CAPTCHA triggered after {attempt} attempts (Type: {captcha_result['captcha_type']})")
                    
                    # Test CAPTCHA bypass if enabled
                    if params['test_captcha_bypass']:
                        bypass_result = await self._test_captcha_bypass(target, params, response)
                        captcha_result.update(bypass_result)
                    
                    break
                    
                await asyncio.sleep(params['delay_between_tests'])
                
            except Exception as e:
                self.log(f"Error during CAPTCHA test: {str(e)}")
                break
        
        session.close()
        return captcha_result
    
    async def _test_captcha_bypass(self, target: Dict[str, Any], params: Dict[str, Any], 
                                 captcha_response) -> Dict[str, Any]:
        """Test CAPTCHA bypass techniques"""
        self.log("Testing CAPTCHA bypass techniques...")
        
        bypass_result = {
            'bypass_attempted': True,
            'bypass_successful': False,
            'bypass_techniques': []
        }
        
        # Technique 1: Session reset
        try:
            new_session = self._create_test_session()
            login_url = f"http://{target['host']}:{target['port']}{params['login_endpoint']}"
            
            # Try login with new session (might not have CAPTCHA)
            login_data = {
                params['username_field']: params['test_username'],
                params['password_field']: params['wrong_password']
            }
            
            response = new_session.post(login_url, data=login_data, timeout=10)
            if 'captcha' not in response.text.lower():
                bypass_result['bypass_successful'] = True
                bypass_result['bypass_techniques'].append('session_reset')
                self.captcha_bypassed += 1
                self.log("CAPTCHA bypass successful via session reset!")
            
            new_session.close()
            
        except Exception as e:
            self.log(f"CAPTCHA bypass failed: {str(e)}")
        
        return bypass_result
    
    async def _test_rate_limiting(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Test rate limiting protection"""
        self.log("Testing rate limiting protection...")
        
        rate_limit_result = {
            'rate_limiting_detected': False,
            'requests_before_limit': 0,
            'limit_duration': None,
            'bypass_successful': False
        }
        
        login_url = f"http://{target['host']}:{target['port']}{params['login_endpoint']}"
        session = self._create_test_session()
        
        # Rapid fire requests to trigger rate limiting
        start_time = time.time()
        for request_num in range(1, 50):  # Try up to 50 rapid requests
            try:
                response = session.get(login_url, timeout=5)
                
                # Check for rate limiting indicators
                if (response.status_code == 429 or 
                    response.status_code == 503 or
                    'rate limit' in response.text.lower() or
                    'too many requests' in response.text.lower()):
                    
                    rate_limit_result['rate_limiting_detected'] = True
                    rate_limit_result['requests_before_limit'] = request_num
                    self.protections_detected['rate_limiting'] = True
                    self.rate_limits_hit += 1
                    
                    self.log(f"Rate limiting triggered after {request_num} requests")
                    
                    # Test bypass
                    if params['test_rate_limiting']:
                        bypass_success = await self._test_rate_limit_bypass(target, params)
                        rate_limit_result['bypass_successful'] = bypass_success
                    
                    break
                    
                # Small delay to avoid overwhelming
                await asyncio.sleep(0.1)
                
            except Exception as e:
                self.log(f"Error during rate limit test: {str(e)}")
                break
        
        session.close()
        return rate_limit_result
    
    async def _test_rate_limit_bypass(self, target: Dict[str, Any], params: Dict[str, Any]) -> bool:
        """Test rate limiting bypass"""
        self.log("Testing rate limiting bypass...")
        
        # Technique: New session with different headers
        try:
            bypass_session = self._create_test_session({
                'User-Agent': self._get_random_user_agent(),
                'X-Forwarded-For': f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}"
            })
            
            login_url = f"http://{target['host']}:{target['port']}{params['login_endpoint']}"
            response = bypass_session.get(login_url, timeout=5)
            
            if (response.status_code != 429 and 
                response.status_code != 503 and
                'rate limit' not in response.text.lower()):
                
                self.rate_limits_bypassed += 1
                self.log("Rate limiting bypass successful!")
                bypass_session.close()
                return True
            
            bypass_session.close()
            
        except Exception as e:
            self.log(f"Rate limit bypass failed: {str(e)}")
        
        return False
    
    def _execute_attack(self) -> None:
        """Execute the actual attack logic"""
        import asyncio
        asyncio.run(self.execute(self.target, self.params))
    
    async def execute(self, target: Dict[str, Any], params: Dict[str, Any]) -> None:
        """Execute authentication protection tests"""
        try:
            self.running = True
            self.start_time = time.time()
            
            self.log("Starting comprehensive authentication protection tests...")
            
            test_results = {
                'lockout_test': None,
                'captcha_test': None,
                'rate_limit_test': None,
                'protections_detected': self.protections_detected.copy(),
                'bypass_summary': {
                    'lockout_bypassed': 0,
                    'captcha_bypassed': 0,
                    'rate_limits_bypassed': 0
                }
            }
            
            # Test 1: Account Lockout
            if self.running:
                test_results['lockout_test'] = await self._test_account_lockout(target, params)
                await asyncio.sleep(2)  # Brief pause between tests
            
            # Test 2: CAPTCHA Protection
            if self.running and params.get('test_captcha_bypass', True):
                test_results['captcha_test'] = await self._test_captcha_protection(target, params)
                await asyncio.sleep(2)
            
            # Test 3: Rate Limiting
            if self.running and params.get('test_rate_limiting', True):
                test_results['rate_limit_test'] = await self._test_rate_limiting(target, params)
            
            # Update bypass summary
            test_results['bypass_summary'] = {
                'lockout_bypassed': self.lockout_bypassed,
                'captcha_bypassed': self.captcha_bypassed,
                'rate_limits_bypassed': self.rate_limits_bypassed
            }
            
            # Final statistics
            duration = time.time() - self.start_time
            final_stats = {
                'test_duration': duration,
                'protections_detected': self.protections_detected,
                'bypass_summary': test_results['bypass_summary'],
                'security_score': self._calculate_security_score(),
                'recommendations': self._generate_recommendations()
            }
            
            await self.update_progress(final_stats)
            self.log(f"Authentication protection tests completed in {duration:.2f} seconds")
            
        except Exception as e:
            self.log(f"Authentication protection test failed: {str(e)}")
            raise
        finally:
            self.running = False
    
    def _calculate_security_score(self) -> int:
        """Calculate security score based on protections detected"""
        score = 0
        
        # Points for each protection mechanism
        if self.protections_detected['account_lockout']:
            score += 20
        if self.protections_detected['captcha']:
            score += 15
        if self.protections_detected['rate_limiting']:
            score += 15
        if self.protections_detected['ip_blocking']:
            score += 20
        if self.protections_detected['two_factor_auth']:
            score += 30
        
        # Deduct points for successful bypasses
        score -= (self.lockout_bypassed * 5)
        score -= (self.captcha_bypassed * 3)
        score -= (self.rate_limits_bypassed * 3)
        
        return max(0, min(100, score))
    
    def _generate_recommendations(self) -> List[str]:
        """Generate security recommendations"""
        recommendations = []
        
        if not self.protections_detected['account_lockout']:
            recommendations.append("Implement account lockout after multiple failed login attempts")
        elif self.lockout_bypassed > 0:
            recommendations.append("Strengthen account lockout mechanism - current implementation can be bypassed")
        
        if not self.protections_detected['captcha']:
            recommendations.append("Implement CAPTCHA after failed login attempts")
        elif self.captcha_bypassed > 0:
            recommendations.append("Improve CAPTCHA implementation - current version can be bypassed")
        
        if not self.protections_detected['rate_limiting']:
            recommendations.append("Implement rate limiting to prevent rapid login attempts")
        elif self.rate_limits_bypassed > 0:
            recommendations.append("Enhance rate limiting - current implementation can be bypassed")
        
        if not self.protections_detected['two_factor_auth']:
            recommendations.append("Implement two-factor authentication for enhanced security")
        
        return recommendations
    
    def stop(self) -> None:
        """Stop the tests"""
        self.running = False
        self.log("Authentication protection tests stopped")
    
    def get_results(self) -> Dict[str, Any]:
        """Get test results"""
        return {
            'protections_detected': self.protections_detected,
            'lockout_tests': self.lockout_tests,
            'lockout_bypassed': self.lockout_bypassed,
            'captcha_triggered': self.captcha_triggered,
            'captcha_bypassed': self.captcha_bypassed,
            'rate_limits_hit': self.rate_limits_hit,
            'rate_limits_bypassed': self.rate_limits_bypassed,
            'security_score': self._calculate_security_score(),
            'recommendations': self._generate_recommendations(),
            'test_duration': time.time() - self.start_time if self.start_time else 0
        }
