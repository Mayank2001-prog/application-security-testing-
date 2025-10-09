"""
AI Security Assistant - Core functionality
Optimized for real-time security testing assistance
"""

import json
import requests
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class AISecurityAssistant:
    """AI Security Assistant for attack guidance and optimization"""
    
    def __init__(self):
        self.learning_data = {}
        self.attack_patterns = {}
        self.success_rates = {}
        self.recommendations = {}
        
    def analyze_target(self, target: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze target and provide attack suggestions"""
        try:
            analysis = {
                'target_info': target,
                'suggested_attacks': self._get_suggested_attacks(target),
                'payload_suggestions': self._get_payload_suggestions(target),
                'success_probability': self._calculate_success_probability(target),
                'optimization_tips': self._get_optimization_tips(target)
            }
            
            # Learn from analysis
            self._learn_from_analysis(target, analysis)
            
            return analysis
            
        except Exception as e:
            logger.error(f"Error analyzing target: {e}")
            return {'error': str(e)}
    
    def get_attack_guidance(self, attack_type: str, target: Dict[str, Any]) -> Dict[str, Any]:
        """Get specific guidance for attack type"""
        try:
            guidance = {
                'attack_type': attack_type,
                'target': target,
                'best_payloads': self._get_best_payloads(attack_type, target),
                'optimal_parameters': self._get_optimal_parameters(attack_type, target),
                'success_tips': self._get_success_tips(attack_type, target),
                'common_mistakes': self._get_common_mistakes(attack_type),
                'real_time_advice': self._get_real_time_advice(attack_type, target)
            }
            
            return guidance
            
        except Exception as e:
            logger.error(f"Error getting attack guidance: {e}")
            return {'error': str(e)}
    
    def predict_attack_success(self, attack_config: Dict[str, Any]) -> Dict[str, Any]:
        """Predict attack success probability"""
        try:
            # Analyze configuration
            success_factors = self._analyze_success_factors(attack_config)
            
            # Calculate probability
            probability = self._calculate_success_probability(attack_config)
            
            # Get recommendations
            recommendations = self._get_improvement_recommendations(attack_config, success_factors)
            
            return {
                'success_probability': probability,
                'confidence_level': success_factors.get('confidence', 0.5),
                'key_factors': success_factors.get('factors', []),
                'recommendations': recommendations,
                'estimated_time': success_factors.get('estimated_time', 60)
            }
            
        except Exception as e:
            logger.error(f"Error predicting attack success: {e}")
            return {'error': str(e)}
    
    def learn_from_results(self, attack_id: str, results: Dict[str, Any]) -> None:
        """Learn from attack results to improve future suggestions"""
        try:
            # Extract learning data
            learning_data = {
                'attack_id': attack_id,
                'timestamp': datetime.now().isoformat(),
                'success': results.get('success', False),
                'vulnerabilities_found': results.get('vulnerabilities', []),
                'weak_points': results.get('weak_points', []),
                'impact_level': results.get('impact_level', 'Low'),
                'performance': results.get('performance', {}),
                'target_info': results.get('target_analysis', {})
            }
            
            # Update learning models
            self._update_learning_models(learning_data)
            
            # Store for future reference
            self.learning_data[attack_id] = learning_data
            
        except Exception as e:
            logger.error(f"Error learning from results: {e}")
    
    def get_internet_reference(self, query: str) -> Dict[str, Any]:
        """Get internet reference for security topics"""
        try:
            # This would integrate with web search APIs
            # For now, return structured reference data
            references = {
                'query': query,
                'sources': [
                    {
                        'title': f"Security Research: {query}",
                        'url': f"https://owasp.org/www-community/attacks/{query.replace(' ', '_')}",
                        'relevance': 0.9
                    },
                    {
                        'title': f"Vulnerability Database: {query}",
                        'url': f"https://cve.mitre.org/cgi-bin/cvename.cgi?name={query}",
                        'relevance': 0.8
                    }
                ],
                'latest_threats': self._get_latest_threats(query),
                'best_practices': self._get_best_practices(query)
            }
            
            return references
            
        except Exception as e:
            logger.error(f"Error getting internet reference: {e}")
            return {'error': str(e)}
    
    # Private helper methods
    def _get_suggested_attacks(self, target: Dict[str, Any]) -> List[str]:
        """Get suggested attack types based on target analysis"""
        suggestions = []
        
        # Analyze target characteristics
        if target.get('port') == 80 or target.get('port') == 443:
            suggestions.extend(['XSS', 'SQL Injection', 'CSRF'])
        
        if target.get('path', '').find('api') != -1:
            suggestions.extend(['API Security', 'Authentication Bypass'])
        
        if target.get('host', '').find('admin') != -1:
            suggestions.extend(['Privilege Escalation', 'Authentication Attack'])
        
        return suggestions[:5]  # Return top 5 suggestions
    
    def _get_payload_suggestions(self, target: Dict[str, Any]) -> Dict[str, List[str]]:
        """Get payload suggestions based on target"""
        payloads = {
            'XSS': [
                '<script>alert("XSS")</script>',
                '<img src=x onerror=alert("XSS")>',
                '<svg onload=alert("XSS")>'
            ],
            'SQL Injection': [
                "' OR '1'='1",
                "' UNION SELECT NULL--",
                "admin'--"
            ],
            'Command Injection': [
                "; ls -la",
                "| whoami",
                "` id `"
            ]
        }
        
        return payloads
    
    def _calculate_success_probability(self, target: Dict[str, Any]) -> float:
        """Calculate success probability based on target analysis"""
        # Simple heuristic-based calculation
        probability = 0.5  # Base probability
        
        # Adjust based on target characteristics
        if target.get('port') in [80, 443]:
            probability += 0.2
        
        if target.get('path', '').find('test') != -1:
            probability += 0.3
        
        if target.get('host', '').find('localhost') != -1:
            probability += 0.2
        
        return min(probability, 1.0)
    
    def _get_optimization_tips(self, target: Dict[str, Any]) -> List[str]:
        """Get optimization tips for target"""
        tips = [
            "Start with low-intensity attacks to avoid detection",
            "Use multiple payload variations for better coverage",
            "Monitor response times to identify weak points",
            "Test different HTTP methods (GET, POST, PUT, DELETE)",
            "Check for common security headers and their absence"
        ]
        
        return tips
    
    def _get_best_payloads(self, attack_type: str, target: Dict[str, Any]) -> List[str]:
        """Get best payloads for specific attack type"""
        payload_library = {
            'XSS': [
                '<script>alert("XSS")</script>',
                '<img src=x onerror=alert("XSS")>',
                '<svg onload=alert("XSS")>',
                'javascript:alert("XSS")',
                '<iframe src="javascript:alert(\'XSS\')"></iframe>'
            ],
            'SQL Injection': [
                "' OR '1'='1",
                "' UNION SELECT NULL--",
                "admin'--",
                "' OR 1=1#",
                "' AND (SELECT * FROM (SELECT(SLEEP(5)))a)--"
            ],
            'Command Injection': [
                "; ls -la",
                "| whoami",
                "` id `",
                "$(id)",
                "; cat /etc/passwd"
            ]
        }
        
        return payload_library.get(attack_type, [])
    
    def _get_optimal_parameters(self, attack_type: str, target: Dict[str, Any]) -> Dict[str, Any]:
        """Get optimal parameters for attack type"""
        parameters = {
            'XSS': {
                'request_count': 50,
                'concurrent_requests': 5,
                'request_delay': 0.1
            },
            'SQL Injection': {
                'request_count': 100,
                'concurrent_requests': 10,
                'request_delay': 0.05
            },
            'Command Injection': {
                'request_count': 30,
                'concurrent_requests': 3,
                'request_delay': 0.2
            }
        }
        
        return parameters.get(attack_type, {
            'request_count': 50,
            'concurrent_requests': 5,
            'request_delay': 0.1
        })
    
    def _get_success_tips(self, attack_type: str, target: Dict[str, Any]) -> List[str]:
        """Get success tips for specific attack type"""
        tips = {
            'XSS': [
                "Look for reflected payloads in response",
                "Check for proper input validation",
                "Test different encoding methods",
                "Monitor for error messages that might reveal XSS"
            ],
            'SQL Injection': [
                "Watch for SQL error messages",
                "Test different SQL injection techniques",
                "Check for time-based blind SQL injection",
                "Look for union-based injection opportunities"
            ]
        }
        
        return tips.get(attack_type, ["Follow general security testing practices"])
    
    def _get_common_mistakes(self, attack_type: str) -> List[str]:
        """Get common mistakes to avoid"""
        mistakes = {
            'XSS': [
                "Not testing different payload encodings",
                "Ignoring DOM-based XSS",
                "Not checking for CSP bypasses",
                "Using only basic payloads"
            ],
            'SQL Injection': [
                "Not testing all input parameters",
                "Ignoring blind SQL injection",
                "Not checking for time-based attacks",
                "Using only basic injection techniques"
            ]
        }
        
        return mistakes.get(attack_type, ["Not following proper testing methodology"])
    
    def _get_real_time_advice(self, attack_type: str, target: Dict[str, Any]) -> List[str]:
        """Get real-time advice during attack execution"""
        advice = [
            f"Monitoring {attack_type} attack progress...",
            "Checking response patterns for vulnerabilities",
            "Analyzing error messages for attack opportunities",
            "Adjusting parameters based on target response",
            "Looking for security bypasses and workarounds"
        ]
        
        return advice
    
    def _analyze_success_factors(self, attack_config: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze factors that affect attack success"""
        factors = {
            'target_vulnerability': 0.7,
            'payload_effectiveness': 0.8,
            'timing_optimization': 0.6,
            'parameter_tuning': 0.5,
            'confidence': 0.75
        }
        
        return factors
    
    def _get_improvement_recommendations(self, attack_config: Dict[str, Any], factors: Dict[str, Any]) -> List[str]:
        """Get recommendations to improve attack success"""
        recommendations = []
        
        if factors.get('target_vulnerability', 0) < 0.5:
            recommendations.append("Target appears to have strong security measures")
        
        if factors.get('payload_effectiveness', 0) < 0.7:
            recommendations.append("Try different payload variations")
        
        if factors.get('timing_optimization', 0) < 0.6:
            recommendations.append("Adjust request timing and concurrency")
        
        return recommendations
    
    def _update_learning_models(self, learning_data: Dict[str, Any]) -> None:
        """Update learning models based on new data"""
        # This would implement machine learning model updates
        # For now, just store the data
        pass
    
    def _get_latest_threats(self, query: str) -> List[Dict[str, Any]]:
        """Get latest threat information"""
        return [
            {
                'threat': f"Latest {query} vulnerability",
                'severity': 'High',
                'date': datetime.now().isoformat()
            }
        ]
    
    def _get_best_practices(self, query: str) -> List[str]:
        """Get best practices for security topic"""
        return [
            f"Always test {query} in controlled environments",
            "Follow responsible disclosure practices",
            "Document all findings thoroughly",
            "Use multiple testing techniques"
        ]
    
    def _learn_from_analysis(self, target: Dict[str, Any], analysis: Dict[str, Any]) -> None:
        """Learn from analysis to improve future suggestions"""
        # Store analysis data for learning
        target_key = f"{target.get('host')}:{target.get('port')}"
        if target_key not in self.learning_data:
            self.learning_data[target_key] = []
        
        self.learning_data[target_key].append(analysis)

