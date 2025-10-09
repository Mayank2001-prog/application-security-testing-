import asyncio
import aiohttp
import time
import json
import re
import sqlite3
import uuid
from urllib.parse import urljoin, urlparse, parse_qs
from typing import List, Dict, Set, Optional
import logging
from bs4 import BeautifulSoup
import requests
from datetime import datetime

logger = logging.getLogger(__name__)

class SpiderReportGenerator:
    """Generate OWASP ZAP style reports"""
    
    def __init__(self):
        self.init_database()
    
    def init_database(self):
        """Initialize SQLite database for reports"""
        conn = sqlite3.connect('spider_reports.db')
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS spider_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scan_id TEXT UNIQUE NOT NULL,
                target_url TEXT NOT NULL,
                scan_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                total_urls INTEGER,
                scan_duration REAL,
                report_data TEXT,
                risk_level TEXT,
                summary TEXT
            )
        ''')
        conn.commit()
        conn.close()
    
    def save_report(self, target_url: str, total_urls: int, duration: float, report_data: dict):
        """Save report to database (keep only latest 20)"""
        conn = sqlite3.connect('spider_reports.db')
        cursor = conn.cursor()

        # Generate unique scan ID
        scan_id = str(uuid.uuid4())

        # Remove old reports (keep only latest 20)
        cursor.execute('DELETE FROM spider_reports WHERE id NOT IN (SELECT id FROM spider_reports ORDER BY scan_time DESC LIMIT 20)')

        # Calculate risk level
        risk_level = self._calculate_risk_level(report_data)
        summary = self._generate_summary(report_data)

        # Insert new report
        cursor.execute('''
            INSERT INTO spider_reports (scan_id, target_url, total_urls, scan_duration, report_data, risk_level, summary)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (scan_id, target_url, total_urls, duration, json.dumps(report_data), risk_level, summary))

        conn.commit()
        conn.close()

        return scan_id
    
    def _calculate_risk_level(self, data: dict) -> str:
        """Calculate overall risk level"""
        risk_score = 0
        
        # Check for sensitive paths
        sensitive_paths = ['/admin', '/login', '/api', '/config', '/backup', '/test', '/dev']
        for url in data.get('discovered_urls', []):
            if any(path in url.lower() for path in sensitive_paths):
                risk_score += 1
        
        # Check for sensitive files
        sensitive_files = ['.env', 'config.php', 'phpinfo.php', 'debug.php', 'web.config']
        for url in data.get('discovered_urls', []):
            if any(file in url.lower() for file in sensitive_files):
                risk_score += 2
        
        if risk_score >= 10:
            return "HIGH"
        elif risk_score >= 5:
            return "MEDIUM"
        else:
            return "LOW"
    
    def _generate_summary(self, data: dict) -> str:
        """Generate executive summary"""
        total_urls = len(data.get('discovered_urls', []))
        forms = len(data.get('discovered_forms', []))
        apis = len(data.get('discovered_apis', []))
        
        summary = f"Discovered {total_urls} URLs, {forms} forms, {apis} API endpoints. "
        
        if total_urls > 50:
            summary += "High attack surface detected. "
        elif total_urls > 20:
            summary += "Moderate attack surface. "
        else:
            summary += "Limited attack surface. "
        
        return summary
    
    def generate_owasp_report(self, data: dict) -> dict:
        """Generate OWASP ZAP style detailed report"""
        report = {
            "scan_info": {
                "target": data.get('target', ''),
                "scan_time": datetime.now().isoformat(),
                "duration": data.get('duration', 0),
                "total_urls": len(data.get('discovered_urls', [])),
                "risk_level": self._calculate_risk_level(data)
            },
            "executive_summary": {
                "overview": self._generate_summary(data),
                "key_findings": self._get_key_findings(data),
                "recommendations": self._get_recommendations(data)
            },
            "discovered_resources": {
                "urls": self._categorize_urls(data.get('discovered_urls', [])),
                "forms": data.get('discovered_forms', []),
                "apis": data.get('discovered_apis', []),
                "parameters": list(data.get('discovered_parameters', [])),
                "directories": list(data.get('discovered_directories', [])),
                "files": list(data.get('discovered_files', [])),
                "assets": {
                    "js_files": list(data.get('discovered_js_files', [])),
                    "css_files": list(data.get('discovered_css_files', [])),
                    "images": list(data.get('discovered_images', [])),
                    "other_assets": list(data.get('discovered_assets', []))
                }
            },
            "security_analysis": {
                "sensitive_paths": self._find_sensitive_paths(data.get('discovered_urls', [])),
                "potential_vulnerabilities": self._identify_vulnerabilities(data),
                "attack_vectors": self._identify_attack_vectors(data)
            },
            "technical_details": {
                "crawl_depth": data.get('max_depth', 0),
                "pages_crawled": data.get('max_pages', 0),
                "discovery_methods": self._get_discovery_methods(data),
                "response_codes": self._analyze_response_codes(data)
            }
        }
        
        return report
    
    def _categorize_urls(self, urls: list) -> dict:
        """Categorize URLs by type and risk"""
        categories = {
            "high_risk": [],
            "medium_risk": [],
            "low_risk": [],
            "admin_panels": [],
            "api_endpoints": [],
            "login_pages": [],
            "config_files": [],
            "backup_files": [],
            "test_pages": [],
            "static_assets": []
        }
        
        for url in urls:
            url_lower = url.lower()
            
            # High risk
            if any(path in url_lower for path in ['/admin', '/administrator', '/wp-admin', '/phpmyadmin']):
                categories["admin_panels"].append(url)
                categories["high_risk"].append(url)
            elif any(file in url_lower for file in ['.env', 'config.php', 'phpinfo.php', 'debug.php']):
                categories["config_files"].append(url)
                categories["high_risk"].append(url)
            elif any(path in url_lower for path in ['/api', '/rest', '/graphql']):
                categories["api_endpoints"].append(url)
                categories["medium_risk"].append(url)
            elif any(path in url_lower for path in ['/login', '/signin', '/auth']):
                categories["login_pages"].append(url)
                categories["medium_risk"].append(url)
            elif any(file in url_lower for file in ['backup', 'old', 'archive', '.bak']):
                categories["backup_files"].append(url)
                categories["medium_risk"].append(url)
            elif any(path in url_lower for path in ['/test', '/testing', '/dev', '/staging']):
                categories["test_pages"].append(url)
                categories["medium_risk"].append(url)
            elif any(ext in url_lower for ext in ['.js', '.css', '.png', '.jpg', '.gif', '.ico']):
                categories["static_assets"].append(url)
                categories["low_risk"].append(url)
            else:
                categories["low_risk"].append(url)
        
        return categories
    
    def _find_sensitive_paths(self, urls: list) -> list:
        """Find sensitive paths that could be security risks"""
        sensitive = []
        sensitive_patterns = [
            '/admin', '/administrator', '/login', '/signin', '/api', '/config',
            '/backup', '/backups', '/test', '/testing', '/dev', '/development',
            '/staging', '/stage', '/.env', '/.git', '/.svn', '/phpinfo.php',
            '/debug.php', '/info.php', '/test.php', '/config.php', '/web.config'
        ]
        
        for url in urls:
            for pattern in sensitive_patterns:
                if pattern in url.lower():
                    sensitive.append({
                        "url": url,
                        "pattern": pattern,
                        "risk": "HIGH" if pattern in ['/admin', '/.env', '/phpinfo.php'] else "MEDIUM"
                    })
                    break
        
        return sensitive
    
    def _identify_vulnerabilities(self, data: dict) -> list:
        """Identify potential vulnerabilities"""
        vulnerabilities = []
        urls = data.get('discovered_urls', [])
        
        # Check for common vulnerable files
        vulnerable_files = {
            'phpinfo.php': 'Information disclosure - PHP configuration exposed',
            'debug.php': 'Debug information disclosure',
            'test.php': 'Test files may expose sensitive information',
            'config.php': 'Configuration files may contain credentials',
            '.env': 'Environment files may contain sensitive data',
            'web.config': 'IIS configuration may expose server details'
        }
        
        for url in urls:
            for file, description in vulnerable_files.items():
                if file in url.lower():
                    vulnerabilities.append({
                        "type": "Information Disclosure",
                        "severity": "HIGH",
                        "url": url,
                        "description": description
                    })
        
        # Check for admin panels
        admin_panels = [url for url in urls if any(panel in url.lower() for panel in ['/admin', '/administrator', '/wp-admin'])]
        if admin_panels:
            vulnerabilities.append({
                "type": "Admin Panel Exposure",
                "severity": "MEDIUM",
                "urls": admin_panels,
                "description": "Admin panels discovered - verify access controls"
            })
        
        return vulnerabilities
    
    def _identify_attack_vectors(self, data: dict) -> list:
        """Identify potential attack vectors"""
        attack_vectors = []
        urls = data.get('discovered_urls', [])
        forms = data.get('discovered_forms', [])
        
        # Form-based attacks
        if forms:
            attack_vectors.append({
                "type": "Form-based Attacks",
                "description": f"Found {len(forms)} forms - potential for XSS, CSRF, SQL injection",
                "targets": [form.get('action', '') for form in forms if form.get('action')]
            })
        
        # API endpoints
        api_urls = [url for url in urls if '/api' in url.lower()]
        if api_urls:
            attack_vectors.append({
                "type": "API Attacks",
                "description": f"Found {len(api_urls)} API endpoints - potential for injection, authentication bypass",
                "targets": api_urls
            })
        
        # Directory traversal
        dir_urls = [url for url in urls if any(path in url.lower() for path in ['/../', '/..\\', '/%2e%2e/'])]
        if dir_urls:
            attack_vectors.append({
                "type": "Directory Traversal",
                "description": "Potential directory traversal vulnerabilities",
                "targets": dir_urls
            })
        
        return attack_vectors
    
    def _get_key_findings(self, data: dict) -> list:
        """Get key findings from the scan"""
        findings = []
        urls = data.get('discovered_urls', [])
        
        total_urls = len(urls)
        findings.append(f"Total {total_urls} URLs discovered")
        
        # Count by category
        admin_count = len([url for url in urls if '/admin' in url.lower()])
        if admin_count > 0:
            findings.append(f"{admin_count} admin panels discovered")
        
        api_count = len([url for url in urls if '/api' in url.lower()])
        if api_count > 0:
            findings.append(f"{api_count} API endpoints found")
        
        form_count = len(data.get('discovered_forms', []))
        if form_count > 0:
            findings.append(f"{form_count} forms discovered")
        
        return findings
    
    def _get_recommendations(self, data: dict) -> list:
        """Get security recommendations"""
        recommendations = []
        urls = data.get('discovered_urls', [])
        
        # Check for sensitive files
        sensitive_files = [url for url in urls if any(file in url.lower() for file in ['.env', 'phpinfo.php', 'debug.php'])]
        if sensitive_files:
            recommendations.append("Remove or secure sensitive files: " + ", ".join(sensitive_files))
        
        # Check for admin panels
        admin_panels = [url for url in urls if '/admin' in url.lower()]
        if admin_panels:
            recommendations.append("Implement strong authentication for admin panels")
        
        # Check for test pages
        test_pages = [url for url in urls if any(path in url.lower() for path in ['/test', '/testing', '/dev'])]
        if test_pages:
            recommendations.append("Remove test and development pages from production")
        
        return recommendations
    
    def _get_discovery_methods(self, data: dict) -> list:
        """Get list of discovery methods used"""
        methods = ["HTML parsing", "Link extraction", "Form analysis"]
        
        if data.get('robots_txt_urls'):
            methods.append("robots.txt analysis")
        if data.get('sitemap_urls'):
            methods.append("sitemap.xml parsing")
        if data.get('script_src_urls'):
            methods.append("JavaScript analysis")
        
        return methods
    
    def _analyze_response_codes(self, data: dict) -> dict:
        """Analyze HTTP response codes"""
        # This would need actual response data
        return {
            "200": "OK",
            "404": "Not Found",
            "403": "Forbidden",
            "500": "Internal Server Error"
        }

