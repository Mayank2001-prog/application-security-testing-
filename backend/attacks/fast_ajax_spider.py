"""
Fast AJAX Spider for Security Testing
Optimized for speed and efficiency using Playwright
"""

import asyncio
import json
import logging
import time
from typing import List, Dict, Set, Optional, Any
from urllib.parse import urljoin, urlparse
from dataclasses import dataclass
import aiohttp
from playwright.async_api import async_playwright, Browser, Page
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

logger = logging.getLogger(__name__)

@dataclass
class FastEndpoint:
    """Fast endpoint discovery result"""
    url: str
    method: str
    status_code: int
    content_type: str
    response_size: int
    parameters: List[str]
    forms: List[Dict]
    ajax_calls: List[Dict]
    discovered_at: float
    response_time: float

@dataclass
class FastSpiderResult:
    """Fast spider scan result"""
    target_url: str
    discovered_endpoints: List[FastEndpoint]
    total_requests: int
    ajax_calls: List[Dict]
    forms_found: List[Dict]
    javascript_errors: List[str]
    scan_duration: float
    success: bool
    error_message: Optional[str] = None

class FastAJAXSpider:
    """Ultra-fast AJAX Spider using Playwright"""
    
    def __init__(self, headless: bool = True, timeout: int = 15):
        self.headless = headless
        self.timeout = timeout
        self.browser: Optional[Browser] = None
        self.page: Optional[Page] = None
        self.discovered_urls: Set[str] = set()
        self.ajax_calls: List[Dict] = []
        self.forms_found: List[Dict] = []
        self.javascript_errors: List[str] = []
        self.network_requests: List[Dict] = []
        
    async def _setup_browser(self) -> bool:
        """Setup Playwright browser with network monitoring"""
        try:
            playwright = await async_playwright().start()
            
            # Browser options for speed
            browser_options = {
                'headless': self.headless,
                'args': [
                    '--no-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-gpu',
                    '--disable-extensions',
                    '--disable-plugins',
                    '--disable-images',  # Speed up by not loading images
                    '--disable-javascript',  # We'll enable selectively
                    '--disable-web-security',
                    '--allow-running-insecure-content',
                    '--memory-pressure-off',
                    '--max_old_space_size=2048',
                    '--disable-background-timer-throttling',
                    '--disable-backgrounding-occluded-windows',
                    '--disable-renderer-backgrounding'
                ]
            }
            
            self.browser = await playwright.chromium.launch(**browser_options)
            
            # Create page with network monitoring
            self.page = await self.browser.new_page()
            
            # Set timeouts
            self.page.set_default_timeout(self.timeout * 1000)
            self.page.set_default_navigation_timeout(self.timeout * 1000)
            
            # Enable JavaScript for AJAX
            await self.page.add_init_script("""
                // Override console.error to catch JS errors
                const originalError = console.error;
                console.error = function(...args) {
                    window.jsErrors = window.jsErrors || [];
                    window.jsErrors.push(args.join(' '));
                    originalError.apply(console, args);
                };
            """)
            
            # Monitor network requests
            self.page.on('request', self._on_request)
            self.page.on('response', self._on_response)
            
            logger.info("Playwright browser setup successful")
            return True
            
        except Exception as e:
            logger.error(f"Failed to setup browser: {e}")
            return False
    
    def _on_request(self, request):
        """Handle network requests"""
        self.network_requests.append({
            'url': request.url,
            'method': request.method,
            'headers': request.headers,
            'post_data': request.post_data,
            'timestamp': time.time(),
            'type': 'request'
        })
    
    def _on_response(self, response):
        """Handle network responses"""
        self.network_requests.append({
            'url': response.url,
            'status': response.status,
            'headers': response.headers,
            'timestamp': time.time(),
            'type': 'response'
        })
    
    async def _discover_links_fast(self, base_url: str) -> List[str]:
        """Fast link discovery using Playwright"""
        links = []
        try:
            # Get all links
            link_elements = await self.page.query_selector_all('a[href]')
            for element in link_elements:
                href = await element.get_attribute('href')
                if href:
                    full_url = urljoin(base_url, href)
                    if self._is_valid_url(full_url, base_url):
                        links.append(full_url)
            
            # Get form actions
            form_elements = await self.page.query_selector_all('form[action]')
            for form in form_elements:
                action = await form.get_attribute('action')
                if action:
                    full_url = urljoin(base_url, action)
                    if self._is_valid_url(full_url, base_url):
                        links.append(full_url)
            
            # Get JavaScript-generated links
            js_links = await self.page.evaluate("""
                () => {
                    const links = [];
                    const elements = document.querySelectorAll('*');
                    for (const element of elements) {
                        const onclick = element.getAttribute('onclick');
                        if (onclick && (onclick.includes('location') || onclick.includes('window.open'))) {
                            links.push(onclick);
                        }
                    }
                    return links;
                }
            """)
            
            # Extract URLs from JavaScript
            import re
            for js_link in js_links:
                urls = re.findall(r'["\']([^"\']*http[^"\']*)["\']', js_link)
                for url in urls:
                    if self._is_valid_url(url, base_url):
                        links.append(url)
                        
        except Exception as e:
            logger.error(f"Link discovery error: {e}")
            
        return list(set(links))
    
    async def _discover_forms_fast(self) -> List[Dict]:
        """Fast form discovery"""
        forms = []
        try:
            form_elements = await self.page.query_selector_all('form')
            
            for i, form in enumerate(form_elements):
                form_data = {
                    'id': await form.get_attribute('id') or f"form_{i}",
                    'action': await form.get_attribute('action') or "",
                    'method': await form.get_attribute('method') or "GET",
                    'inputs': [],
                    'buttons': []
                }
                
                # Get input fields
                inputs = await form.query_selector_all('input')
                for inp in inputs:
                    input_data = {
                        'name': await inp.get_attribute('name') or "",
                        'type': await inp.get_attribute('type') or "text",
                        'value': await inp.get_attribute('value') or "",
                        'placeholder': await inp.get_attribute('placeholder') or "",
                        'required': await inp.get_attribute('required') is not None
                    }
                    form_data['inputs'].append(input_data)
                
                # Get textareas
                textareas = await form.query_selector_all('textarea')
                for textarea in textareas:
                    textarea_data = {
                        'name': await textarea.get_attribute('name') or "",
                        'type': 'textarea',
                        'value': await textarea.get_attribute('value') or "",
                        'placeholder': await textarea.get_attribute('placeholder') or "",
                        'required': await textarea.get_attribute('required') is not None
                    }
                    form_data['inputs'].append(textarea_data)
                
                forms.append(form_data)
                
        except Exception as e:
            logger.error(f"Form discovery error: {e}")
            
        return forms
    
    async def _discover_ajax_calls_fast(self) -> List[Dict]:
        """Fast AJAX call discovery"""
        ajax_calls = []
        
        try:
            # Filter network requests for AJAX calls
            for req in self.network_requests:
                if req['type'] == 'request':
                    # Check if it's an AJAX call
                    if req['method'] in ['POST', 'PUT', 'DELETE', 'PATCH']:
                        ajax_calls.append({
                            'url': req['url'],
                            'method': req['method'],
                            'headers': req['headers'],
                            'post_data': req['post_data'],
                            'timestamp': req['timestamp']
                        })
                    elif 'ajax' in req['url'].lower() or 'api' in req['url'].lower():
                        ajax_calls.append({
                            'url': req['url'],
                            'method': req['method'],
                            'headers': req['headers'],
                            'post_data': req['post_data'],
                            'timestamp': req['timestamp']
                        })
                        
        except Exception as e:
            logger.error(f"AJAX discovery error: {e}")
            
        return ajax_calls
    
    def _is_valid_url(self, url: str, base_url: str) -> bool:
        """Check if URL is valid and within scope"""
        try:
            parsed_url = urlparse(url)
            parsed_base = urlparse(base_url)
            
            # Must be HTTP/HTTPS
            if parsed_url.scheme not in ['http', 'https']:
                return False
                
            # Must be same domain
            if parsed_url.netloc != parsed_base.netloc:
                return False
                
            # Avoid common non-content URLs
            excluded_extensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.woff', '.woff2']
            if any(url.lower().endswith(ext) for ext in excluded_extensions):
                return False
                
            return True
            
        except Exception:
            return False
    
    async def _test_endpoint_fast(self, url: str, method: str = "GET") -> Optional[FastEndpoint]:
        """Fast endpoint testing"""
        try:
            start_time = time.time()
            
            async with aiohttp.ClientSession() as session:
                headers = {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Connection': 'keep-alive',
                }
                
                async with session.request(method, url, headers=headers, timeout=10) as response:
                    content = await response.read()
                    response_time = time.time() - start_time
                    
                    # Extract parameters
                    parsed_url = urlparse(url)
                    parameters = []
                    if parsed_url.query:
                        parameters = [param.split('=')[0] for param in parsed_url.query.split('&')]
                    
                    return FastEndpoint(
                        url=url,
                        method=method,
                        status_code=response.status,
                        content_type=response.headers.get('content-type', ''),
                        response_size=len(content),
                        parameters=parameters,
                        forms=[],  # Will be filled separately
                        ajax_calls=[],  # Will be filled separately
                        discovered_at=time.time(),
                        response_time=response_time
                    )
                    
        except Exception as e:
            logger.error(f"Error testing endpoint {url}: {e}")
            return None
    
    async def crawl_fast(self, target_url: str, max_depth: int = 2, max_pages: int = 30) -> FastSpiderResult:
        """Ultra-fast crawling method"""
        start_time = time.time()
        
        try:
            if not await self._setup_browser():
                return FastSpiderResult(
                    target_url=target_url,
                    discovered_endpoints=[],
                    total_requests=0,
                    ajax_calls=[],
                    forms_found=[],
                    javascript_errors=[],
                    scan_duration=0,
                    success=False,
                    error_message="Failed to setup browser"
                )
            
            # Start fast crawling
            urls_to_visit = [target_url]
            visited_urls = set()
            discovered_endpoints = []
            
            depth = 0
            while urls_to_visit and depth < max_depth and len(visited_urls) < max_pages:
                current_url = urls_to_visit.pop(0)
                
                if current_url in visited_urls:
                    continue
                    
                visited_urls.add(current_url)
                logger.info(f"Fast crawling: {current_url}")
                
                try:
                    # Load page
                    await self.page.goto(current_url, wait_until='domcontentloaded')
                    
                    # Wait for AJAX calls (shorter wait for speed)
                    await asyncio.sleep(2)
                    
                    # Discover forms
                    forms = await self._discover_forms_fast()
                    self.forms_found.extend(forms)
                    
                    # Discover AJAX calls
                    ajax_calls = await self._discover_ajax_calls_fast()
                    self.ajax_calls.extend(ajax_calls)
                    
                    # Test current endpoint
                    endpoint = await self._test_endpoint_fast(current_url)
                    if endpoint:
                        endpoint.forms = forms
                        endpoint.ajax_calls = ajax_calls
                        discovered_endpoints.append(endpoint)
                    
                    # Discover new links
                    new_links = await self._discover_links_fast(target_url)
                    for link in new_links:
                        if link not in visited_urls and link not in urls_to_visit:
                            urls_to_visit.append(link)
                    
                    # Test discovered AJAX endpoints
                    for ajax_call in ajax_calls:
                        ajax_url = ajax_call['url']
                        if ajax_url not in visited_urls:
                            endpoint = await self._test_endpoint_fast(ajax_url, ajax_call['method'])
                            if endpoint:
                                discovered_endpoints.append(endpoint)
                    
                except Exception as e:
                    logger.error(f"Error crawling {current_url}: {e}")
                    self.javascript_errors.append(f"{current_url}: {str(e)}")
                
                depth += 1
            
            # Cleanup
            if self.browser:
                await self.browser.close()
            
            scan_duration = time.time() - start_time
            
            return FastSpiderResult(
                target_url=target_url,
                discovered_endpoints=discovered_endpoints,
                total_requests=len(discovered_endpoints),
                ajax_calls=self.ajax_calls,
                forms_found=self.forms_found,
                javascript_errors=self.javascript_errors,
                scan_duration=scan_duration,
                success=True
            )
            
        except Exception as e:
            logger.error(f"Fast AJAX Spider error: {e}")
            if self.browser:
                await self.browser.close()
                
            return FastSpiderResult(
                target_url=target_url,
                discovered_endpoints=[],
                total_requests=0,
                ajax_calls=[],
                forms_found=[],
                javascript_errors=[],
                scan_duration=time.time() - start_time,
                success=False,
                error_message=str(e)
            )

