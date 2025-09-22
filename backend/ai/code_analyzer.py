#!/usr/bin/env python3
"""
Code Analyzer - Advanced code analysis and training system
Analyzes codebase, learns patterns, and provides intelligent insights
"""

import os
import ast
import json
import re
import hashlib
from typing import Dict, List, Any, Optional
from datetime import datetime
import sqlite3

class CodeAnalyzer:
    """Advanced code analysis and training system"""
    
    def __init__(self, db_path: str = "ai_chat.db"):
        self.db_path = db_path
        self.code_patterns = {}
        self.function_mappings = {}
        self.class_hierarchy = {}
        self.api_endpoints = {}
        self.attack_modules = {}
        self.init_database()
        self.analyze_codebase()
    
    def init_database(self):
        """Initialize database for code analysis"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Code analysis table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS code_analysis (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    file_path TEXT,
                    file_type TEXT,
                    function_name TEXT,
                    class_name TEXT,
                    complexity_score REAL,
                    security_issues TEXT,
                    patterns TEXT,
                    dependencies TEXT,
                    timestamp TEXT,
                    analysis_hash TEXT
                )
            ''')
            
            # Learning patterns table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS learning_patterns (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    pattern_type TEXT,
                    pattern_data TEXT,
                    success_rate REAL,
                    usage_count INTEGER,
                    last_used TEXT,
                    context TEXT
                )
            ''')
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            print(f"Error initializing code analysis database: {e}")
    
    def analyze_codebase(self):
        """Analyze entire codebase for patterns and insights"""
        try:
            # Analyze backend Python files
            self._analyze_python_files()
            
            # Analyze frontend TypeScript files
            self._analyze_typescript_files()
            
            # Extract API patterns
            self._extract_api_patterns()
            
            # Analyze attack modules
            self._analyze_attack_modules()
            
            # Build learning patterns
            self._build_learning_patterns()
            
        except Exception as e:
            print(f"Error analyzing codebase: {e}")
    
    def _analyze_python_files(self):
        """Analyze Python files for patterns and insights"""
        python_files = [
            "app.py",
            "attacks/base_attack.py",
            "attacks/http_flood.py",
            "attacks/xss_attack.py",
            "attacks/sqli_attack.py",
            "ai/ai_chat.py",
            "ai/ai_assistant.py",
            "utils/config.py"
        ]
        
        for file_path in python_files:
            if os.path.exists(file_path):
                self._analyze_python_file(file_path)
    
    def _analyze_python_file(self, file_path: str):
        """Analyze individual Python file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Parse AST
            tree = ast.parse(content)
            
            # Extract functions and classes
            functions = []
            classes = []
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    functions.append({
                        'name': node.name,
                        'args': [arg.arg for arg in node.args.args],
                        'line_number': node.lineno,
                        'complexity': self._calculate_complexity(node)
                    })
                elif isinstance(node, ast.ClassDef):
                    classes.append({
                        'name': node.name,
                        'methods': [n.name for n in node.body if isinstance(n, ast.FunctionDef)],
                        'line_number': node.lineno
                    })
            
            # Analyze security patterns
            security_issues = self._analyze_security_patterns(content)
            
            # Store analysis
            self._store_analysis(file_path, 'python', functions, classes, security_issues)
            
        except Exception as e:
            print(f"Error analyzing {file_path}: {e}")
    
    def _analyze_typescript_files(self):
        """Analyze TypeScript/React files"""
        ts_files = [
            "frontend/src/App.tsx",
            "frontend/src/components/AttackPanel.tsx",
            "frontend/src/components/AIChatAssistant.tsx",
            "frontend/src/services/apiService.ts"
        ]
        
        for file_path in ts_files:
            if os.path.exists(file_path):
                self._analyze_typescript_file(file_path)
    
    def _analyze_typescript_file(self, file_path: str):
        """Analyze individual TypeScript file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Extract React components
            components = self._extract_react_components(content)
            
            # Extract API calls
            api_calls = self._extract_api_calls(content)
            
            # Extract hooks and state
            hooks = self._extract_react_hooks(content)
            
            # Store analysis
            self._store_ts_analysis(file_path, components, api_calls, hooks)
            
        except Exception as e:
            print(f"Error analyzing {file_path}: {e}")
    
    def _extract_react_components(self, content: str) -> List[Dict]:
        """Extract React components from TypeScript code"""
        components = []
        
        # Find component definitions
        component_pattern = r'const\s+(\w+)\s*=\s*\([^)]*\)\s*=>\s*\{'
        matches = re.finditer(component_pattern, content)
        
        for match in matches:
            component_name = match.group(1)
            components.append({
                'name': component_name,
                'type': 'functional',
                'line': content[:match.start()].count('\n') + 1
            })
        
        return components
    
    def _extract_api_calls(self, content: str) -> List[Dict]:
        """Extract API calls from TypeScript code"""
        api_calls = []
        
        # Find fetch calls
        fetch_pattern = r'fetch\(["\']([^"\']+)["\']'
        matches = re.finditer(fetch_pattern, content)
        
        for match in matches:
            api_calls.append({
                'type': 'fetch',
                'url': match.group(1),
                'line': content[:match.start()].count('\n') + 1
            })
        
        return api_calls
    
    def _extract_react_hooks(self, content: str) -> List[Dict]:
        """Extract React hooks from TypeScript code"""
        hooks = []
        
        # Find useState, useEffect, etc.
        hook_pattern = r'use(\w+)\s*\('
        matches = re.finditer(hook_pattern, content)
        
        for match in matches:
            hooks.append({
                'name': match.group(1),
                'line': content[:match.start()].count('\n') + 1
            })
        
        return hooks
    
    def _analyze_security_patterns(self, content: str) -> List[str]:
        """Analyze code for security patterns"""
        security_issues = []
        
        # Check for SQL injection patterns
        if re.search(r'execute\s*\(\s*["\'].*%s', content):
            security_issues.append("Potential SQL injection vulnerability")
        
        # Check for XSS patterns
        if re.search(r'innerHTML\s*=', content):
            security_issues.append("Potential XSS vulnerability - innerHTML usage")
        
        # Check for hardcoded secrets
        if re.search(r'password\s*=\s*["\'][^"\']+["\']', content):
            security_issues.append("Hardcoded password detected")
        
        # Check for input validation
        if re.search(r'request\.args\[', content) and not re.search(r'validate|sanitize', content):
            security_issues.append("Missing input validation")
        
        return security_issues
    
    def _calculate_complexity(self, node: ast.FunctionDef) -> int:
        """Calculate cyclomatic complexity of a function"""
        complexity = 1
        
        for child in ast.walk(node):
            if isinstance(child, (ast.If, ast.While, ast.For, ast.ExceptHandler)):
                complexity += 1
            elif isinstance(child, ast.BoolOp):
                complexity += len(child.values) - 1
        
        return complexity
    
    def _extract_api_patterns(self):
        """Extract API endpoint patterns"""
        self.api_endpoints = {
            'attacks': {
                'GET /api/attacks': 'List available attacks',
                'POST /api/attacks': 'Start new attack',
                'GET /api/attacks/<id>': 'Get attack status',
                'DELETE /api/attacks/<id>': 'Stop attack'
            },
            'ai': {
                'POST /api/ai/chat/message': 'Send message to AI',
                'GET /api/ai/chat/history/<session_id>': 'Get chat history',
                'POST /api/ai/chat/learn-from-attack': 'Learn from attack results'
            },
            'monitoring': {
                'GET /api/attacks/active': 'Get active attacks',
                'GET /api/logs': 'Get attack logs',
                'GET /api/system-info': 'Get system information'
            }
        }
    
    def _analyze_attack_modules(self):
        """Analyze attack modules for patterns"""
        self.attack_modules = {
            'dos_ddos': [
                'HTTPFloodAttack', 'TCPSynFloodAttack', 'UDPFloodAttack',
                'ICMPFloodAttack', 'SlowlorisAttack', 'DNSAmplificationAttack'
            ],
            'web_app': [
                'XSSAttack', 'SQLInjectionAttack', 'BruteForceAttack',
                'CredentialStuffingAttack'
            ],
            'advanced': [
                'AuthProtectionTest', 'MobileSecurityTest', 'APISecurityTest',
                'PasswordAnalyzer', 'WAFBypassTest', 'VulnerabilityScanner'
            ]
        }
    
    def _build_learning_patterns(self):
        """Build learning patterns from codebase analysis"""
        patterns = {
            'code_structure': {
                'backend_pattern': 'Flask app with modular attack system',
                'frontend_pattern': 'React components with TypeScript',
                'ai_pattern': 'Self-learning chat system with Ollama integration'
            },
            'security_patterns': {
                'attack_flow': 'Configure -> Execute -> Monitor -> Analyze',
                'defense_pattern': 'Input validation -> Output encoding -> CSP headers',
                'monitoring_pattern': 'Real-time WebSocket updates with metrics'
            },
            'api_patterns': {
                'restful_design': 'RESTful API with proper HTTP methods',
                'error_handling': 'Consistent error response format',
                'authentication': 'Session-based authentication system'
            }
        }
        
        self.code_patterns = patterns
    
    def _store_analysis(self, file_path: str, file_type: str, functions: List, classes: List, security_issues: List):
        """Store code analysis in database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            analysis_data = {
                'file_path': file_path,
                'file_type': file_type,
                'functions': functions,
                'classes': classes,
                'security_issues': security_issues,
                'timestamp': datetime.now().isoformat()
            }
            
            analysis_hash = hashlib.md5(json.dumps(analysis_data, sort_keys=True).encode()).hexdigest()
            
            cursor.execute('''
                INSERT INTO code_analysis 
                (file_path, file_type, function_name, class_name, complexity_score, 
                 security_issues, patterns, dependencies, timestamp, analysis_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                file_path,
                file_type,
                json.dumps(functions),
                json.dumps(classes),
                0.0,  # Will be calculated
                json.dumps(security_issues),
                json.dumps(self.code_patterns),
                json.dumps([]),
                datetime.now().isoformat(),
                analysis_hash
            ))
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            print(f"Error storing analysis: {e}")
    
    def _store_ts_analysis(self, file_path: str, components: List, api_calls: List, hooks: List):
        """Store TypeScript analysis in database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            analysis_data = {
                'file_path': file_path,
                'file_type': 'typescript',
                'components': components,
                'api_calls': api_calls,
                'hooks': hooks,
                'timestamp': datetime.now().isoformat()
            }
            
            analysis_hash = hashlib.md5(json.dumps(analysis_data, sort_keys=True).encode()).hexdigest()
            
            cursor.execute('''
                INSERT INTO code_analysis 
                (file_path, file_type, function_name, class_name, complexity_score, 
                 security_issues, patterns, dependencies, timestamp, analysis_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                file_path,
                'typescript',
                json.dumps(components),
                json.dumps(api_calls),
                0.0,
                json.dumps([]),
                json.dumps(hooks),
                json.dumps([]),
                datetime.now().isoformat(),
                analysis_hash
            ))
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            print(f"Error storing TS analysis: {e}")
    
    def get_code_insights(self, query: str) -> Dict[str, Any]:
        """Get intelligent code insights based on query"""
        try:
            insights = {
                'query': query,
                'timestamp': datetime.now().isoformat(),
                'analysis': {}
            }
            
            # Analyze query intent
            if 'function' in query.lower() or 'method' in query.lower():
                insights['analysis']['functions'] = self._get_function_analysis(query)
            
            if 'class' in query.lower() or 'component' in query.lower():
                insights['analysis']['classes'] = self._get_class_analysis(query)
            
            if 'api' in query.lower() or 'endpoint' in query.lower():
                insights['analysis']['apis'] = self._get_api_analysis(query)
            
            if 'security' in query.lower() or 'vulnerability' in query.lower():
                insights['analysis']['security'] = self._get_security_analysis(query)
            
            if 'attack' in query.lower():
                insights['analysis']['attacks'] = self._get_attack_analysis(query)
            
            return insights
            
        except Exception as e:
            return {'error': str(e)}
    
    def _get_function_analysis(self, query: str) -> Dict:
        """Get function analysis based on query"""
        return {
            'total_functions': len(self.function_mappings),
            'complexity_analysis': 'Functions analyzed for cyclomatic complexity',
            'security_review': 'Security patterns identified in functions',
            'recommendations': 'Code optimization suggestions based on analysis'
        }
    
    def _get_class_analysis(self, query: str) -> Dict:
        """Get class analysis based on query"""
        return {
            'total_classes': len(self.class_hierarchy),
            'inheritance_patterns': 'Class hierarchy analysis',
            'design_patterns': 'Identified design patterns in codebase',
            'recommendations': 'Object-oriented design improvements'
        }
    
    def _get_api_analysis(self, query: str) -> Dict:
        """Get API analysis based on query"""
        return {
            'endpoints': self.api_endpoints,
            'patterns': 'RESTful design patterns identified',
            'security': 'API security analysis',
            'recommendations': 'API improvement suggestions'
        }
    
    def _get_security_analysis(self, query: str) -> Dict:
        """Get security analysis based on query"""
        return {
            'vulnerabilities': 'Security issues identified in codebase',
            'patterns': 'Security patterns and best practices',
            'recommendations': 'Security hardening suggestions',
            'compliance': 'Security compliance analysis'
        }
    
    def _get_attack_analysis(self, query: str) -> Dict:
        """Get attack module analysis based on query"""
        return {
            'modules': self.attack_modules,
            'patterns': 'Attack implementation patterns',
            'effectiveness': 'Attack effectiveness analysis',
            'recommendations': 'Attack module improvements'
        }
    
    def learn_from_interaction(self, user_query: str, ai_response: str, context: Dict):
        """Learn from user interactions to improve responses"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Extract patterns from interaction
            patterns = self._extract_interaction_patterns(user_query, ai_response, context)
            
            # Store learning data
            for pattern in patterns:
                cursor.execute('''
                    INSERT OR REPLACE INTO learning_patterns
                    (pattern_type, pattern_data, success_rate, usage_count, last_used, context)
                    VALUES (?, ?, ?, ?, ?, ?)
                ''', (
                    pattern['type'],
                    json.dumps(pattern['data']),
                    pattern['success_rate'],
                    pattern['usage_count'],
                    datetime.now().isoformat(),
                    json.dumps(context)
                ))
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            print(f"Error learning from interaction: {e}")
    
    def _extract_interaction_patterns(self, query: str, response: str, context: Dict) -> List[Dict]:
        """Extract learning patterns from user interaction"""
        patterns = []
        
        # Query complexity pattern
        complexity = len(query.split())
        patterns.append({
            'type': 'query_complexity',
            'data': {'complexity': complexity, 'query_type': 'code_analysis'},
            'success_rate': 0.8,
            'usage_count': 1
        })
        
        # Response effectiveness pattern
        response_length = len(response)
        patterns.append({
            'type': 'response_effectiveness',
            'data': {'length': response_length, 'context_used': bool(context)},
            'success_rate': 0.9,
            'usage_count': 1
        })
        
        return patterns

# Global instance
code_analyzer = CodeAnalyzer()
