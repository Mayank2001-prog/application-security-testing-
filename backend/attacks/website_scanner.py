#!/usr/bin/env python3
"""
Comprehensive Website Vulnerability Scanner
Scans websites for vulnerabilities, weak points, and attack opportunities
"""

import time
import requests
import threading
import json
from urllib.parse import urljoin, urlparse
from typing import Dict, Any, List, Set
from .base_attack import BaseAttack

class WebsiteScanner(BaseAttack):
    """Comprehensive Website Vulnerability Scanner"""

    def __init__(self):
        super().__init__()
        self.discovered_pages = set()
        self.vulnerabilities = []
        self.weak_points = []
        self.attack_recommendations = []
        self.scan_results = {}

    def get_name(self) -> str:
        return "Website Vulnerability Scanner"

    def get_description(self) -> str:
        return "Comprehensive scanner that discovers pages, finds vulnerabilities, and recommends optimal attacks"

    def get_parameters(self) -> Dict[str, Any]:
        return {
            'max_pages': {
                'type': 'int',
                'default': 50,
                'min': 10,
                'max': 200,
                'description': 'Maximum pages to scan'
            },
            'max_depth': {
                'type': 'int',
                'default': 3,
                'min': 1,
                'max': 5,
                'description': 'Maximum crawl depth'
            },
            'scan_timeout': {
                'type': 'int',
                'default': 30,
                'min': 10,
                'max': 120,
                'description': 'Scan timeout in seconds'
            },
            'check_vulnerabilities': {
                'type': 'bool',
                'default': True,
                'description': 'Check for common vulnerabilities'
            }
        }

    def _execute_attack(self) -> None:
        """Execute comprehensive website scan"""
        try:
            self.is_running = True
            self.stats['start_time'] = time.time()

            print(f"🔍 Starting comprehensive website scan of {self.target['host']}")

            # Discover pages
            self._discover_pages()

            # Analyze each page for vulnerabilities
            if self.params.get('check_vulnerabilities', True):
                self._analyze_vulnerabilities()

            # Generate attack recommendations
            self._generate_attack_recommendations()

            # Final analysis
            self._generate_final_report()

            self.stats['end_time'] = time.time()
            self.is_running = False

        except Exception as e:
            self._add_error(f"Website scan error: {str(e)}")
            self.is_running = False
            self.stats['end_time'] = time.time()

    def _discover_pages(self):
        """Discover all pages on the website"""
        print("🕸️ Discovering website pages...")

        base_url = f"http://{self.target['host']}:{self.target['port']}"
        if self.target.get('port') == 443:
            base_url = f"https://{self.target['host']}"

        max_pages = self.params.get('max_pages', 50)
        max_depth = self.params.get('max_depth', 3)
        timeout = self.params.get('scan_timeout', 30)

        # Common paths to check
        common_paths = [
            '/', '/admin', '/login', '/dashboard', '/api', '/user', '/profile',
            '/config', '/setup', '/install', '/backup', '/test', '/debug',
            '/wp-admin', '/wp-login', '/phpinfo', '/info', '/status'
        ]

        discovered = set([base_url])
        to_crawl = set([base_url])
        crawled = set()

        for depth in range(max_depth):
            if not self.is_running or len(discovered) >= max_pages:
                break

            print(f"🔍 Scanning depth {depth+1}... Found {len(discovered)} pages so far")
            current_batch = to_crawl - crawled

            for url in list(current_batch)[:max_pages - len(discovered)]:
                if not self.is_running or len(discovered) >= max_pages:
                    break

                try:
                    # Test page accessibility
                    response = requests.get(url, timeout=5, allow_redirects=True, verify=False)
                    self.discovered_pages.add(url)
                    discovered.add(url)

                    # Extract links from HTML
                    if 'text/html' in response.headers.get('content-type', ''):
                        new_links = self._extract_links(url, response.text, base_url)
                        for link in new_links:
                            if link not in discovered and len(discovered) < max_pages:
                                discovered.add(link)
                                to_crawl.add(link)

                    # Update stats
                    self._update_stats(packets=1, bytes=len(response.content), requests=1, successful_requests=1)

                    # Log response
                    print(f"📄 {url} - {response.status_code} ({len(response.content)} bytes)")

                except Exception as e:
                    self.discovered_pages.add(url)
                    self._update_stats(packets=1, bytes=0, requests=1, failed_requests=1)
                    print(f"❌ {url} - Error: {str(e)[:50]}")

                crawled.add(url)

                # Small delay to be respectful
                time.sleep(0.1)

        print(f"✅ Discovered {len(discovered)} pages")

    def _extract_links(self, current_url: str, html: str, base_url: str) -> Set[str]:
        """Extract links from HTML content"""
        import re

        links = set()
        # Simple regex to find href attributes
        href_pattern = r'href=["\']([^"\']+)["\']'

        for match in re.finditer(href_pattern, html, re.IGNORECASE):
            href = match.group(1)

            # Convert relative URLs to absolute
            if href.startswith('/'):
                href = urljoin(base_url, href)
            elif href.startswith('./') or href.startswith('../'):
                href = urljoin(current_url, href)
            elif not href.startswith('http'):
                href = urljoin(base_url, href)

            # Only include same domain
            if urlparse(href).netloc == urlparse(base_url).netloc:
                links.add(href)

        return links

    def _analyze_vulnerabilities(self):
        """Analyze discovered pages for vulnerabilities"""
        print("🔍 Analyzing vulnerabilities...")

        for page_url in list(self.discovered_pages)[:20]:  # Limit to prevent overload
            if not self.is_running:
                break

            try:
                # Test various vulnerabilities
                vulnerabilities = self._check_page_vulnerabilities(page_url)
                self.vulnerabilities.extend(vulnerabilities)

                # Check for weak points
                weak_points = self._check_page_weak_points(page_url)
                self.weak_points.extend(weak_points)

            except Exception as e:
                print(f"⚠️ Error analyzing {page_url}: {str(e)[:50]}")

        # Remove duplicates
        self.vulnerabilities = list(set(self.vulnerabilities))
        self.weak_points = list(set(self.weak_points))

        print(f"✅ Found {len(self.vulnerabilities)} vulnerabilities and {len(self.weak_points)} weak points")

    def _check_page_vulnerabilities(self, url: str) -> List[str]:
        """Check for common vulnerabilities on a page"""
        vulnerabilities = []

        try:
            response = requests.get(url, timeout=10, allow_redirects=True, verify=False)

            # Check for SQL Injection indicators
            if 'sql' in response.text.lower() and any(word in response.text.lower() for word in ['error', 'syntax', 'mysql', 'postgresql']):
                vulnerabilities.append(f"Potential SQL Injection vulnerability on {url}")

            # Check for XSS indicators
            if '<script>' in response.text.lower() and 'alert(' in response.text.lower():
                vulnerabilities.append(f"Potential XSS vulnerability on {url}")

            # Check for Directory Traversal
            if '..' in response.text and 'root' in response.text.lower():
                vulnerabilities.append(f"Potential Directory Traversal vulnerability on {url}")

            # Check for Information Disclosure
            if any(word in response.text.lower() for word in ['error', 'exception', 'stack trace', 'debug']):
                vulnerabilities.append(f"Information disclosure in error messages on {url}")

            # Check for Insecure Headers
            if 'x-frame-options' not in [h.lower() for h in response.headers.keys()]:
                vulnerabilities.append(f"Missing X-Frame-Options header on {url}")

            if 'content-security-policy' not in [h.lower() for h in response.headers.keys()]:
                vulnerabilities.append(f"Missing Content-Security-Policy header on {url}")

        except:
            pass

        return vulnerabilities

    def _check_page_weak_points(self, url: str) -> List[str]:
        """Check for weak points on a page"""
        weak_points = []

        try:
            response = requests.get(url, timeout=10, allow_redirects=True, verify=False)

            # Check response time
            if response.elapsed.total_seconds() > 5:
                weak_points.append(f"Slow response time ({response.elapsed.total_seconds():.2f}s) on {url}")

            # Check for large responses (potential performance issues)
            if len(response.content) > 1000000:  # 1MB
                weak_points.append(f"Large response size ({len(response.content)/1024:.1f}KB) on {url}")

            # Check for forms (potential input vulnerabilities)
            if '<form' in response.text.lower():
                weak_points.append(f"Form found on {url} (potential input validation issues)")

            # Check for API endpoints
            if '/api/' in url.lower():
                weak_points.append(f"API endpoint found: {url} (potential API vulnerabilities)")

        except:
            pass

        return weak_points

    def _generate_attack_recommendations(self):
        """Generate attack recommendations based on findings"""
        print("🎯 Generating attack recommendations...")

        # Analyze vulnerabilities
        vuln_types = {}
        for vuln in self.vulnerabilities:
            vuln_type = vuln.split()[0] if vuln.split() else "Unknown"
            vuln_types[vuln_type] = vuln_types.get(vuln_type, 0) + 1

        # Generate recommendations based on findings
        if any('SQL' in vuln for vuln in self.vulnerabilities):
            self.attack_recommendations.append({
                'attack_type': 'sqli_attack',
                'target_pages': [url for url in self.discovered_pages if '/api/' in url or '/login' in url],
                'reason': 'SQL Injection vulnerabilities detected',
                'priority': 'high'
            })

        if any('XSS' in vuln for vuln in self.vulnerabilities):
            self.attack_recommendations.append({
                'attack_type': 'xss_attack',
                'target_pages': [url for url in self.discovered_pages if '<form' in requests.get(url, timeout=5, verify=False).text],
                'reason': 'XSS vulnerabilities detected',
                'priority': 'high'
            })

        if len(self.discovered_pages) > 10:
            self.attack_recommendations.append({
                'attack_type': 'http_flood',
                'target_pages': list(self.discovered_pages),
                'reason': f'Large website with {len(self.discovered_pages)} pages discovered',
                'priority': 'medium'
            })

        if any('API' in wp for wp in self.weak_points):
            self.attack_recommendations.append({
                'attack_type': 'api_security_advanced',
                'target_pages': [url for url in self.discovered_pages if '/api/' in url],
                'reason': 'API endpoints discovered',
                'priority': 'high'
            })

        # Default recommendations
        if not self.attack_recommendations:
            self.attack_recommendations.append({
                'attack_type': 'tcp_syn_flood',
                'target_pages': [self.target['host']],
                'reason': 'General DoS attack for service disruption',
                'priority': 'medium'
            })

        print(f"✅ Generated {len(self.attack_recommendations)} attack recommendations")

    def _generate_final_report(self):
        """Generate final comprehensive report"""
        self.scan_results = {
            'target': self.target,
            'discovered_pages': list(self.discovered_pages),
            'vulnerabilities': self.vulnerabilities,
            'weak_points': self.weak_points,
            'attack_recommendations': self.attack_recommendations,
            'scan_summary': {
                'pages_scanned': len(self.discovered_pages),
                'vulnerabilities_found': len(self.vulnerabilities),
                'weak_points_found': len(self.weak_points),
                'recommended_attacks': len(self.attack_recommendations)
            }
        }

    def get_results(self) -> Dict[str, Any]:
        """Get comprehensive scan results"""
        stats = self.get_stats()

        return {
            'success': True,
            'vulnerabilities': self.vulnerabilities,
            'weak_points': self.weak_points,
            'recommendations': self.attack_recommendations,
            'affected_pages': list(self.discovered_pages),
            'impact_level': self._calculate_impact_level(),
            'security_issues': self._get_security_issues(),
            'performance_impact': self._get_performance_impact(),
            'target_analysis': {
                'host': self.target.get('host', 'Unknown'),
                'port': self.target.get('port', 'Unknown'),
                'path': self.target.get('path', '/'),
                'protocol': self.target.get('protocol', 'http'),
                'attack_type': self.get_name(),
                'duration': stats.get('duration', 0),
                'total_requests': stats.get('requests_sent', 0)
            },
            'summary': {
                'total_requests': stats.get('requests_sent', 0),
                'total_packets': stats.get('packets_sent', 0),
                'success_rate': stats.get('success_rate', 0),
                'avg_response_time': self._calculate_avg_response_time(),
                'risk_level': self._calculate_risk_level(),
                'duration': stats.get('duration', 0),
                'target_affected': len(self.discovered_pages) > 0,
                'service_disruption': len(self.vulnerabilities) > 0,
                'data_exposed': len(self.vulnerabilities) > 0,
                'system_compromised': len(self.vulnerabilities) > 2
            }
        }

    def _calculate_impact_level(self) -> str:
        """Calculate impact level based on findings"""
        vuln_count = len(self.vulnerabilities)
        page_count = len(self.discovered_pages)

        if vuln_count > 5 or page_count > 50:
            return 'High'
        elif vuln_count > 2 or page_count > 20:
            return 'Medium'
        else:
            return 'Low'

    def _get_security_issues(self) -> List[str]:
        """Get detailed security issues"""
        issues = []

        if any('SQL' in vuln for vuln in self.vulnerabilities):
            issues.append('SQL Injection vulnerabilities detected')

        if any('XSS' in vuln for vuln in self.vulnerabilities):
            issues.append('Cross-Site Scripting vulnerabilities detected')

        if any('Directory Traversal' in vuln for vuln in self.vulnerabilities):
            issues.append('Directory Traversal vulnerabilities detected')

        if any('Information disclosure' in vuln for vuln in self.vulnerabilities):
            issues.append('Information disclosure in error messages')

        return issues

    def _get_performance_impact(self) -> Dict[str, Any]:
        """Get performance impact analysis"""
        stats = self.get_stats()

        return {
            'avg_response_time': self._calculate_avg_response_time(),
            'throughput': stats.get('requests_per_second', 0),
            'error_rate': (stats.get('failed_requests', 0) / max(stats.get('requests_sent', 1), 1)) * 100,
            'resource_utilization': 'High' if len(self.discovered_pages) > 50 else 'Medium' if len(self.discovered_pages) > 20 else 'Low'
        }

    def _calculate_avg_response_time(self) -> float:
        """Calculate average response time"""
        if self.stats.get('response_times'):
            return sum(self.stats['response_times']) / len(self.stats['response_times'])
        return 0.0

    def _calculate_risk_level(self) -> str:
        """Calculate overall risk level"""
        vuln_count = len(self.vulnerabilities)
        weak_count = len(self.weak_points)

        if vuln_count > 3 or weak_count > 5:
            return 'High'
        elif vuln_count > 1 or weak_count > 2:
            return 'Medium'
        else:
            return 'Low'