async def run_fast_ajax_spider(target_url: str, headless: bool = True, max_depth: int = 2, max_pages: int = 30) -> Dict[str, Any]:
    """Run fast AJAX Spider attack"""
    logger.info(f"Starting Fast AJAX Spider on: {target_url}")
    
    spider = FastAJAXSpider(headless=headless)
    result = await spider.crawl_fast(target_url, max_depth, max_pages)
    
    # Convert to dictionary for JSON serialization
    return {
        'success': result.success,
        'target_url': result.target_url,
        'discovered_endpoints': [
            {
                'url': ep.url,
                'method': ep.method,
                'status_code': ep.status_code,
                'content_type': ep.content_type,
                'response_size': ep.response_size,
                'parameters': ep.parameters,
                'forms_count': len(ep.forms),
                'ajax_calls_count': len(ep.ajax_calls),
                'response_time': ep.response_time
            }
            for ep in result.discovered_endpoints
        ],
        'total_requests': result.total_requests,
        'ajax_calls': result.ajax_calls,
        'forms_found': result.forms_found,
        'javascript_errors': result.javascript_errors,
        'scan_duration': result.scan_duration,
        'error_message': result.error_message
    }

def run_ajax_spider_sync(target_url: str, headless: bool = True, max_depth: int = 2, max_pages: int = 30) -> Dict[str, Any]:
    """Synchronous wrapper for fast AJAX Spider"""
    return asyncio.run(run_fast_ajax_spider(target_url, headless, max_depth, max_pages))

if __name__ == "__main__":
    # Test the fast AJAX Spider
    result = run_ajax_spider_sync("https://httpbin.org", headless=True, max_depth=1, max_pages=5)
    print(json.dumps(result, indent=2))
