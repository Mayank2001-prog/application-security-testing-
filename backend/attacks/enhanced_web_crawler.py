#!/usr/bin/env python3
"""
Enhanced Web Crawler Attack Module
Comprehensive web crawling with injection point discovery for attack planning
"""

import requests
import time
import json
from typing import Dict, List, Any, Optional
from .base_attack import BaseAttack


class EnhancedWebCrawler(BaseAttack):
    """Enhanced web crawler for comprehensive attack planning"""

    def __init__(self):
        super().__init__()
        self.category = "Web Application"

        # Crawl statistics
        self.pages_crawled = 0
        self.injection_points_found = 0
        self.forms_discovered = 0
        self.crawl_results = {}

    def get_name(self) -> str:
        """Return the name of the attack"""
        return "Enhanced Web Crawler"

    def get_description(self) -> str:
        """Return the description of the attack"""
        return "Comprehensive web crawling with injection point discovery for attack planning and reconnaissance"

    def get_parameters(self) -> List[Dict[str, Any]]:
        """Define attack parameters"""
        return [
            {
                "name": "max_pages",
                "type": "int",
                "description": "Maximum number of pages to crawl",
                "min": 1,
                "max": 200,
                "default": 50
            },
            {
                "name": "crawl_depth",
                "type": "int",
                "description": "Maximum crawl depth",
                "min": 1,
                "max": 10,
                "default": 3
            },
            {
                "name": "include_external",
                "type": "boolean",
                "description": "Include external links in crawling",
                "default": False
            },
            {
                "name": "detect_injection_points",
                "type": "boolean",
                "description": "Detect potential injection points",
                "default": True
            }
        ]

    def _execute_attack(self) -> None:
        """Execute the enhanced web crawler attack"""
        try:
            target = self.target
            params = self.params

            self.log("Starting Enhanced Web Crawler...")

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

            # Perform crawling
            crawl_results = self._crawl_website(target_url, params)

            if crawl_results:
                self.crawl_results = crawl_results
                self.pages_crawled = crawl_results.get('total_pages_crawled', 0)
                self.injection_points_found = crawl_results.get('total_injection_points', 0)
                self.forms_discovered = crawl_results.get('total_forms_discovered', 0)

                self.log(f"Crawling completed: {self.pages_crawled} pages, {self.injection_points_found} injection points")
            else:
                self.log("Crawling failed or returned no results")

        except Exception as e:
            self.log(f"Enhanced Web Crawler failed: {str(e)}")
            raise

    def _crawl_website(self, target_url: str, params: Dict) -> Optional[Dict]:
        """Crawl website directly using web spider"""
        try:
            # Import and use the web spider directly
            from ai.simple_web_spider import SimpleWebSpider

            spider = SimpleWebSpider()
            spider.max_pages = params.get('max_pages', 50)

            self.log(f"Starting web crawl for {target_url}")
            crawl_result = spider.crawl_website(target_url)

            if crawl_result and 'error' not in crawl_result:
                return crawl_result
            else:
                self.log(f"Crawl failed: {crawl_result.get('error') if crawl_result else 'Unknown error'}")
                return None

        except Exception as e:
            self.log(f"Error during web crawl: {str(e)}")
            return None

    def log(self, message: str) -> None:
        """Log a message"""
        print(f"[WebCrawler] {message}")

    def stop(self) -> None:
        """Stop the attack"""
        self.is_running = False
        self.log("Enhanced Web Crawler stopped")

    def get_results(self) -> Dict[str, Any]:
        """Get attack results"""
        return {
            'crawl_results': self.crawl_results,
            'pages_crawled': self.pages_crawled,
            'injection_points_found': self.injection_points_found,
            'forms_discovered': self.forms_discovered,
            'attack_duration': time.time() - self.stats.get('start_time', 0) if self.stats.get('start_time') else 0
        }