class FastAJAXSpider:
    def __init__(self):
        self.discovered_urls = set()
        self.discovered_forms = []
        self.discovered_apis = []
        self.discovered_parameters = set()
        self.discovered_directories = set()
        self.discovered_files = set()
        self.discovered_js_files = set()
        self.discovered_css_files = set()
        self.discovered_images = set()
        self.discovered_assets = set()
        self.session = None
        self.robots_txt_urls = set()
        self.sitemap_urls = set()
        self.comments_urls = set()
        self.meta_refresh_urls = set()
        self.iframe_urls = set()
        self.script_src_urls = set()
        self.link_href_urls = set()
        self.background_image_urls = set()
        self.data_src_urls = set()
        self.action_urls = set()
        self.src_urls = set()
        self.report_generator = SpiderReportGenerator()

    def reset(self):
        """Reset all discovered data for new scan"""
        self.discovered_urls.clear()
        self.discovered_forms.clear()
        self.discovered_apis.clear()
        self.discovered_parameters.clear()
        self.discovered_directories.clear()
        self.discovered_files.clear()
        self.discovered_js_files.clear()
        self.discovered_css_files.clear()
        self.discovered_images.clear()
        self.discovered_assets.clear()
        self.robots_txt_urls.clear()
        self.sitemap_urls.clear()
        self.comments_urls.clear()
        self.meta_refresh_urls.clear()
        self.iframe_urls.clear()
        self.script_src_urls.clear()
        self.link_href_urls.clear()
        self.background_image_urls.clear()
        self.data_src_urls.clear()
        self.action_urls.clear()
        self.src_urls.clear()
        # Session will be created fresh for each scan

    def test_reset(self):
        """Test method to verify reset functionality"""
        # Add some test data
        self.discovered_urls.add("http://test.com/url1")
        self.discovered_urls.add("http://test.com/url2")
        self.discovered_forms.append({"url": "http://test.com/form1"})
        self.discovered_apis.append({"endpoint": "http://test.com/api1"})

        # Verify data is there
        assert len(self.discovered_urls) == 2
        assert len(self.discovered_forms) == 1
        assert len(self.discovered_apis) == 1

        # Reset
        self.reset()

        # Verify data is cleared
        assert len(self.discovered_urls) == 0
        assert len(self.discovered_forms) == 0
        assert len(self.discovered_apis) == 0

        print("✅ Reset test passed!")

    async def spider_website(self, target_url: str, max_depth: int = 3, max_pages: int = 500) -> Dict:
        """Powerful AJAX spider that discovers ALL URLs like OWASP ZAP"""
        try:
            start_time = time.time()
            
            # Parse target URL
            parsed_url = urlparse(target_url)
            base_domain = f"{parsed_url.scheme}://{parsed_url.netloc}"
            
            # Initialize session
            self.session = aiohttp.ClientSession(
                timeout=aiohttp.ClientTimeout(total=15),
                headers={
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Accept-Encoding': 'gzip, deflate',
                    'Connection': 'keep-alive',
                    'Upgrade-Insecure-Requests': '1'
                }
            )
            
            # Check robots.txt and sitemap
            await self._check_robots_and_sitemap(base_domain)
            
            # Start comprehensive crawling
            await self._crawl_page(target_url, base_domain, max_depth, max_pages)
            
            # Additional discovery methods
            await self._discover_additional_urls(base_domain)
            
            # Close session
            await self.session.close()
            
            # Calculate results
            end_time = time.time()
            duration = end_time - start_time
            
            # Combine all discovered URLs
            all_urls = set()
            all_urls.update(self.discovered_urls)
            all_urls.update(self.robots_txt_urls)
            all_urls.update(self.sitemap_urls)
            all_urls.update(self.comments_urls)
            all_urls.update(self.meta_refresh_urls)
            all_urls.update(self.iframe_urls)
            all_urls.update(self.script_src_urls)
            all_urls.update(self.link_href_urls)
            all_urls.update(self.background_image_urls)
            all_urls.update(self.data_src_urls)
            all_urls.update(self.action_urls)
            all_urls.update(self.src_urls)
            
            # Enhanced URL discovery - try more patterns
            await self._enhanced_url_discovery(target_url, base_domain)
            all_urls.update(self.discovered_urls)
            
            # Prepare data for report - transform to frontend expected format
            discovered_endpoints = []
            for url in list(all_urls):
                # Determine method based on URL patterns or default to GET
                method = 'GET'
                if any(api_url in url.lower() for api_url in ['/api/', '/rest/', '/ajax/', '/json/']):
                    method = 'POST'  # Assume POST for API endpoints

                # Create endpoint object in frontend expected format
                endpoint = {
                    'url': url,
                    'method': method,
                    'status_code': 200,  # Default status
                    'content_type': 'text/html',  # Default content type
                    'response_size': 0,  # Unknown size
                    'parameters': [],  # Extracted parameters if any
                    'forms_count': 0,  # Will be calculated from discovered_forms
                    'ajax_calls_count': 0,  # Will be calculated from discovered_apis
                    'response_time': 0.1  # Default response time
                }
                discovered_endpoints.append(endpoint)

            # Count forms and APIs for each endpoint if they match
            for endpoint in discovered_endpoints:
                endpoint_url = endpoint['url']
                # Count forms that might be on this URL
                endpoint['forms_count'] = len([form for form in self.discovered_forms if form.get('url', '').startswith(endpoint_url)])
                # Count APIs that might be on this URL
                endpoint['ajax_calls_count'] = len([api for api in self.discovered_apis if api.get('endpoint', '').startswith(endpoint_url)])

            scan_data = {
                'success': True,
                'target_url': target_url,
                'discovered_endpoints': discovered_endpoints,
                'total_requests': len(all_urls),
                'ajax_calls': self.discovered_apis,
                'forms_found': self.discovered_forms,
                'javascript_errors': [],  # No JS errors in this implementation
                'scan_duration': round(duration, 2)
            }
            
            # Generate OWASP ZAP style report
            owasp_report = self.report_generator.generate_owasp_report(scan_data)

            # Save report to database and get scan_id
            scan_id = self.report_generator.save_report(target_url, len(all_urls), duration, scan_data)

            # Add scan_id to result
            scan_data['scan_id'] = scan_id

            # Return scan data in frontend expected format
            return scan_data
            
        except Exception as e:
            logger.error(f"AJAX Spider error: {e}")
            return {
                'success': False,
                'target_url': target_url,
                'discovered_endpoints': [],
                'total_requests': 0,
                'ajax_calls': [],
                'forms_found': [],
                'javascript_errors': [],
                'scan_duration': 0,
                'error_message': str(e)
            }
    
    async def _crawl_page(self, url: str, base_domain: str, max_depth: int, max_pages: int):
        """Comprehensive page crawling with ALL URL extraction methods"""
        if len(self.discovered_urls) >= max_pages:
            return
            
        try:
            async with self.session.get(url) as response:
                if response.status == 200:
                    content = await response.text()
                    
                    # Add to discovered URLs
                    self.discovered_urls.add(url)
                    
                    # Parse with BeautifulSoup for better extraction
                    soup = BeautifulSoup(content, 'html.parser')
                    
                    # Extract ALL types of URLs
                    self._extract_all_urls(content, base_domain, soup)
                    
                    # Extract forms
                    forms = self._extract_forms(content, url)
                    self.discovered_forms.extend(forms)
                    
                    # Extract API endpoints
                    apis = self._extract_api_endpoints(content, base_domain)
                    self.discovered_apis.extend(apis)
                    
                    # Extract parameters from URLs
                    self._extract_parameters_from_url(url)
                    
                    # Follow links (increased limit for better coverage)
                    if max_depth > 0:
                        links = self._extract_links(content, base_domain)
                        for link in links[:50]:  # Process up to 50 links per page for better coverage
                            if link not in self.discovered_urls:
                                await self._crawl_page(link, base_domain, max_depth - 1, max_pages)
                                
        except Exception as e:
            logger.warning(f"Failed to crawl {url}: {e}")
    
    async def _check_robots_and_sitemap(self, base_domain: str):
        """Check robots.txt and sitemap for additional URLs"""
        try:
            # Check robots.txt
            robots_url = f"{base_domain}/robots.txt"
            async with self.session.get(robots_url) as response:
                if response.status == 200:
                    content = await response.text()
                    # Extract URLs from robots.txt
                    for line in content.split('\n'):
                        if line.strip().startswith('Disallow:') or line.strip().startswith('Allow:'):
                            path = line.split(':', 1)[1].strip()
                            if path and not path.startswith('*'):
                                full_url = urljoin(base_domain, path)
                                self.robots_txt_urls.add(full_url)
            
            # Check sitemap.xml
            sitemap_urls = [
                f"{base_domain}/sitemap.xml",
                f"{base_domain}/sitemap_index.xml",
                f"{base_domain}/sitemap-index.xml"
            ]
            
            for sitemap_url in sitemap_urls:
                try:
                    async with self.session.get(sitemap_url) as response:
                        if response.status == 200:
                            content = await response.text()
                            # Extract URLs from sitemap
                            url_pattern = r'<loc>(.*?)</loc>'
                            matches = re.findall(url_pattern, content, re.IGNORECASE)
                            for match in matches:
                                self.sitemap_urls.add(match.strip())
                except:
                    continue
                    
        except Exception as e:
            logger.warning(f"Failed to check robots/sitemap: {e}")
    
    async def _discover_additional_urls(self, base_domain: str):
        """Discover additional URLs using various methods"""
        try:
            # Extended common directory and file patterns
            common_paths = [
                # Admin panels
                '/admin', '/administrator', '/admin.php', '/admin.html', '/admin.asp',
                '/wp-admin', '/wp-content', '/wp-includes', '/wordpress', '/phpmyadmin',
                '/cpanel', '/controlpanel', '/panel', '/dashboard', '/control',
                
                # Authentication
                '/login', '/signin', '/signup', '/register', '/auth', '/authentication',
                '/login.php', '/login.html', '/signin.php', '/auth.php',
                
                # API endpoints
                '/api', '/api/v1', '/api/v2', '/api/v3', '/rest', '/graphql',
                '/api.php', '/api.json', '/api.xml', '/api/health', '/api/status',
                
                # Configuration files
                '/config', '/configuration', '/settings', '/options', '/config.php',
                '/config.ini', '/config.xml', '/web.config', '/.env', '/.htaccess',
                '/.htpasswd', '/.git', '/.svn', '/.gitignore', '/.env.local',
                
                # Backup and archives
                '/backup', '/backups', '/old', '/archive', '/archives', '/temp', '/tmp',
                '/bak', '/backup.sql', '/backup.zip', '/backup.tar.gz',
                
                # Development and testing
                '/test', '/testing', '/dev', '/development', '/staging', '/stage',
                '/test.php', '/debug.php', '/info.php', '/phpinfo.php',
                
                # File uploads
                '/upload', '/uploads', '/files', '/documents', '/images', '/img',
                '/media', '/static', '/assets', '/public', '/private',
                
                # Common files
                '/index.php', '/index.html', '/index.asp', '/index.aspx',
                '/home.php', '/main.php', '/default.php', '/start.php',
                '/robots.txt', '/sitemap.xml', '/crossdomain.xml', '/favicon.ico',
                '/humans.txt', '/security.txt', '/.well-known',
                
                # Security testing
                '/security', '/secure', '/protected', '/hidden', '/secret',
                '/internal', '/private', '/confidential', '/restricted',
                
                # CMS specific
                '/wp-login.php', '/wp-admin/admin.php', '/wp-content/uploads',
                '/administrator/index.php', '/administrator/login.php',
                '/user/login', '/user/register', '/user/profile',
                
                # Framework specific
                '/app', '/application', '/src', '/lib', '/vendor', '/composer.json',
                '/package.json', '/yarn.lock', '/package-lock.json',
                
                # Database files
                '/database', '/db', '/sql', '/mysql', '/postgresql',
                '/database.php', '/db.php', '/connection.php',
                
                # Log files
                '/logs', '/log', '/error.log', '/access.log', '/debug.log',
                '/application.log', '/system.log', '/security.log'
            ]
            
            # Test common paths with different HTTP methods
            for path in common_paths:
                test_url = f"{base_domain}{path}"
                try:
                    # Try GET request
                    async with self.session.get(test_url) as response:
                        if response.status in [200, 301, 302, 403, 401, 500]:
                            self.discovered_urls.add(test_url)
                            self._categorize_url(test_url)
                            
                            # If it's a directory, try common files in it
                            if response.status == 200 and path.endswith('/'):
                                await self._test_directory_contents(test_url)
                                
                except:
                    continue
                    
        except Exception as e:
            logger.warning(f"Failed to discover additional URLs: {e}")
    
    async def _test_directory_contents(self, directory_url: str):
        """Test common files in discovered directories"""
        common_files = [
            'index.php', 'index.html', 'index.asp', 'index.aspx',
            'default.php', 'home.php', 'main.php', 'start.php',
            'admin.php', 'login.php', 'config.php', 'test.php',
            'readme.txt', 'readme.md', 'changelog.txt', 'version.txt',
            'robots.txt', 'sitemap.xml', 'crossdomain.xml'
        ]
        
        for file in common_files:
            test_url = f"{directory_url.rstrip('/')}/{file}"
            try:
                async with self.session.get(test_url) as response:
                    if response.status in [200, 301, 302, 403, 401]:
                        self.discovered_urls.add(test_url)
                        self._categorize_url(test_url)
            except:
                continue
    
    async def _enhanced_url_discovery(self, target_url: str, base_domain: str):
        """Enhanced URL discovery using advanced techniques"""
        try:
            # Try different URL patterns and variations
            url_variations = [
                # Add common subdirectories
                f"{base_domain}/app", f"{base_domain}/application", f"{base_domain}/src",
                f"{base_domain}/lib", f"{base_domain}/vendor", f"{base_domain}/public",
                f"{base_domain}/private", f"{base_domain}/secure", f"{base_domain}/internal",
                
                # Try different file extensions
                f"{base_domain}/index.php", f"{base_domain}/index.html", f"{base_domain}/index.asp",
                f"{base_domain}/default.php", f"{base_domain}/home.php", f"{base_domain}/main.php",
                
                # Try common API patterns
                f"{base_domain}/api/v1", f"{base_domain}/api/v2", f"{base_domain}/api/health",
                f"{base_domain}/rest", f"{base_domain}/graphql", f"{base_domain}/swagger",
                
                # Try common admin patterns
                f"{base_domain}/admin", f"{base_domain}/administrator", f"{base_domain}/wp-admin",
                f"{base_domain}/cpanel", f"{base_domain}/controlpanel", f"{base_domain}/panel",
                
                # Try common authentication patterns
                f"{base_domain}/login", f"{base_domain}/signin", f"{base_domain}/auth",
                f"{base_domain}/user/login", f"{base_domain}/user/signin", f"{base_domain}/user/auth",
                
                # Try common configuration patterns
                f"{base_domain}/config", f"{base_domain}/settings", f"{base_domain}/options",
                f"{base_domain}/.env", f"{base_domain}/.htaccess", f"{base_domain}/web.config",
                
                # Try common backup patterns
                f"{base_domain}/backup", f"{base_domain}/backups", f"{base_domain}/old",
                f"{base_domain}/archive", f"{base_domain}/temp", f"{base_domain}/tmp",
                
                # Try common development patterns
                f"{base_domain}/test", f"{base_domain}/testing", f"{base_domain}/dev",
                f"{base_domain}/development", f"{base_domain}/staging", f"{base_domain}/stage",
                
                # Try common file patterns
                f"{base_domain}/upload", f"{base_domain}/uploads", f"{base_domain}/files",
                f"{base_domain}/documents", f"{base_domain}/images", f"{base_domain}/media",
                
                # Try common static patterns
                f"{base_domain}/static", f"{base_domain}/assets", f"{base_domain}/css",
                f"{base_domain}/js", f"{base_domain}/javascript", f"{base_domain}/styles",
                
                # Try common security patterns
                f"{base_domain}/security", f"{base_domain}/secure", f"{base_domain}/protected",
                f"{base_domain}/hidden", f"{base_domain}/secret", f"{base_domain}/internal",
                
                # Try common database patterns
                f"{base_domain}/database", f"{base_domain}/db", f"{base_domain}/sql",
                f"{base_domain}/mysql", f"{base_domain}/postgresql", f"{base_domain}/mongodb",
                
                # Try common log patterns
                f"{base_domain}/logs", f"{base_domain}/log", f"{base_domain}/error.log",
                f"{base_domain}/access.log", f"{base_domain}/debug.log", f"{base_domain}/application.log"
            ]
            
            # Test all variations
            for url in url_variations:
                try:
                    async with self.session.get(url) as response:
                        if response.status in [200, 301, 302, 403, 401, 500]:
                            self.discovered_urls.add(url)
                            self._categorize_url(url)
                            
                            # If it's a directory, test contents
                            if response.status == 200 and url.endswith('/'):
                                await self._test_directory_contents(url)
                                
                except:
                    continue
                    
        except Exception as e:
            logger.warning(f"Enhanced URL discovery failed: {e}")
    
    def _extract_all_urls(self, content: str, base_domain: str, soup: BeautifulSoup):
        """Extract ALL possible URLs from content using multiple methods"""
        
        # 1. Extract from href attributes
        for link in soup.find_all('a', href=True):
            href = link['href']
            full_url = urljoin(base_domain, href)
            if self._is_valid_url(full_url, base_domain):
                self.link_href_urls.add(full_url)
                self._categorize_url(full_url)
        
        # 2. Extract from src attributes
        for tag in soup.find_all(['img', 'script', 'iframe', 'embed', 'object', 'source']):
            if 'src' in tag.attrs:
                src = tag['src']
                full_url = urljoin(base_domain, src)
                if self._is_valid_url(full_url, base_domain):
                    self.src_urls.add(full_url)
                    self._categorize_url(full_url)
        
        # 3. Extract from action attributes (forms)
        for form in soup.find_all('form', action=True):
            action = form['action']
            full_url = urljoin(base_domain, action)
            if self._is_valid_url(full_url, base_domain):
                self.action_urls.add(full_url)
                self._categorize_url(full_url)
        
        # 4. Extract from data-src attributes
        for tag in soup.find_all(attrs={'data-src': True}):
            data_src = tag['data-src']
            full_url = urljoin(base_domain, data_src)
            if self._is_valid_url(full_url, base_domain):
                self.data_src_urls.add(full_url)
                self._categorize_url(full_url)
        
        # 5. Extract from background-image CSS
        style_pattern = r'background-image\s*:\s*url\(["\']?([^"\']+)["\']?\)'
        matches = re.findall(style_pattern, content, re.IGNORECASE)
        for match in matches:
            full_url = urljoin(base_domain, match)
            if self._is_valid_url(full_url, base_domain):
                self.background_image_urls.add(full_url)
                self._categorize_url(full_url)
        
        # 6. Extract from meta refresh
        for meta in soup.find_all('meta', attrs={'http-equiv': 'refresh'}):
            content_attr = meta.get('content', '')
            if 'url=' in content_attr.lower():
                url_part = content_attr.split('url=', 1)[1].strip()
                full_url = urljoin(base_domain, url_part)
                if self._is_valid_url(full_url, base_domain):
                    self.meta_refresh_urls.add(full_url)
                    self._categorize_url(full_url)
        
        # 7. Extract from iframe src
        for iframe in soup.find_all('iframe', src=True):
            src = iframe['src']
            full_url = urljoin(base_domain, src)
            if self._is_valid_url(full_url, base_domain):
                self.iframe_urls.add(full_url)
                self._categorize_url(full_url)
        
        # 8. Extract from JavaScript (comprehensive patterns)
        js_patterns = [
            r'["\']([^"\']*\.(?:php|asp|aspx|jsp|html|htm|js|css|xml|json|txt|pdf|doc|docx|xls|xlsx|ppt|pptx))["\']',
            r'["\']([^"\']*/(?:admin|login|api|dashboard|panel|manage|control|upload|files|images|css|js|assets|static|public|private|secure|protected|config|settings|backup|test|dev|staging))["\']',
            r'["\']([^"\']*/(?:[a-zA-Z0-9_-]+\.(?:php|asp|aspx|jsp|html|htm|js|css|xml|json|txt|pdf|doc|docx|xls|xlsx|ppt|pptx)))["\']',
            r'["\']([^"\']*/(?:[a-zA-Z0-9_-]+/))["\']',
            r'["\']([^"\']*/(?:[a-zA-Z0-9_-]+))["\']'
        ]
        
        for pattern in js_patterns:
            matches = re.findall(pattern, content, re.IGNORECASE)
            for match in matches:
                full_url = urljoin(base_domain, match)
                if self._is_valid_url(full_url, base_domain):
                    self.script_src_urls.add(full_url)
                    self._categorize_url(full_url)
        
        # 9. Extract from HTML comments
        comment_pattern = r'<!--.*?([^"\']*\.(?:php|asp|aspx|jsp|html|htm|js|css|xml|json|txt|pdf|doc|docx|xls|xlsx|ppt|pptx)).*?-->'
        matches = re.findall(comment_pattern, content, re.IGNORECASE | re.DOTALL)
        for match in matches:
            full_url = urljoin(base_domain, match.strip())
            if self._is_valid_url(full_url, base_domain):
                self.comments_urls.add(full_url)
                self._categorize_url(full_url)
    
    def _categorize_url(self, url: str):
        """Categorize URL by type"""
        url_lower = url.lower()
        
        if any(ext in url_lower for ext in ['.js', '.javascript']):
            self.discovered_js_files.add(url)
        elif any(ext in url_lower for ext in ['.css', '.stylesheet']):
            self.discovered_css_files.add(url)
        elif any(ext in url_lower for ext in ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.webp', '.bmp']):
            self.discovered_images.add(url)
        elif any(ext in url_lower for ext in ['.php', '.asp', '.aspx', '.jsp', '.html', '.htm']):
            self.discovered_files.add(url)
        elif url.endswith('/'):
            self.discovered_directories.add(url)
        else:
            self.discovered_assets.add(url)
    
    def _is_valid_url(self, url: str, base_domain: str) -> bool:
        """Check if URL is valid and within scope"""
        try:
            parsed_url = urlparse(url)
            parsed_base = urlparse(base_domain)
            
            # Must be HTTP/HTTPS
            if parsed_url.scheme not in ['http', 'https']:
                return False
                
            # Must be same domain
            if parsed_url.netloc != parsed_base.netloc:
                return False
                
            # Avoid common non-content URLs but include more file types
            excluded_extensions = ['.woff', '.woff2', '.ttf', '.eot']
            if any(url.lower().endswith(ext) for ext in excluded_extensions):
                return False
                
            return True
            
        except Exception:
            return False
    
    def _extract_parameters_from_url(self, url: str):
        """Extract parameters from URL"""
        try:
            parsed_url = urlparse(url)
            if parsed_url.query:
                params = parse_qs(parsed_url.query)
                for param in params.keys():
                    self.discovered_parameters.add(param)
        except Exception:
            pass
    
    def _extract_links(self, content: str, base_domain: str) -> List[str]:
        """Extract all links from HTML content"""
        links = []
        
        # Find href attributes
        href_pattern = r'href=["\']([^"\']+)["\']'
        href_matches = re.findall(href_pattern, content, re.IGNORECASE)
        
        for href in href_matches:
            if href.startswith('http') or href.startswith('/'):
                full_url = urljoin(base_domain, href)
                if base_domain in full_url:
                    links.append(full_url)
        
        # Find JavaScript links
        js_pattern = r'window\.location\.href\s*=\s*["\']([^"\']+)["\']'
        js_matches = re.findall(js_pattern, content, re.IGNORECASE)
        
        for js_link in js_matches:
            full_url = urljoin(base_domain, js_link)
            if base_domain in full_url:
                links.append(full_url)
        
        return list(set(links))
    
    def _extract_forms(self, content: str, base_url: str) -> List[Dict]:
        """Extract forms and their parameters"""
        forms = []
        
        # Find form tags
        form_pattern = r'<form[^>]*>(.*?)</form>'
        form_matches = re.findall(form_pattern, content, re.DOTALL | re.IGNORECASE)
        
        for form_content in form_matches:
            form_data = {
                'url': base_url,
                'method': 'GET',
                'action': '',
                'inputs': []
            }
            
            # Extract method
            method_match = re.search(r'method=["\']([^"\']+)["\']', form_content, re.IGNORECASE)
            if method_match:
                form_data['method'] = method_match.group(1).upper()
            
            # Extract action
            action_match = re.search(r'action=["\']([^"\']+)["\']', form_content, re.IGNORECASE)
            if action_match:
                form_data['action'] = action_match.group(1)
            
            # Extract input fields
            input_pattern = r'<input[^>]*name=["\']([^"\']+)["\'][^>]*>'
            input_matches = re.findall(input_pattern, form_content, re.IGNORECASE)
            
            for input_name in input_matches:
                form_data['inputs'].append({
                    'name': input_name,
                    'type': 'text'  # Default type
                })
            
            if form_data['inputs']:
                forms.append(form_data)
        
        return forms
    
    def _extract_api_endpoints(self, content: str, base_domain: str) -> List[Dict]:
        """Extract API endpoints from JavaScript and AJAX calls"""
        apis = []
        
        # Find fetch calls
        fetch_pattern = r'fetch\(["\']([^"\']+)["\']'
        fetch_matches = re.findall(fetch_pattern, content, re.IGNORECASE)
        
        for endpoint in fetch_matches:
            if endpoint.startswith('/') or base_domain in endpoint:
                apis.append({
                    'endpoint': urljoin(base_domain, endpoint),
                    'method': 'GET',
                    'type': 'fetch'
                })
        
        # Find XMLHttpRequest calls
        xhr_pattern = r'\.open\(["\']([^"\']+)["\'],\s*["\']([^"\']+)["\']'
        xhr_matches = re.findall(xhr_pattern, content, re.IGNORECASE)
        
        for method, endpoint in xhr_matches:
            if endpoint.startswith('/') or base_domain in endpoint:
                apis.append({
                    'endpoint': urljoin(base_domain, endpoint),
                    'method': method.upper(),
                    'type': 'xhr'
                })
        
        # Find $.ajax calls
        ajax_pattern = r'\$\.ajax\([^}]*url\s*:\s*["\']([^"\']+)["\']'
        ajax_matches = re.findall(ajax_pattern, content, re.IGNORECASE)
        
        for endpoint in ajax_matches:
            if endpoint.startswith('/') or base_domain in endpoint:
                apis.append({
                    'endpoint': urljoin(base_domain, endpoint),
                    'method': 'GET',
                    'type': 'jquery'
                })
        
        return apis

class AJAXSpiderAttack:
    def __init__(self):
        self.spider = FastAJAXSpider()
    
    async def execute_attack(self, target: str, **kwargs) -> Dict:
        """Execute AJAX Spider attack"""
        try:
            # Reset spider data before new scan
            self.spider.reset()

            # Get parameters
            max_depth = kwargs.get('max_depth', 2)
            max_pages = kwargs.get('max_pages', 200)

            # Start spider
            result = await self.spider.spider_website(target, max_depth, max_pages)

            return result

        except Exception as e:
            logger.error(f"AJAX Spider attack failed: {e}")
            return {
                'success': False,
                'target_url': target,
                'discovered_endpoints': [],
                'total_requests': 0,
                'ajax_calls': [],
                'forms_found': [],
                'javascript_errors': [],
                'scan_duration': 0,
                'error_message': str(e)
            }

# Create attack instance
ajax_spider_attack = AJAXSpiderAttack()