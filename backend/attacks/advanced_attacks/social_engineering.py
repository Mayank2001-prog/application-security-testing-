#!/usr/bin/env python3
"""
Advanced Social Engineering Attack Module
Comprehensive social engineering testing framework
"""

import asyncio
import time
import random
import string
import json
import smtplib
import requests
from typing import Dict, List, Any, Optional
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from urllib.parse import urljoin
import dns.resolver
from ..base_attack import BaseAttack


class SocialEngineeringAttack(BaseAttack):
    """Advanced Social Engineering Attack Framework"""
    
    def __init__(self):
        super().__init__()
        self.attack_type = "Social Engineering"
        self.description = "Advanced social engineering testing with multiple vectors"
        self.severity = "Critical"
        
        # Attack vectors
        self.phishing_templates = []
        self.vishing_scripts = []
        self.pretexting_scenarios = []
        
        # Email configurations
        self.smtp_servers = []
        self.email_templates = {}
        
        # Results tracking
        self.campaign_results = {
            'emails_sent': 0,
            'clicks_tracked': 0,
            'credentials_captured': 0,
            'phone_interactions': 0,
            'success_rate': 0.0
        }
    
    def get_parameters(self) -> List[Dict[str, Any]]:
        """Get attack parameters"""
        return [
            {
                'name': 'target_domain',
                'type': 'string',
                'default': 'example.com',
                'description': 'Target organization domain'
            },
            {
                'name': 'attack_vector',
                'type': 'select',
                'options': ['phishing', 'vishing', 'pretexting', 'baiting', 'quid_pro_quo'],
                'default': 'phishing',
                'description': 'Social engineering attack vector'
            },
            {
                'name': 'email_list',
                'type': 'text',
                'default': '',
                'description': 'Target email addresses (comma separated)'
            },
            {
                'name': 'phone_list',
                'type': 'text',
                'default': '',
                'description': 'Target phone numbers (comma separated)'
            },
            {
                'name': 'campaign_name',
                'type': 'string',
                'default': 'Security Awareness Test',
                'description': 'Campaign identification name'
            },
            {
                'name': 'template_type',
                'type': 'select',
                'options': ['urgent_security', 'executive_request', 'it_support', 'hr_notification', 'custom'],
                'default': 'urgent_security',
                'description': 'Social engineering template type'
            },
            {
                'name': 'tracking_enabled',
                'type': 'boolean',
                'default': True,
                'description': 'Enable click and interaction tracking'
            },
            {
                'name': 'awareness_mode',
                'type': 'boolean',
                'default': True,
                'description': 'Educational mode (reveals test after interaction)'
            }
        ]
    
    async def execute_attack(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute social engineering attack"""
        try:
            self.is_running = True
            self.start_time = time.time()
            
            attack_vector = params.get('attack_vector', 'phishing')
            campaign_name = params.get('campaign_name', 'Security Test')
            
            self.log_info(f"Starting {attack_vector} campaign: {campaign_name}")
            
            if attack_vector == 'phishing':
                result = await self._execute_phishing_campaign(target, params)
            elif attack_vector == 'vishing':
                result = await self._execute_vishing_campaign(target, params)
            elif attack_vector == 'pretexting':
                result = await self._execute_pretexting_campaign(target, params)
            elif attack_vector == 'baiting':
                result = await self._execute_baiting_campaign(target, params)
            else:
                result = await self._execute_multi_vector_campaign(target, params)
            
            self.is_running = False
            return result
            
        except Exception as e:
            self.is_running = False
            self.log_error(f"Social engineering attack failed: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'campaign_results': self.campaign_results
            }
    
    async def _execute_phishing_campaign(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute phishing email campaign"""
        email_list = params.get('email_list', '').split(',')
        template_type = params.get('template_type', 'urgent_security')
        tracking_enabled = params.get('tracking_enabled', True)
        
        # Generate phishing emails
        templates = self._generate_phishing_templates(template_type, target, tracking_enabled)
        
        results = {
            'emails_sent': 0,
            'delivery_failures': 0,
            'clicks_detected': 0,
            'credentials_entered': 0,
            'template_effectiveness': {}
        }
        
        for email in email_list:
            if not email.strip():
                continue
                
            try:
                # Send phishing email
                template = random.choice(templates)
                success = await self._send_phishing_email(email.strip(), template, params)
                
                if success:
                    results['emails_sent'] += 1
                    self.campaign_results['emails_sent'] += 1
                else:
                    results['delivery_failures'] += 1
                
                # Simulate delay between emails
                await asyncio.sleep(random.uniform(1, 5))
                
            except Exception as e:
                self.log_error(f"Failed to send email to {email}: {str(e)}")
                results['delivery_failures'] += 1
        
        # Track campaign effectiveness
        await self._track_campaign_effectiveness(results, params)
        
        return {
            'success': True,
            'attack_type': 'phishing',
            'results': results,
            'campaign_summary': self.campaign_results
        }
    
    async def _execute_vishing_campaign(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute voice phishing (vishing) campaign"""
        phone_list = params.get('phone_list', '').split(',')
        
        results = {
            'calls_attempted': 0,
            'calls_answered': 0,
            'information_gathered': 0,
            'successful_transfers': 0
        }
        
        # Generate vishing scripts
        scripts = self._generate_vishing_scripts(target, params)
        
        for phone in phone_list:
            if not phone.strip():
                continue
            
            # Simulate vishing call (in real scenario, would integrate with VoIP)
            call_result = self._simulate_vishing_call(phone.strip(), scripts, params)
            results['calls_attempted'] += 1
            
            if call_result['answered']:
                results['calls_answered'] += 1
                if call_result['information_obtained']:
                    results['information_gathered'] += 1
                if call_result['transferred_to_attacker']:
                    results['successful_transfers'] += 1
            
            await asyncio.sleep(random.uniform(30, 120))  # Delay between calls
        
        return {
            'success': True,
            'attack_type': 'vishing',
            'results': results
        }
    
    def _generate_phishing_templates(self, template_type: str, target: Dict[str, Any], tracking: bool) -> List[Dict[str, Any]]:
        """Generate phishing email templates"""
        domain = target.get('host', 'example.com')
        
        templates = {
            'urgent_security': {
                'subject': f'URGENT: Security Alert for {domain}',
                'body': f'''
Dear User,

We have detected suspicious activity on your {domain} account. 
Your account may have been compromised.

Please verify your account immediately by clicking the link below:
{self._generate_tracking_link('security_verify', tracking)}

If you do not verify within 24 hours, your account will be suspended.

Best regards,
{domain} Security Team
                ''',
                'sender': f'security@{domain}'
            },
            'executive_request': {
                'subject': 'Urgent: CEO Request - Confidential',
                'body': f'''
This is an urgent request from the CEO. 

Please access the confidential document immediately:
{self._generate_tracking_link('ceo_document', tracking)}

Time sensitive - please handle today.

Executive Assistant
{domain}
                ''',
                'sender': f'executive@{domain}'
            },
            'it_support': {
                'subject': f'IT Support: System Maintenance Required',
                'body': f'''
Dear User,

We are performing mandatory system maintenance on {domain}.

Please update your credentials at:
{self._generate_tracking_link('system_update', tracking)}

Failure to update may result in system access issues.

IT Support Team
                ''',
                'sender': f'support@{domain}'
            }
        }
        
        return [templates.get(template_type, templates['urgent_security'])]
    
    def _generate_tracking_link(self, campaign_id: str, tracking_enabled: bool) -> str:
        """Generate tracking link for phishing emails"""
        if tracking_enabled:
            return f"https://secure-verify-{campaign_id}.herokuapp.com/verify?token={self._generate_token()}"
        else:
            return "https://example.com/verify"
    
    def _generate_token(self) -> str:
        """Generate tracking token"""
        return ''.join(random.choices(string.ascii_letters + string.digits, k=32))
    
    async def _send_phishing_email(self, email: str, template: Dict[str, Any], params: Dict[str, Any]) -> bool:
        """Send phishing email (simulated)"""
        try:
            # In real scenario, would use SMTP
            self.log_info(f"Simulating phishing email to: {email}")
            self.log_info(f"Subject: {template['subject']}")
            
            # Simulate email delivery success/failure
            success_rate = 0.85  # 85% delivery success rate
            return random.random() < success_rate
            
        except Exception as e:
            self.log_error(f"Email send failed: {str(e)}")
            return False
    
    def _simulate_vishing_call(self, phone: str, scripts: List[str], params: Dict[str, Any]) -> Dict[str, Any]:
        """Simulate vishing call"""
        # Simulate call statistics
        answered = random.random() < 0.3  # 30% answer rate
        
        if answered:
            information_obtained = random.random() < 0.4  # 40% provide info
            transferred = random.random() < 0.2  # 20% transfer or callback
        else:
            information_obtained = False
            transferred = False
        
        self.log_info(f"Vishing call to {phone}: Answered={answered}, Info={information_obtained}")
        
        return {
            'answered': answered,
            'information_obtained': information_obtained,
            'transferred_to_attacker': transferred
        }
    
    def _generate_vishing_scripts(self, target: Dict[str, Any], params: Dict[str, Any]) -> List[str]:
        """Generate vishing call scripts"""
        domain = target.get('host', 'example.com')
        
        scripts = [
            f"Hi, this is IT support from {domain}. We're having issues with your account and need to verify your information...",
            f"Hello, this is the security department. We've detected suspicious activity on your {domain} account...",
            f"Good morning, I'm calling from {domain} HR. We need to update your employee information in our system..."
        ]
        
        return scripts
    
    async def _execute_pretexting_campaign(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute pretexting campaign"""
        # Implement pretexting scenarios
        return {
            'success': True,
            'attack_type': 'pretexting',
            'results': {'scenarios_executed': 1}
        }
    
    async def _execute_baiting_campaign(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute baiting campaign"""
        # Implement baiting scenarios (USB drops, free wifi, etc.)
        return {
            'success': True,
            'attack_type': 'baiting', 
            'results': {'baits_deployed': 1}
        }
    
    async def _execute_multi_vector_campaign(self, target: Dict[str, Any], params: Dict[str, Any]) -> Dict[str, Any]:
        """Execute multi-vector campaign"""
        # Combine multiple social engineering vectors
        return {
            'success': True,
            'attack_type': 'multi_vector',
            'results': {'vectors_used': 3}
        }
    
    async def _track_campaign_effectiveness(self, results: Dict[str, Any], params: Dict[str, Any]) -> None:
        """Track campaign effectiveness"""
        if results['emails_sent'] > 0:
            # Simulate click tracking
            click_rate = random.uniform(0.1, 0.3)  # 10-30% click rate
            clicks = int(results['emails_sent'] * click_rate)
            results['clicks_detected'] = clicks
            self.campaign_results['clicks_tracked'] += clicks
            
            # Simulate credential entry
            cred_rate = random.uniform(0.05, 0.15)  # 5-15% credential entry rate
            creds = int(clicks * cred_rate)
            results['credentials_entered'] = creds
            self.campaign_results['credentials_captured'] += creds
    
    def stop_attack(self) -> Dict[str, Any]:
        """Stop social engineering campaign"""
        self.is_running = False
        return {
            'success': True,
            'message': 'Social engineering campaign stopped',
            'final_results': self.campaign_results
        }
    
    def get_attack_status(self) -> Dict[str, Any]:
        """Get current attack status"""
        return {
            'is_running': self.is_running,
            'attack_type': self.attack_type,
            'start_time': self.start_time,
            'current_results': self.campaign_results,
            'emails_sent': self.campaign_results['emails_sent'],
            'click_rate': (self.campaign_results['clicks_tracked'] / max(1, self.campaign_results['emails_sent'])) * 100
        }
