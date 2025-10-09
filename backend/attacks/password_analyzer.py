#!/usr/bin/env python3
"""
Password Security Analyzer Module
Comprehensive password strength testing and security analysis
"""

import asyncio
import time
import json
import random
import string
import hashlib
import re
from typing import Dict, List, Any, Optional
import requests
from attacks.base_attack import BaseAttack

class PasswordAnalyzer(BaseAttack):
    """Password Security Analysis Framework"""
    
    def __init__(self):
        super().__init__()
        self.attack_type = "Password Security Analyzer"
        self.description = "Comprehensive password strength testing and security analysis"
        self.severity = "Medium"
        self.category = "Password Security"
    
    def get_name(self) -> str:
        """Return the name of the attack"""
        return self.attack_type
    
    def get_description(self) -> str:
        """Return the description of the attack"""
        return self.description
    
    def _execute_attack(self) -> None:
        """Execute the actual attack logic"""
        try:
            # Run the password analysis
            asyncio.run(self.execute_attack())
            
            # Update stats
            self._update_stats()
            
            # Mark as completed
            self.is_running = False
            self.stats['end_time'] = time.time()
            
        except Exception as e:
            self._add_error(str(e))
            self.is_running = False
        
        # Password analysis results
        self.analysis_results = {
            'weak_passwords': [],
            'common_passwords': [],
            'policy_violations': [],
            'security_recommendations': []
        }
        
        # Common password lists
        self.common_passwords = self._load_common_passwords()
        self.weak_patterns = self._load_weak_patterns()
    
    def get_parameters(self) -> List[Dict[str, Any]]:
        """Get attack parameters"""
        return [
            {
                'name': 'password_list',
                'type': 'textarea',
                'label': 'Password List',
                'description': 'List of passwords to analyze (one per line)',
                'required': True,
                'default': ''
            },
            {
                'name': 'password_file',
                'type': 'file',
                'label': 'Password File',
                'description': 'Upload a file containing passwords to analyze',
                'required': False,
                'default': ''
            },
            {
                'name': 'analysis_type',
                'type': 'multiselect',
                'label': 'Analysis Types',
                'description': 'Types of analysis to perform',
                'required': True,
                'options': [
                    {'value': 'strength', 'label': 'Password Strength Analysis'},
                    {'value': 'common', 'label': 'Common Password Detection'},
                    {'value': 'policy', 'label': 'Password Policy Compliance'},
                    {'value': 'entropy', 'label': 'Entropy Analysis'},
                    {'value': 'patterns', 'label': 'Pattern Analysis'},
                    {'value': 'dictionary', 'label': 'Dictionary Attack Simulation'}
                ],
                'default': ['strength', 'common', 'policy']
            },
            {
                'name': 'password_policy',
                'type': 'object',
                'label': 'Password Policy',
                'description': 'Password policy requirements to check against',
                'required': False,
                'default': {
                    'min_length': 8,
                    'max_length': 128,
                    'require_uppercase': True,
                    'require_lowercase': True,
                    'require_numbers': True,
                    'require_special_chars': True,
                    'min_special_chars': 1,
                    'forbid_common_words': True,
                    'forbid_personal_info': True
                }
            },
            {
                'name': 'entropy_threshold',
                'type': 'number',
                'label': 'Entropy Threshold',
                'description': 'Minimum entropy threshold for strong passwords',
                'required': False,
                'default': 60
            },
            {
                'name': 'brute_force_simulation',
                'type': 'boolean',
                'label': 'Brute Force Simulation',
                'description': 'Simulate brute force attack on weak passwords',
                'required': False,
                'default': True
            }
        ]
    
    async def execute_attack(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute password security analysis"""
        try:
            self.is_running = True
            self.start_time = time.time()
            
            # Get passwords to analyze
            passwords = await self._get_passwords_to_analyze(params)
            analysis_types = params.get('analysis_type', ['strength', 'common', 'policy'])
            password_policy = params.get('password_policy', {})
            entropy_threshold = params.get('entropy_threshold', 60)
            
            self.log_info(f"Starting password analysis for {len(passwords)} passwords")
            
            # Perform analysis based on selected types
            results = {}
            
            if 'strength' in analysis_types:
                results['strength_analysis'] = await self._analyze_password_strength(passwords, entropy_threshold)
            
            if 'common' in analysis_types:
                results['common_password_analysis'] = await self._analyze_common_passwords(passwords)
            
            if 'policy' in analysis_types:
                results['policy_analysis'] = await self._analyze_password_policy(passwords, password_policy)
            
            if 'entropy' in analysis_types:
                results['entropy_analysis'] = await self._analyze_entropy(passwords)
            
            if 'patterns' in analysis_types:
                results['pattern_analysis'] = await self._analyze_patterns(passwords)
            
            if 'dictionary' in analysis_types:
                results['dictionary_analysis'] = await self._analyze_dictionary_attacks(passwords)
            
            # Brute force simulation
            if params.get('brute_force_simulation', True):
                results['brute_force_simulation'] = await self._simulate_brute_force(passwords)
            
            self.is_running = False
            
            return {
                'success': True,
                'analysis_results': self.analysis_results,
                'detailed_results': results,
                'passwords_analyzed': len(passwords),
                'summary': self._generate_summary()
            }
            
        except Exception as e:
            self.log_error(f"Password analysis failed: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    async def _get_passwords_to_analyze(self, params: Dict[str, Any]) -> List[str]:
        """Get passwords to analyze from various sources"""
        passwords = []
        
        # From password list textarea
        password_list = params.get('password_list', '')
        if password_list:
            passwords.extend([p.strip() for p in password_list.split('\n') if p.strip()])
        
        # From password file
        password_file = params.get('password_file', '')
        if password_file and password_file.strip():
            try:
                with open(password_file, 'r', encoding='utf-8') as f:
                    file_passwords = [line.strip() for line in f.readlines() if line.strip()]
                    passwords.extend(file_passwords)
            except Exception as e:
                self.log_error(f"Error reading password file: {e}")
        
        # If no passwords provided, use sample passwords for demonstration
        if not passwords:
            passwords = [
                "password123",
                "admin",
                "123456",
                "MySecureP@ssw0rd!",
                "qwerty",
                "Password1",
                "welcome123",
                "StrongP@ssw0rd2024!",
                "12345678",
                "password"
            ]
        
        return passwords
    
    async def _analyze_password_strength(self, passwords: List[str], entropy_threshold: int) -> Dict[str, Any]:
        """Analyze password strength"""
        strength_results = []
        
        for password in passwords:
            strength_score = self._calculate_strength_score(password)
            entropy = self._calculate_entropy(password)
            
            strength_level = self._get_strength_level(strength_score, entropy, entropy_threshold)
            
            result = {
                'password': password,
                'strength_score': strength_score,
                'entropy': entropy,
                'strength_level': strength_level,
                'length': len(password),
                'has_uppercase': bool(re.search(r'[A-Z]', password)),
                'has_lowercase': bool(re.search(r'[a-z]', password)),
                'has_numbers': bool(re.search(r'\d', password)),
                'has_special_chars': bool(re.search(r'[!@#$%^&*(),.?":{}|<>]', password)),
                'is_common': password.lower() in self.common_passwords
            }
            
            strength_results.append(result)
            
            if strength_level in ['Very Weak', 'Weak']:
                self.analysis_results['weak_passwords'].append({
                    'password': password,
                    'reason': f"Strength score: {strength_score}, Entropy: {entropy:.2f}"
                })
        
        return {
            'results': strength_results,
            'weak_count': len([r for r in strength_results if r['strength_level'] in ['Very Weak', 'Weak']]),
            'strong_count': len([r for r in strength_results if r['strength_level'] in ['Strong', 'Very Strong']])
        }
    
    async def _analyze_common_passwords(self, passwords: List[str]) -> Dict[str, Any]:
        """Analyze for common passwords"""
        common_results = []
        
        for password in passwords:
            is_common = password.lower() in self.common_passwords
            common_rank = self.common_passwords.get(password.lower(), 0)
            
            result = {
                'password': password,
                'is_common': is_common,
                'common_rank': common_rank if is_common else None,
                'risk_level': 'High' if is_common else 'Low'
            }
            
            common_results.append(result)
            
            if is_common:
                self.analysis_results['common_passwords'].append({
                    'password': password,
                    'rank': common_rank,
                    'risk': 'High'
                })
        
        return {
            'results': common_results,
            'common_count': len([r for r in common_results if r['is_common']]),
            'unique_count': len([r for r in common_results if not r['is_common']])
        }
    
    async def _analyze_password_policy(self, passwords: List[str], policy: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze password policy compliance"""
        policy_results = []
        
        for password in passwords:
            violations = []
            
            # Check minimum length
            if len(password) < policy.get('min_length', 8):
                violations.append(f"Password too short (minimum {policy.get('min_length', 8)} characters)")
            
            # Check maximum length
            if len(password) > policy.get('max_length', 128):
                violations.append(f"Password too long (maximum {policy.get('max_length', 128)} characters)")
            
            # Check uppercase requirement
            if policy.get('require_uppercase', True) and not re.search(r'[A-Z]', password):
                violations.append("Password must contain uppercase letters")
            
            # Check lowercase requirement
            if policy.get('require_lowercase', True) and not re.search(r'[a-z]', password):
                violations.append("Password must contain lowercase letters")
            
            # Check numbers requirement
            if policy.get('require_numbers', True) and not re.search(r'\d', password):
                violations.append("Password must contain numbers")
            
            # Check special characters requirement
            special_chars = len(re.findall(r'[!@#$%^&*(),.?":{}|<>]', password))
            if policy.get('require_special_chars', True) and special_chars < policy.get('min_special_chars', 1):
                violations.append(f"Password must contain at least {policy.get('min_special_chars', 1)} special characters")
            
            # Check for common words
            if policy.get('forbid_common_words', True):
                for word in ['password', 'admin', 'user', 'login', 'welcome']:
                    if word.lower() in password.lower():
                        violations.append(f"Password contains common word: {word}")
            
            result = {
                'password': password,
                'violations': violations,
                'compliant': len(violations) == 0,
                'violation_count': len(violations)
            }
            
            policy_results.append(result)
            
            if violations:
                self.analysis_results['policy_violations'].append({
                    'password': password,
                    'violations': violations
                })
        
        return {
            'results': policy_results,
            'compliant_count': len([r for r in policy_results if r['compliant']]),
            'violation_count': len([r for r in policy_results if not r['compliant']])
        }
    
    async def _analyze_entropy(self, passwords: List[str]) -> Dict[str, Any]:
        """Analyze password entropy"""
        entropy_results = []
        
        for password in passwords:
            entropy = self._calculate_entropy(password)
            
            # Calculate character set size
            char_sets = 0
            if re.search(r'[a-z]', password):
                char_sets += 26
            if re.search(r'[A-Z]', password):
                char_sets += 26
            if re.search(r'\d', password):
                char_sets += 10
            if re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
                char_sets += 32
            
            result = {
                'password': password,
                'entropy': entropy,
                'character_sets': char_sets,
                'entropy_per_bit': entropy / len(password) if len(password) > 0 else 0,
                'bits_of_entropy': entropy
            }
            
            entropy_results.append(result)
        
        return {
            'results': entropy_results,
            'average_entropy': sum(r['entropy'] for r in entropy_results) / len(entropy_results),
            'max_entropy': max(r['entropy'] for r in entropy_results),
            'min_entropy': min(r['entropy'] for r in entropy_results)
        }
    
    async def _analyze_patterns(self, passwords: List[str]) -> Dict[str, Any]:
        """Analyze password patterns"""
        pattern_results = []
        
        for password in passwords:
            patterns = []
            
            # Check for sequential patterns
            if self._has_sequential_pattern(password):
                patterns.append("Sequential characters")
            
            # Check for keyboard patterns
            if self._has_keyboard_pattern(password):
                patterns.append("Keyboard pattern")
            
            # Check for repeated characters
            if self._has_repeated_chars(password):
                patterns.append("Repeated characters")
            
            # Check for common substitutions
            if self._has_common_substitutions(password):
                patterns.append("Common character substitutions")
            
            # Check for date patterns
            if self._has_date_pattern(password):
                patterns.append("Date pattern")
            
            result = {
                'password': password,
                'patterns': patterns,
                'pattern_count': len(patterns),
                'has_weak_patterns': len(patterns) > 0
            }
            
            pattern_results.append(result)
        
        return {
            'results': pattern_results,
            'pattern_count': sum(r['pattern_count'] for r in pattern_results),
            'weak_pattern_count': len([r for r in pattern_results if r['has_weak_patterns']])
        }
    
    async def _analyze_dictionary_attacks(self, passwords: List[str]) -> Dict[str, Any]:
        """Analyze dictionary attack resistance"""
        dictionary_results = []
        
        for password in passwords:
            # Check if password is in common dictionaries
            is_dictionary_word = password.lower() in self.common_passwords
            
            # Check for dictionary word with common modifications
            has_common_modifications = self._has_common_modifications(password)
            
            # Calculate dictionary attack resistance
            resistance_score = self._calculate_dictionary_resistance(password)
            
            result = {
                'password': password,
                'is_dictionary_word': is_dictionary_word,
                'has_common_modifications': has_common_modifications,
                'resistance_score': resistance_score,
                'resistance_level': self._get_resistance_level(resistance_score)
            }
            
            dictionary_results.append(result)
        
        return {
            'results': dictionary_results,
            'dictionary_word_count': len([r for r in dictionary_results if r['is_dictionary_word']]),
            'modification_count': len([r for r in dictionary_results if r['has_common_modifications']])
        }
    
    async def _simulate_brute_force(self, passwords: List[str]) -> Dict[str, Any]:
        """Simulate brute force attack on passwords"""
        brute_force_results = []
        
        for password in passwords:
            # Calculate time to crack based on password complexity
            time_to_crack = self._calculate_time_to_crack(password)
            
            # Determine if password would be cracked quickly
            is_crackable = time_to_crack < 3600  # Less than 1 hour
            
            result = {
                'password': password,
                'time_to_crack_seconds': time_to_crack,
                'time_to_crack_human': self._format_time(time_to_crack),
                'is_crackable': is_crackable,
                'crack_method': self._get_crack_method(password)
            }
            
            brute_force_results.append(result)
        
        return {
            'results': brute_force_results,
            'crackable_count': len([r for r in brute_force_results if r['is_crackable']]),
            'secure_count': len([r for r in brute_force_results if not r['is_crackable']])
        }
    
    def _calculate_strength_score(self, password: str) -> int:
        """Calculate password strength score (0-100)"""
        score = 0
        
        # Length bonus
        if len(password) >= 8:
            score += 20
        if len(password) >= 12:
            score += 10
        if len(password) >= 16:
            score += 10
        
        # Character variety bonus
        if re.search(r'[a-z]', password):
            score += 10
        if re.search(r'[A-Z]', password):
            score += 10
        if re.search(r'\d', password):
            score += 10
        if re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            score += 15
        
        # Pattern penalties
        if self._has_sequential_pattern(password):
            score -= 15
        if self._has_keyboard_pattern(password):
            score -= 10
        if self._has_repeated_chars(password):
            score -= 10
        
        # Common password penalty
        if password.lower() in self.common_passwords:
            score -= 30
        
        return max(0, min(100, score))
    
    def _calculate_entropy(self, password: str) -> float:
        """Calculate password entropy"""
        if not password:
            return 0
        
        # Count character sets
        char_sets = 0
        if re.search(r'[a-z]', password):
            char_sets += 26
        if re.search(r'[A-Z]', password):
            char_sets += 26
        if re.search(r'\d', password):
            char_sets += 10
        if re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            char_sets += 32
        
        # Calculate entropy
        entropy = len(password) * (char_sets ** 0.5)
        return entropy
    
    def _get_strength_level(self, score: int, entropy: float, threshold: int) -> str:
        """Get password strength level"""
        if score >= 80 and entropy >= threshold:
            return "Very Strong"
        elif score >= 60 and entropy >= threshold * 0.8:
            return "Strong"
        elif score >= 40 and entropy >= threshold * 0.6:
            return "Medium"
        elif score >= 20 and entropy >= threshold * 0.4:
            return "Weak"
        else:
            return "Very Weak"
    
    def _has_sequential_pattern(self, password: str) -> bool:
        """Check for sequential character patterns"""
        sequences = ['123', 'abc', 'qwe', 'asd', 'zxc']
        password_lower = password.lower()
        return any(seq in password_lower for seq in sequences)
    
    def _has_keyboard_pattern(self, password: str) -> bool:
        """Check for keyboard patterns"""
        keyboard_rows = ['qwerty', 'asdfgh', 'zxcvbn', '123456']
        password_lower = password.lower()
        return any(row in password_lower for row in keyboard_rows)
    
    def _has_repeated_chars(self, password: str) -> bool:
        """Check for repeated characters"""
        return len(set(password)) < len(password) * 0.7
    
    def _has_common_substitutions(self, password: str) -> bool:
        """Check for common character substitutions"""
        substitutions = {
            'a': '@', 'e': '3', 'i': '1', 'o': '0', 's': '$'
        }
        password_lower = password.lower()
        return any(char in password_lower and sub in password for char, sub in substitutions.items())
    
    def _has_date_pattern(self, password: str) -> bool:
        """Check for date patterns"""
        date_patterns = [r'\d{4}', r'\d{2}/\d{2}/\d{4}', r'\d{2}-\d{2}-\d{4}']
        return any(re.search(pattern, password) for pattern in date_patterns)
    
    def _has_common_modifications(self, password: str) -> bool:
        """Check for common password modifications"""
        modifications = ['123', '!', '@', '1', '2024', '2023']
        return any(mod in password for mod in modifications)
    
    def _calculate_dictionary_resistance(self, password: str) -> int:
        """Calculate dictionary attack resistance score"""
        score = 100
        
        # Penalty for being a dictionary word
        if password.lower() in self.common_passwords:
            score -= 50
        
        # Penalty for common modifications
        if self._has_common_modifications(password):
            score -= 20
        
        # Bonus for length and complexity
        if len(password) >= 12:
            score += 20
        if re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            score += 15
        
        return max(0, min(100, score))
    
    def _get_resistance_level(self, score: int) -> str:
        """Get dictionary resistance level"""
        if score >= 80:
            return "High"
        elif score >= 60:
            return "Medium"
        else:
            return "Low"
    
    def _calculate_time_to_crack(self, password: str) -> float:
        """Calculate estimated time to crack password (in seconds)"""
        # Simplified calculation based on character set and length
        char_sets = 0
        if re.search(r'[a-z]', password):
            char_sets += 26
        if re.search(r'[A-Z]', password):
            char_sets += 26
        if re.search(r'\d', password):
            char_sets += 10
        if re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            char_sets += 32
        
        # Assume 1 billion attempts per second
        attempts_per_second = 1e9
        total_combinations = char_sets ** len(password)
        time_seconds = total_combinations / (2 * attempts_per_second)
        
        return time_seconds
    
    def _format_time(self, seconds: float) -> str:
        """Format time in human readable format"""
        if seconds < 60:
            return f"{seconds:.2f} seconds"
        elif seconds < 3600:
            return f"{seconds/60:.2f} minutes"
        elif seconds < 86400:
            return f"{seconds/3600:.2f} hours"
        else:
            return f"{seconds/86400:.2f} days"
    
    def _get_crack_method(self, password: str) -> str:
        """Get recommended crack method"""
        if password.lower() in self.common_passwords:
            return "Dictionary Attack"
        elif len(password) < 8:
            return "Brute Force"
        elif self._has_sequential_pattern(password):
            return "Pattern Attack"
        else:
            return "Advanced Brute Force"
    
    def _load_common_passwords(self) -> Dict[str, int]:
        """Load common passwords list"""
        # Top 1000 most common passwords with rankings
        common_passwords = [
            "password", "123456", "123456789", "12345678", "12345", "1234567",
            "1234567890", "qwerty", "abc123", "111111", "123123", "admin",
            "letmein", "welcome", "monkey", "1234567890", "password123",
            "dragon", "master", "hello", "freedom", "whatever", "qazwsx",
            "trustno1", "654321", "jordan23", "harley", "password1", "1234",
            "robert", "matthew", "jordan", "asshole", "daniel", "andrew",
            "charles", "mark", "donald", "steven", "paul", "anthony",
            "joshua", "kenneth", "kevin", "brian", "george", "timothy",
            "jose", "edward", "ronald", "jason", "anthony", "kevin",
            "brian", "george", "timothy", "jose", "edward", "ronald"
        ]
        
        return {pwd: idx + 1 for idx, pwd in enumerate(common_passwords)}
    
    def _load_weak_patterns(self) -> List[str]:
        """Load weak password patterns"""
        return [
            r'^\d+$',  # Only numbers
            r'^[a-z]+$',  # Only lowercase
            r'^[A-Z]+$',  # Only uppercase
            r'^(.)\1+$',  # Repeated characters
            r'^123',  # Starting with 123
            r'^password',  # Starting with password
            r'^admin',  # Starting with admin
        ]
    
    def _generate_summary(self) -> Dict[str, Any]:
        """Generate analysis summary"""
        total_weak = len(self.analysis_results['weak_passwords'])
        total_common = len(self.analysis_results['common_passwords'])
        total_violations = len(self.analysis_results['policy_violations'])
        
        return {
            'total_passwords_analyzed': total_weak + total_common + total_violations,
            'weak_passwords_found': total_weak,
            'common_passwords_found': total_common,
            'policy_violations_found': total_violations,
            'security_score': max(0, 100 - (total_weak * 10 + total_common * 15 + total_violations * 5)),
            'recommendations': self._generate_recommendations()
        }
    
    def _generate_recommendations(self) -> List[str]:
        """Generate security recommendations"""
        recommendations = []
        
        if self.analysis_results['weak_passwords']:
            recommendations.append("Implement stronger password requirements")
        
        if self.analysis_results['common_passwords']:
            recommendations.append("Block common passwords and dictionary words")
        
        if self.analysis_results['policy_violations']:
            recommendations.append("Enforce password policy compliance")
        
        recommendations.extend([
            "Use multi-factor authentication",
            "Implement password history to prevent reuse",
            "Regular password security audits",
            "User education on password best practices"
        ])
        
        return recommendations
    
    def get_results(self) -> Dict[str, Any]:
        """Get attack results"""
        return {
            'success': True,
            'analysis_results': self.analysis_results,
            'summary': self._generate_summary(),
            'recommendations': self._generate_recommendations()
        }
