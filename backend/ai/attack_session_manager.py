"""
AI Attack Session Manager - Manages attack sessions with AI analysis and learning
"""

import json
import time
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import logging
from .website_analyzer import WebsiteAnalyzer
from .payload_generator import PayloadGenerator
from .vulnerability_analyzer import VulnerabilityAnalyzer

logger = logging.getLogger(__name__)

class AttackSessionManager:
    """AI-powered attack session management with real-time analysis"""
    
    def __init__(self):
        self.active_sessions = {}
        self.session_history = {}
        self.website_analyzer = WebsiteAnalyzer()
        self.payload_generator = PayloadGenerator()
        self.vulnerability_analyzer = VulnerabilityAnalyzer()
        self.learning_data = {}
        
    def create_session(self, target_url: str, user_id: str = None) -> Dict[str, Any]:
        """Create new attack session with AI analysis"""
        try:
            session_id = f"session_{int(time.time())}_{user_id or 'anonymous'}"
            
            # Initial website analysis
            logger.info(f"Creating attack session for {target_url}")
            website_analysis = self.website_analyzer.analyze_website(target_url)
            
            if 'error' in website_analysis:
                return {'error': website_analysis['error']}
            
            # Create session
            session = {
                'session_id': session_id,
                'target_url': target_url,
                'user_id': user_id,
                'created_at': datetime.now().isoformat(),
                'status': 'active',
                'website_analysis': website_analysis,
                'attacks_performed': [],
                'vulnerabilities_found': [],
                'ai_recommendations': [],
                'learning_data': {},
                'success_rate': 0.0,
                'total_attacks': 0,
                'successful_attacks': 0
            }
            
            # Generate AI recommendations
            ai_recommendations = self._generate_ai_recommendations(website_analysis)
            session['ai_recommendations'] = ai_recommendations
            
            # Store session
            self.active_sessions[session_id] = session
            
            logger.info(f"Created session {session_id} for {target_url}")
            
            return {
                'session_id': session_id,
                'target_url': target_url,
                'website_analysis': website_analysis,
                'ai_recommendations': ai_recommendations,
                'attack_suggestions': website_analysis.get('attack_suggestions', []),
                'payloads': website_analysis.get('payloads', {}),
                'risk_level': website_analysis.get('risk_assessment', {}).get('risk_level', 'Unknown')
            }
            
        except Exception as e:
            logger.error(f"Error creating session: {e}")
            return {'error': str(e)}
    
    def execute_attack(self, session_id: str, attack_type: str, attack_config: Dict[str, Any]) -> Dict[str, Any]:
        """Execute attack with AI guidance and real-time analysis"""
        try:
            if session_id not in self.active_sessions:
                return {'error': 'Session not found'}
            
            session = self.active_sessions[session_id]
            target_url = session['target_url']
            
            logger.info(f"Executing {attack_type} attack on {target_url}")
            
            # Get AI guidance for this attack
            ai_guidance = self._get_attack_guidance(attack_type, target_url, session)
            
            # Generate optimized payloads
            payloads = self._generate_optimized_payloads(attack_type, target_url, session)
            
            # Execute attack (simulated - in real implementation, this would call actual attack modules)
            attack_result = self._simulate_attack_execution(attack_type, target_url, payloads, attack_config)
            
            # Real-time analysis of attack results
            analysis_result = self._analyze_attack_results(attack_result, attack_type, target_url)
            
            # Update session with attack results
            self._update_session_with_attack(session, attack_type, attack_result, analysis_result)
            
            # Generate next steps recommendations
            next_steps = self._generate_next_steps(session, attack_type, analysis_result)
            
            # Learn from this attack
            self._learn_from_attack(session, attack_type, attack_result, analysis_result)
            
            return {
                'session_id': session_id,
                'attack_type': attack_type,
                'attack_result': attack_result,
                'analysis_result': analysis_result,
                'ai_guidance': ai_guidance,
                'next_steps': next_steps,
                'session_status': session['status'],
                'success_rate': session['success_rate']
            }
            
        except Exception as e:
            logger.error(f"Error executing attack: {e}")
            return {'error': str(e)}
    
    def get_session_status(self, session_id: str) -> Dict[str, Any]:
        """Get current session status and AI insights"""
        try:
            if session_id not in self.active_sessions:
                return {'error': 'Session not found'}
            
            session = self.active_sessions[session_id]
            
            # Generate current AI insights
            current_insights = self._generate_current_insights(session)
            
            # Generate next attack suggestions
            next_attacks = self._generate_next_attack_suggestions(session)
            
            return {
                'session_id': session_id,
                'target_url': session['target_url'],
                'status': session['status'],
                'total_attacks': session['total_attacks'],
                'successful_attacks': session['successful_attacks'],
                'success_rate': session['success_rate'],
                'vulnerabilities_found': session['vulnerabilities_found'],
                'current_insights': current_insights,
                'next_attacks': next_attacks,
                'ai_recommendations': session['ai_recommendations']
            }
            
        except Exception as e:
            logger.error(f"Error getting session status: {e}")
            return {'error': str(e)}
    
    def end_session(self, session_id: str) -> Dict[str, Any]:
        """End session and generate final report"""
        try:
            if session_id not in self.active_sessions:
                return {'error': 'Session not found'}
            
            session = self.active_sessions[session_id]
            session['status'] = 'completed'
            session['ended_at'] = datetime.now().isoformat()
            
            # Generate final AI report
            final_report = self._generate_final_report(session)
            
            # Store in history
            self.session_history[session_id] = session
            
            # Remove from active sessions
            del self.active_sessions[session_id]
            
            logger.info(f"Ended session {session_id}")
            
            return {
                'session_id': session_id,
                'final_report': final_report,
                'session_summary': {
                    'total_attacks': session['total_attacks'],
                    'successful_attacks': session['successful_attacks'],
                    'success_rate': session['success_rate'],
                    'vulnerabilities_found': len(session['vulnerabilities_found']),
                    'duration': self._calculate_session_duration(session)
                }
            }
            
        except Exception as e:
            logger.error(f"Error ending session: {e}")
            return {'error': str(e)}
    
    def _generate_ai_recommendations(self, website_analysis: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate AI recommendations based on website analysis"""
        recommendations = []
        
        vulnerabilities = website_analysis.get('vulnerabilities', [])
        risk_level = website_analysis.get('risk_assessment', {}).get('risk_level', 'Unknown')
        
        # Risk-based recommendations
        if risk_level == 'Critical':
            recommendations.append({
                'type': 'Priority',
                'title': 'Critical Risk Detected',
                'description': 'Website has critical vulnerabilities requiring immediate attention',
                'action': 'Start with high-impact attacks first',
                'priority': 'High'
            })
        
        # Vulnerability-specific recommendations
        vuln_types = [vuln['type'] for vuln in vulnerabilities]
        
        if 'SQL Injection' in vuln_types:
            recommendations.append({
                'type': 'Attack Strategy',
                'title': 'SQL Injection Opportunity',
                'description': 'Forms detected that may be vulnerable to SQL injection',
                'action': 'Test all form inputs with SQL injection payloads',
                'priority': 'High'
            })
        
        if 'Cross-Site Scripting (XSS)' in vuln_types:
            recommendations.append({
                'type': 'Attack Strategy',
                'title': 'XSS Vulnerability Detected',
                'description': 'Input fields found that may be vulnerable to XSS',
                'action': 'Test all input fields with XSS payloads',
                'priority': 'High'
            })
        
        # Technology-specific recommendations
        tech_stack = website_analysis.get('technology_stack', {})
        
        if tech_stack.get('cms') == 'WordPress':
            recommendations.append({
                'type': 'Technology',
                'title': 'WordPress CMS Detected',
                'description': 'WordPress site with potential for CMS-specific attacks',
                'action': 'Test WordPress-specific vulnerabilities and exploits',
                'priority': 'Medium'
            })
        
        # General recommendations
        recommendations.append({
            'type': 'General',
            'title': 'Comprehensive Testing',
            'description': 'Perform comprehensive security testing',
            'action': 'Test all identified attack vectors systematically',
            'priority': 'Medium'
        })
        
        return recommendations
    
    def _get_attack_guidance(self, attack_type: str, target_url: str, session: Dict[str, Any]) -> Dict[str, Any]:
        """Get AI guidance for specific attack type"""
        guidance = {
            'attack_type': attack_type,
            'target_url': target_url,
            'best_approach': '',
            'payload_strategy': '',
            'timing_recommendations': '',
            'success_tips': [],
            'common_mistakes': [],
            'expected_outcomes': []
        }
        
        if attack_type == 'SQL Injection':
            guidance.update({
                'best_approach': 'Start with basic injection tests, then escalate to advanced techniques',
                'payload_strategy': 'Use a mix of basic and advanced payloads, test all input parameters',
                'timing_recommendations': 'Use moderate timing to avoid detection',
                'success_tips': [
                    'Look for SQL error messages in responses',
                    'Test different SQL injection techniques',
                    'Check for time-based blind SQL injection',
                    'Monitor response times for delays'
                ],
                'common_mistakes': [
                    'Not testing all input parameters',
                    'Using only basic injection techniques',
                    'Ignoring error messages',
                    'Not testing different HTTP methods'
                ],
                'expected_outcomes': [
                    'Database error messages',
                    'Successful authentication bypass',
                    'Data extraction from database',
                    'Time delays indicating blind injection'
                ]
            })
        
        elif attack_type == 'XSS':
            guidance.update({
                'best_approach': 'Test all input fields with various XSS payloads',
                'payload_strategy': 'Use different encoding methods and event handlers',
                'timing_recommendations': 'Test immediately after input submission',
                'success_tips': [
                    'Check for reflected payloads in response',
                    'Test different encoding methods',
                    'Look for DOM-based XSS opportunities',
                    'Test with different event handlers'
                ],
                'common_mistakes': [
                    'Not testing different payload encodings',
                    'Ignoring DOM-based XSS',
                    'Not checking for CSP bypasses',
                    'Using only basic payloads'
                ],
                'expected_outcomes': [
                    'JavaScript execution in browser',
                    'Payload reflection in response',
                    'DOM manipulation',
                    'Cookie theft or session hijacking'
                ]
            })
        
        return guidance
    
    def _generate_optimized_payloads(self, attack_type: str, target_url: str, session: Dict[str, Any]) -> List[str]:
        """Generate optimized payloads for attack"""
        target_info = {
            'host': target_url,
            'port': 80 if not target_url.startswith('https') else 443
        }
        
        # Get base payloads
        base_payloads = self.payload_generator.generate_payloads(attack_type, target_info, 20)
        
        # Get successful payloads from session history
        successful_payloads = session.get('learning_data', {}).get('successful_payloads', {}).get(attack_type, [])
        
        # Combine and optimize
        all_payloads = base_payloads + successful_payloads
        unique_payloads = list(dict.fromkeys(all_payloads))
        
        # Return top 15 payloads
        return unique_payloads[:15]
    
    def _simulate_attack_execution(self, attack_type: str, target_url: str, payloads: List[str], config: Dict[str, Any]) -> Dict[str, Any]:
        """Simulate attack execution (replace with actual attack implementation)"""
        # This is a simulation - in real implementation, this would call actual attack modules
        
        attack_result = {
            'attack_type': attack_type,
            'target_url': target_url,
            'payloads_used': payloads[:5],  # Simulate using first 5 payloads
            'responses': [],
            'vulnerabilities_found': [],
            'success': False,
            'execution_time': 0,
            'timestamp': datetime.now().isoformat()
        }
        
        # Simulate responses
        for i, payload in enumerate(payloads[:5]):
            response = {
                'payload': payload,
                'status_code': 200,
                'response_time': 0.1 + (i * 0.05),
                'content_length': 1000 + (i * 100),
                'vulnerability_detected': i % 3 == 0  # Simulate some vulnerabilities
            }
            
            if response['vulnerability_detected']:
                attack_result['vulnerabilities_found'].append({
                    'type': attack_type,
                    'payload': payload,
                    'severity': 'High' if i % 2 == 0 else 'Medium',
                    'description': f'{attack_type} vulnerability detected with payload: {payload[:50]}...'
                })
            
            attack_result['responses'].append(response)
        
        # Determine overall success
        attack_result['success'] = len(attack_result['vulnerabilities_found']) > 0
        attack_result['execution_time'] = sum(r['response_time'] for r in attack_result['responses'])
        
        return attack_result
    
    def _analyze_attack_results(self, attack_result: Dict[str, Any], attack_type: str, target_url: str) -> Dict[str, Any]:
        """Analyze attack results using AI"""
        analysis = {
            'attack_type': attack_type,
            'success': attack_result['success'],
            'vulnerabilities_found': attack_result['vulnerabilities_found'],
            'ai_insights': [],
            'recommendations': [],
            'next_steps': [],
            'risk_assessment': {}
        }
        
        if attack_result['success']:
            analysis['ai_insights'].append(f"Successfully identified {len(attack_result['vulnerabilities_found'])} {attack_type} vulnerabilities")
            analysis['recommendations'].append("Continue testing with more advanced payloads")
            analysis['next_steps'].append("Test for privilege escalation opportunities")
        else:
            analysis['ai_insights'].append(f"No {attack_type} vulnerabilities found with current payloads")
            analysis['recommendations'].append("Try different payload variations or attack techniques")
            analysis['next_steps'].append("Consider testing other attack vectors")
        
        # Risk assessment
        vuln_count = len(attack_result['vulnerabilities_found'])
        if vuln_count > 3:
            analysis['risk_assessment']['level'] = 'Critical'
        elif vuln_count > 1:
            analysis['risk_assessment']['level'] = 'High'
        elif vuln_count > 0:
            analysis['risk_assessment']['level'] = 'Medium'
        else:
            analysis['risk_assessment']['level'] = 'Low'
        
        return analysis
    
    def _update_session_with_attack(self, session: Dict[str, Any], attack_type: str, attack_result: Dict[str, Any], analysis: Dict[str, Any]):
        """Update session with attack results"""
        session['attacks_performed'].append({
            'attack_type': attack_type,
            'timestamp': datetime.now().isoformat(),
            'success': attack_result['success'],
            'vulnerabilities_found': attack_result['vulnerabilities_found']
        })
        
        # Update vulnerabilities found
        session['vulnerabilities_found'].extend(attack_result['vulnerabilities_found'])
        
        # Update success rate
        session['total_attacks'] += 1
        if attack_result['success']:
            session['successful_attacks'] += 1
        
        session['success_rate'] = session['successful_attacks'] / session['total_attacks'] if session['total_attacks'] > 0 else 0.0
        
        # Update learning data
        if attack_result['success']:
            successful_payloads = session.get('learning_data', {}).get('successful_payloads', {})
            if attack_type not in successful_payloads:
                successful_payloads[attack_type] = []
            
            for vuln in attack_result['vulnerabilities_found']:
                if vuln['payload'] not in successful_payloads[attack_type]:
                    successful_payloads[attack_type].append(vuln['payload'])
            
            session['learning_data']['successful_payloads'] = successful_payloads
    
    def _generate_next_steps(self, session: Dict[str, Any], attack_type: str, analysis: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate next steps recommendations"""
        next_steps = []
        
        if analysis['success']:
            next_steps.append({
                'action': 'Escalate Attack',
                'description': f'Successfully found {attack_type} vulnerabilities, try more advanced techniques',
                'priority': 'High'
            })
            
            next_steps.append({
                'action': 'Test Other Vectors',
                'description': 'Test for other attack vectors on the same target',
                'priority': 'Medium'
            })
        else:
            next_steps.append({
                'action': 'Try Different Approach',
                'description': f'No {attack_type} vulnerabilities found, try different attack techniques',
                'priority': 'High'
            })
            
            next_steps.append({
                'action': 'Reconnaissance',
                'description': 'Gather more information about the target',
                'priority': 'Medium'
            })
        
        # Add AI-suggested next steps based on session history
        if session['total_attacks'] > 0:
            next_steps.append({
                'action': 'AI Analysis',
                'description': 'Let AI analyze patterns and suggest optimal next steps',
                'priority': 'Medium'
            })
        
        return next_steps
    
    def _learn_from_attack(self, session: Dict[str, Any], attack_type: str, attack_result: Dict[str, Any], analysis: Dict[str, Any]):
        """Learn from attack results to improve future suggestions"""
        # Store learning data
        learning_key = f"{session['target_url']}_{attack_type}"
        
        if learning_key not in self.learning_data:
            self.learning_data[learning_key] = {
                'success_count': 0,
                'failure_count': 0,
                'successful_payloads': [],
                'failed_payloads': [],
                'patterns': []
            }
        
        learning_entry = self.learning_data[learning_key]
        
        if attack_result['success']:
            learning_entry['success_count'] += 1
            learning_entry['successful_payloads'].extend([v['payload'] for v in attack_result['vulnerabilities_found']])
        else:
            learning_entry['failure_count'] += 1
            learning_entry['failed_payloads'].extend(attack_result['payloads_used'])
        
        # Update patterns
        if attack_result['success']:
            learning_entry['patterns'].append({
                'timestamp': datetime.now().isoformat(),
                'success': True,
                'vulnerabilities': len(attack_result['vulnerabilities_found']),
                'attack_type': attack_type
            })
    
    def _generate_current_insights(self, session: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate current AI insights for session"""
        insights = []
        
        # Success rate insights
        if session['success_rate'] > 0.7:
            insights.append({
                'type': 'Success',
                'message': f"High success rate ({session['success_rate']:.1%}) - target appears vulnerable",
                'recommendation': "Continue with current attack strategy"
            })
        elif session['success_rate'] < 0.3:
            insights.append({
                'type': 'Challenge',
                'message': f"Low success rate ({session['success_rate']:.1%}) - target has strong defenses",
                'recommendation': "Try different attack approaches or techniques"
            })
        
        # Vulnerability insights
        vuln_count = len(session['vulnerabilities_found'])
        if vuln_count > 5:
            insights.append({
                'type': 'Critical',
                'message': f"Found {vuln_count} vulnerabilities - target is highly vulnerable",
                'recommendation': "Document all findings and test for privilege escalation"
            })
        
        # Attack pattern insights
        attack_types = [attack['attack_type'] for attack in session['attacks_performed']]
        if len(set(attack_types)) > 3:
            insights.append({
                'type': 'Strategy',
                'message': "Testing multiple attack vectors - good comprehensive approach",
                'recommendation': "Continue systematic testing of all identified vectors"
            })
        
        return insights
    
    def _generate_next_attack_suggestions(self, session: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate next attack suggestions based on session data"""
        suggestions = []
        
        # Get website analysis
        website_analysis = session.get('website_analysis', {})
        attack_suggestions = website_analysis.get('attack_suggestions', [])
        
        # Filter out already performed attacks
        performed_attacks = [attack['attack_type'] for attack in session['attacks_performed']]
        
        for suggestion in attack_suggestions:
            if suggestion['attack_type'] not in performed_attacks:
                suggestions.append({
                    'attack_type': suggestion['attack_type'],
                    'priority': suggestion['priority'],
                    'description': suggestion['description'],
                    'success_probability': suggestion['success_probability'],
                    'estimated_time': suggestion['estimated_time']
                })
        
        # Add AI-suggested attacks based on vulnerabilities found
        vuln_types = [vuln['type'] for vuln in session['vulnerabilities_found']]
        
        if 'SQL Injection' in vuln_types and 'Command Injection' not in performed_attacks:
            suggestions.append({
                'attack_type': 'Command Injection',
                'priority': 'High',
                'description': 'Test for command injection vulnerabilities',
                'success_probability': 0.6,
                'estimated_time': '10-15 minutes'
            })
        
        return suggestions[:5]  # Return top 5 suggestions
    
    def _generate_final_report(self, session: Dict[str, Any]) -> Dict[str, Any]:
        """Generate final AI report for session"""
        report = {
            'session_id': session['session_id'],
            'target_url': session['target_url'],
            'duration': self._calculate_session_duration(session),
            'summary': {
                'total_attacks': session['total_attacks'],
                'successful_attacks': session['successful_attacks'],
                'success_rate': session['success_rate'],
                'vulnerabilities_found': len(session['vulnerabilities_found']),
                'unique_vulnerability_types': len(set(v['type'] for v in session['vulnerabilities_found']))
            },
            'vulnerabilities': session['vulnerabilities_found'],
            'ai_insights': [],
            'recommendations': [],
            'risk_assessment': {}
        }
        
        # Generate AI insights
        if session['success_rate'] > 0.5:
            report['ai_insights'].append("Target demonstrated significant vulnerabilities")
        else:
            report['ai_insights'].append("Target showed strong security posture")
        
        if len(session['vulnerabilities_found']) > 0:
            report['ai_insights'].append(f"Successfully identified {len(session['vulnerabilities_found'])} security issues")
        
        # Generate recommendations
        if session['vulnerabilities_found']:
            report['recommendations'].append("Immediate remediation required for identified vulnerabilities")
            report['recommendations'].append("Implement comprehensive security testing program")
        
        # Risk assessment
        vuln_count = len(session['vulnerabilities_found'])
        if vuln_count > 5:
            report['risk_assessment']['level'] = 'Critical'
        elif vuln_count > 2:
            report['risk_assessment']['level'] = 'High'
        elif vuln_count > 0:
            report['risk_assessment']['level'] = 'Medium'
        else:
            report['risk_assessment']['level'] = 'Low'
        
        return report
    
    def _calculate_session_duration(self, session: Dict[str, Any]) -> str:
        """Calculate session duration"""
        created_at = datetime.fromisoformat(session['created_at'])
        ended_at = datetime.fromisoformat(session.get('ended_at', datetime.now().isoformat()))
        duration = ended_at - created_at
        
        hours, remainder = divmod(duration.total_seconds(), 3600)
        minutes, seconds = divmod(remainder, 60)
        
        return f"{int(hours)}h {int(minutes)}m {int(seconds)}s"
    
    def get_all_sessions(self) -> Dict[str, Any]:
        """Get all sessions (active and history)"""
        return {
            'active_sessions': list(self.active_sessions.keys()),
            'session_history': list(self.session_history.keys()),
            'total_sessions': len(self.active_sessions) + len(self.session_history)
        }
