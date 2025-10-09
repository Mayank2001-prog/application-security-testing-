#!/usr/bin/env python3
"""
Enhanced Full Attack Analysis Module
Comprehensive attack analysis including crawling and multiple attack types
"""

import requests
import time
import json
from typing import Dict, List, Any, Optional
from .base_attack import BaseAttack


class EnhancedFullAnalysis(BaseAttack):
    """Enhanced full attack analysis with comprehensive reporting"""

    def __init__(self):
        super().__init__()
        self.category = "Web Application"

        # Attack statistics
        self.pages_crawled = 0
        self.vulnerabilities_found = 0
        self.analysis_results = {}

    def get_name(self) -> str:
        """Return the name of the attack"""
        return "Enhanced Full Attack Analysis"

    def get_description(self) -> str:
        """Return the description of the attack"""
        return "Comprehensive attack analysis including web crawling, vulnerability scanning, and detailed security assessment"

    def get_parameters(self) -> List[Dict[str, Any]]:
        """Define attack parameters"""
        return [
            {
                "name": "max_pages",
                "type": "int",
                "description": "Maximum number of pages to crawl and analyze",
                "min": 10,
                "max": 100,
                "default": 50
            },
            {
                "name": "analysis_depth",
                "type": "select",
                "description": "Depth of analysis",
                "options": ["basic", "standard", "comprehensive", "thorough"],
                "default": "comprehensive"
            },
            {
                "name": "include_performance_analysis",
                "type": "boolean",
                "description": "Include performance impact analysis",
                "default": True
            },
            {
                "name": "generate_detailed_report",
                "type": "boolean",
                "description": "Generate detailed security report",
                "default": True
            },
            {
                "name": "risk_assessment",
                "type": "boolean",
                "description": "Include risk assessment and recommendations",
                "default": True
            }
        ]

    def _execute_attack(self) -> None:
        """Execute the enhanced full attack analysis"""
        try:
            target = self.target
            params = self.params

            self.log("Starting Enhanced Full Attack Analysis...")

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

            # Execute comprehensive attack analysis
            analysis_results = self._execute_full_analysis(target_url, params)

            if analysis_results:
                self.analysis_results = analysis_results
                self.pages_crawled = analysis_results.get('crawl_summary', {}).get('total_pages_crawled', 0)
                self.vulnerabilities_found = analysis_results.get('total_vulnerabilities', 0)

                self.log(f"Full analysis completed: {self.pages_crawled} pages, {self.vulnerabilities_found} vulnerabilities")
            else:
                self.log("Full analysis failed or returned no results")

        except Exception as e:
            self.log(f"Enhanced Full Attack Analysis failed: {str(e)}")
            raise

    def _execute_full_analysis(self, target_url: str, params: Dict) -> Optional[Dict]:
        """Execute full attack analysis using direct components"""
        try:
            # Import required components
            from ai.simple_web_spider import SimpleWebSpider
            from ai.step_by_step_executor import StepByStepExecutor

            # Step 1: Crawl website
            spider = SimpleWebSpider()
            spider.max_pages = params.get('max_pages', 50)

            self.log(f"Step 1: Crawling {target_url}")
            crawl_result = spider.crawl_website(target_url)

            if not crawl_result or 'error' in crawl_result:
                self.log(f"Crawling failed: {crawl_result.get('error') if crawl_result else 'Unknown error'}")
                return None

            # Step 2: Execute SQL injection attacks
            injection_points = crawl_result.get('injection_points', [])
            attack_result = None

            if injection_points:
                executor = StepByStepExecutor()
                self.log(f"Step 2: Running SQL injection attacks on {len(injection_points)} points")
                attack_result = executor.execute_sql_injection_attack(target_url, injection_points)

            # Step 3: Generate comprehensive report
            self.log("Step 3: Generating comprehensive report")
            comprehensive_report = {
                'target_url': target_url,
                'crawl_summary': crawl_result.get('crawl_summary', {}),
                'injection_analysis': crawl_result.get('injection_analysis', {}),
                'attack_results': attack_result,
                'total_vulnerabilities': attack_result.get('vulnerabilities_found', 0) if attack_result else 0,
                'risk_assessment': {
                    'level': 'Critical' if attack_result and attack_result.get('vulnerabilities_found', 0) > 3 else 'High' if attack_result and attack_result.get('vulnerabilities_found', 0) > 1 else 'Medium' if attack_result and attack_result.get('vulnerabilities_found', 0) > 0 else 'Low',
                    'justification': f"Found {attack_result.get('vulnerabilities_found', 0) if attack_result else 0} SQL injection vulnerabilities across {crawl_result.get('total_pages_crawled', 0)} pages"
                },
                'recommendations': self._generate_recommendations(crawl_result, attack_result)
            }

            return comprehensive_report

        except Exception as e:
            self.log(f"Error during full analysis: {str(e)}")
            return None

    def _generate_recommendations(self, crawl_result: dict, attack_result: dict) -> list:
        """Generate security recommendations"""
        recommendations = []

        # Crawl-based recommendations
        total_pages = crawl_result.get('total_pages_crawled', 0)
        total_forms = crawl_result.get('total_forms_discovered', 0)
        total_injection_points = crawl_result.get('total_injection_points', 0)

        if total_pages > 20:
            recommendations.append(f"Large website detected ({total_pages} pages) - implement comprehensive security testing")

        if total_forms > 10:
            recommendations.append(f"Many forms detected ({total_forms} forms) - ensure all forms have proper validation")

        if total_injection_points > 5:
            recommendations.append(f"Multiple injection points found ({total_injection_points} points) - prioritize high-risk parameters")

        # Attack-based recommendations
        if attack_result:
            vulnerabilities = attack_result.get('vulnerabilities_found', 0)

            if vulnerabilities > 0:
                recommendations.append("CRITICAL: SQL injection vulnerabilities detected - immediate action required")
                recommendations.append("Implement parameterized queries or prepared statements")
                recommendations.append("Add input validation and output encoding")
                recommendations.append("Use Web Application Firewall (WAF)")
                recommendations.append("Implement database access controls and monitoring")

                if vulnerabilities > 3:
                    recommendations.append("Multiple critical vulnerabilities - consider immediate website maintenance")
            else:
                recommendations.append("No SQL injection vulnerabilities detected - maintain current security practices")

        # General recommendations
        recommendations.extend([
            "Implement regular security testing and vulnerability assessments",
            "Use automated security scanning tools",
            "Implement proper logging and monitoring",
            "Regular security training for development team",
            "Follow OWASP security guidelines and best practices"
        ])

        return recommendations

    def log(self, message: str) -> None:
        """Log a message"""
        print(f"[FullAnalysis] {message}")

    def stop(self) -> None:
        """Stop the attack"""
        self.is_running = False
        self.log("Enhanced Full Attack Analysis stopped")

    def get_results(self) -> Dict[str, Any]:
        """Get attack results"""
        return {
            'analysis_results': self.analysis_results,
            'pages_crawled': self.pages_crawled,
            'vulnerabilities_found': self.vulnerabilities_found,
            'risk_assessment': self.analysis_results.get('risk_assessment', {}),
            'recommendations': self.analysis_results.get('recommendations', []),
            'attack_duration': time.time() - self.stats.get('start_time', 0) if self.stats.get('start_time') else 0
        }
