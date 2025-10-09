#!/usr/bin/env python3
"""
Enhanced SQL Injection Attack Module
Advanced SQL injection with step-by-step execution and comprehensive analysis
"""

import requests
import time
import json
from typing import Dict, List, Any, Optional
from .base_attack import BaseAttack


class EnhancedSQLInjection(BaseAttack):
    """Enhanced SQL injection attack with comprehensive analysis"""

    def __init__(self):
        super().__init__()
        self.category = "Web Application"

        # Attack statistics
        self.vulnerabilities_found = 0
        self.injection_points_tested = 0
        self.attack_results = {}

    def get_name(self) -> str:
        """Return the name of the attack"""
        return "Enhanced SQL Injection Attack"

    def get_description(self) -> str:
        """Return the description of the attack"""
        return "Advanced SQL injection with step-by-step execution, comprehensive analysis, and detailed reporting"

    def get_parameters(self) -> List[Dict[str, Any]]:
        """Define attack parameters"""
        return [
            {
                "name": "injection_points",
                "type": "text",
                "description": "Injection points to test (comma-separated URLs or leave empty for auto-discovery)",
                "default": ""
            },
            {
                "name": "attack_method",
                "type": "select",
                "description": "SQL injection attack method",
                "options": ["union_based", "error_based", "time_based", "boolean_based", "comprehensive"],
                "default": "comprehensive"
            },
            {
                "name": "database_type",
                "type": "select",
                "description": "Target database type (auto-detect if unknown)",
                "options": ["auto", "mysql", "postgresql", "mssql", "oracle", "sqlite"],
                "default": "auto"
            },
            {
                "name": "risk_level",
                "type": "select",
                "description": "Risk level for attack intensity",
                "options": ["low", "medium", "high", "critical"],
                "default": "high"
            },
            {
                "name": "extract_data",
                "type": "boolean",
                "description": "Attempt to extract database information",
                "default": True
            }
        ]

    def _execute_attack(self) -> None:
        """Execute the enhanced SQL injection attack"""
        try:
            target = self.target
            params = self.params

            self.log("Starting Enhanced SQL Injection Attack...")

            # Build target URL
            host = target.get('host', '')
            if host.startswith('http://') or host.startswith('https://'):
                target_url = host
            else:
                if target.get('use_ssl', False):
                    port = target.get('port', 443)
                    target_url = f"https://{host}:{port}"
                else:
                    port = target.get('port', 80)
                    target_url = f"http://{host}:{port}"

            target_url = target_url.rstrip('/') + target.get('path', '/')
            self.log(f"Target URL: {target_url}")

            # Get injection points
            injection_points_str = params.get('injection_points', '')
            if injection_points_str.strip():
                injection_points = [point.strip() for point in injection_points_str.split(',')]
            else:
                # Auto-discover injection points by crawling first
                self.log("Auto-discovering injection points...")
                injection_points = self._discover_injection_points(target_url)

            self.log(f"Testing {len(injection_points)} injection points")

            if injection_points:
                # Execute SQL injection attack
                attack_results = self._execute_sql_injection(target_url, injection_points)

                if attack_results:
                    self.attack_results = attack_results
                    self.vulnerabilities_found = attack_results.get('vulnerabilities_found', 0)
                    self.log(f"SQL Injection attack completed: {self.vulnerabilities_found} vulnerabilities found")
                else:
                    self.log("SQL Injection attack failed or returned no results")
            else:
                self.log("No injection points found to test")

        except Exception as e:
            self.log(f"Enhanced SQL Injection attack failed: {str(e)}")
            raise

    def _discover_injection_points(self, target_url: str) -> List[str]:
        """Discover injection points by crawling the website"""
        try:
            # Use enhanced attack API for crawling
            payload = {
                'target_url': target_url,
                'max_pages': 20  # Limit for discovery
            }

            response = requests.post(
                'http://localhost:5000/api/enhanced-attack/spider-crawl',
                json=payload,
                timeout=120
            )

            if response.status_code == 200:
                crawl_result = response.json().get('crawl_result', {})
                injection_points = crawl_result.get('injection_points', [])

                # Convert to list of URLs
                return [point.get('url', '') for point in injection_points if point.get('url')]
            else:
                self.log(f"Crawl API error: {response.status_code} - {response.text}")
                return []

        except Exception as e:
            self.log(f"Error discovering injection points: {str(e)}")
            return []

    def _execute_sql_injection(self, target_url: str, injection_points: List[str]) -> Optional[Dict]:
        """Execute SQL injection attack using step-by-step executor"""
        try:
            # Import and use the step-by-step executor directly
            from ai.step_by_step_executor import StepByStepExecutor

            executor = StepByStepExecutor()

            self.log(f"Starting SQL injection attack on {target_url}")
            attack_result = executor.execute_sql_injection_attack(target_url, injection_points)

            if attack_result and 'error' not in attack_result:
                return attack_result
            else:
                self.log(f"SQL injection attack failed: {attack_result.get('error') if attack_result else 'Unknown error'}")
                return None

        except Exception as e:
            self.log(f"Error during SQL injection attack: {str(e)}")
            return None

    def log(self, message: str) -> None:
        """Log a message"""
        print(f"[EnhancedSQLi] {message}")

    def stop(self) -> None:
        """Stop the attack"""
        self.is_running = False
        self.log("Enhanced SQL Injection attack stopped")

    def get_results(self) -> Dict[str, Any]:
        """Get attack results"""
        return {
            'attack_results': self.attack_results,
            'vulnerabilities_found': self.vulnerabilities_found,
            'injection_points_tested': self.injection_points_tested,
            'attack_duration': time.time() - self.stats.get('start_time', 0) if self.stats.get('start_time') else 0
        }
