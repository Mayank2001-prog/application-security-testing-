"""
AI Report Generator - Intelligent security report generation
"""

import json
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class AIReportGenerator:
    """AI-powered security report generation and analysis"""
    
    def __init__(self):
        self.report_templates = self._initialize_templates()
        self.learning_data = {}
        self.report_history = []
    
    def _initialize_templates(self) -> Dict[str, Dict[str, Any]]:
        """Initialize report templates"""
        return {
            'executive_summary': {
                'title': 'Executive Summary',
                'sections': ['overview', 'key_findings', 'risk_assessment', 'recommendations']
            },
            'technical_details': {
                'title': 'Technical Details',
                'sections': ['vulnerabilities', 'attack_vectors', 'impact_analysis', 'remediation']
            },
            'compliance_report': {
                'title': 'Compliance Report',
                'sections': ['framework_compliance', 'requirements_met', 'gaps_identified', 'action_plan']
            }
        }
    
    def generate_attack_report(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate comprehensive attack report"""
        try:
            report = {
                'report_id': f"AI_REPORT_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
                'timestamp': datetime.now().isoformat(),
                'attack_data': attack_data,
                'sections': {}
            }
            
            # Generate executive summary
            report['sections']['executive_summary'] = self._generate_executive_summary(attack_data)
            
            # Generate technical analysis
            report['sections']['technical_analysis'] = self._generate_technical_analysis(attack_data)
            
            # Generate vulnerability assessment
            report['sections']['vulnerability_assessment'] = self._generate_vulnerability_assessment(attack_data)
            
            # Generate recommendations
            report['sections']['recommendations'] = self._generate_recommendations(attack_data)
            
            # Generate compliance analysis
            report['sections']['compliance_analysis'] = self._generate_compliance_analysis(attack_data)
            
            # Generate risk assessment
            report['sections']['risk_assessment'] = self._generate_risk_assessment(attack_data)
            
            # Generate action plan
            report['sections']['action_plan'] = self._generate_action_plan(attack_data)
            
            # Store report
            self.report_history.append(report)
            
            return report
            
        except Exception as e:
            logger.error(f"Error generating attack report: {e}")
            return {'error': str(e)}
    
    def _generate_executive_summary(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate executive summary section"""
        results = attack_data.get('results', {})
        summary = results.get('summary', {})
        
        return {
            'overview': {
                'attack_type': attack_data.get('type', 'Unknown'),
                'target': attack_data.get('target', {}).get('host', 'Unknown'),
                'duration': attack_data.get('duration', 0),
                'status': attack_data.get('status', 'Unknown')
            },
            'key_findings': [
                f"Attack type: {attack_data.get('type', 'Unknown')}",
                f"Target: {attack_data.get('target', {}).get('host', 'Unknown')}",
                f"Vulnerabilities found: {len(results.get('vulnerabilities', []))}",
                f"Risk level: {summary.get('risk_level', 'Unknown')}",
                f"Success rate: {summary.get('success_rate', 0)}%"
            ],
            'risk_assessment': {
                'overall_risk': summary.get('risk_level', 'Unknown'),
                'critical_issues': len([v for v in results.get('vulnerabilities', []) if v.get('severity') == 'Critical']),
                'high_issues': len([v for v in results.get('vulnerabilities', []) if v.get('severity') == 'High']),
                'medium_issues': len([v for v in results.get('vulnerabilities', []) if v.get('severity') == 'Medium']),
                'low_issues': len([v for v in results.get('vulnerabilities', []) if v.get('severity') == 'Low'])
            },
            'recommendations': [
                "Implement immediate security patches",
                "Conduct comprehensive security audit",
                "Update security policies and procedures",
                "Provide security training to staff",
                "Implement continuous monitoring"
            ]
        }
    
    def _generate_technical_analysis(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate technical analysis section"""
        results = attack_data.get('results', {})
        
        return {
            'attack_vectors': results.get('attack_vectors', []),
            'payloads_used': results.get('payloads', []),
            'response_analysis': results.get('response_analysis', {}),
            'performance_impact': results.get('performance_impact', {}),
            'security_headers': results.get('security_headers', {}),
            'error_messages': results.get('error_messages', []),
            'timing_analysis': results.get('timing_analysis', {}),
            'network_analysis': results.get('network_analysis', {})
        }
    
    def _generate_vulnerability_assessment(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate vulnerability assessment section"""
        results = attack_data.get('results', {})
        vulnerabilities = results.get('vulnerabilities', [])
        
        return {
            'total_vulnerabilities': len(vulnerabilities),
            'vulnerability_types': self._categorize_vulnerabilities(vulnerabilities),
            'severity_distribution': self._get_severity_distribution(vulnerabilities),
            'vulnerability_details': vulnerabilities,
            'exploitability': self._assess_exploitability(vulnerabilities),
            'impact_analysis': self._analyze_impact(vulnerabilities)
        }
    
    def _generate_recommendations(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate recommendations section"""
        results = attack_data.get('results', {})
        vulnerabilities = results.get('vulnerabilities', [])
        
        return {
            'immediate_actions': [
                "Patch critical vulnerabilities immediately",
                "Implement emergency security measures",
                "Notify security team and management",
                "Document all findings and actions taken"
            ],
            'short_term_actions': [
                "Conduct comprehensive security audit",
                "Update security policies and procedures",
                "Implement additional security controls",
                "Provide security training to staff"
            ],
            'long_term_actions': [
                "Implement continuous security monitoring",
                "Establish regular security testing schedule",
                "Develop incident response procedures",
                "Create security awareness program"
            ],
            'technical_recommendations': self._get_technical_recommendations(vulnerabilities),
            'policy_recommendations': self._get_policy_recommendations(vulnerabilities)
        }
    
    def _generate_compliance_analysis(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate compliance analysis section"""
        return {
            'frameworks_analyzed': ['OWASP', 'NIST', 'ISO 27001', 'PCI DSS'],
            'compliance_status': {
                'OWASP': 'Partially Compliant',
                'NIST': 'Non-Compliant',
                'ISO 27001': 'Partially Compliant',
                'PCI DSS': 'Non-Compliant'
            },
            'requirements_met': [
                "Basic security controls implemented",
                "Some vulnerability management in place",
                "Partial incident response procedures"
            ],
            'gaps_identified': [
                "Incomplete security monitoring",
                "Missing security training program",
                "Inadequate incident response procedures",
                "Lack of continuous security testing"
            ],
            'action_plan': [
                "Implement missing security controls",
                "Develop comprehensive security program",
                "Establish regular compliance monitoring",
                "Create security awareness training"
            ]
        }
    
    def _generate_risk_assessment(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate risk assessment section"""
        results = attack_data.get('results', {})
        summary = results.get('summary', {})
        
        return {
            'overall_risk_level': summary.get('risk_level', 'Unknown'),
            'risk_factors': [
                "Number of vulnerabilities found",
                "Severity of vulnerabilities",
                "Target exposure level",
                "Attack success rate",
                "Potential impact on business"
            ],
            'risk_matrix': {
                'likelihood': 'High',
                'impact': 'High',
                'risk_score': 8.5
            },
            'mitigation_strategies': [
                "Implement immediate security patches",
                "Deploy additional security controls",
                "Establish monitoring and alerting",
                "Create incident response procedures"
            ],
            'residual_risk': 'Medium',
            'risk_acceptance': 'Not Recommended'
        }
    
    def _generate_action_plan(self, attack_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate action plan section"""
        return {
            'immediate_actions': {
                'timeframe': '0-24 hours',
                'actions': [
                    "Patch critical vulnerabilities",
                    "Implement emergency controls",
                    "Notify stakeholders",
                    "Document findings"
                ],
                'responsible': 'Security Team',
                'priority': 'Critical'
            },
            'short_term_actions': {
                'timeframe': '1-4 weeks',
                'actions': [
                    "Conduct security audit",
                    "Update security policies",
                    "Implement additional controls",
                    "Provide staff training"
                ],
                'responsible': 'Security Team + IT Department',
                'priority': 'High'
            },
            'long_term_actions': {
                'timeframe': '1-6 months',
                'actions': [
                    "Establish continuous monitoring",
                    "Develop security program",
                    "Create awareness training",
                    "Implement regular testing"
                ],
                'responsible': 'Security Team + Management',
                'priority': 'Medium'
            },
            'success_metrics': [
                "Zero critical vulnerabilities",
                "All security controls implemented",
                "Staff training completed",
                "Regular testing established"
            ]
        }
    
    def _categorize_vulnerabilities(self, vulnerabilities: List[Dict[str, Any]]) -> Dict[str, int]:
        """Categorize vulnerabilities by type"""
        categories = {}
        for vuln in vulnerabilities:
            vuln_type = vuln.get('type', 'Unknown')
            categories[vuln_type] = categories.get(vuln_type, 0) + 1
        return categories
    
    def _get_severity_distribution(self, vulnerabilities: List[Dict[str, Any]]) -> Dict[str, int]:
        """Get severity distribution of vulnerabilities"""
        distribution = {'Critical': 0, 'High': 0, 'Medium': 0, 'Low': 0}
        for vuln in vulnerabilities:
            severity = vuln.get('severity', 'Low')
            distribution[severity] = distribution.get(severity, 0) + 1
        return distribution
    
    def _assess_exploitability(self, vulnerabilities: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Assess exploitability of vulnerabilities"""
        total_vulns = len(vulnerabilities)
        if total_vulns == 0:
            return {'exploitable': 0, 'not_exploitable': 0, 'unknown': 0}
        
        exploitable = len([v for v in vulnerabilities if v.get('exploitable', False)])
        not_exploitable = len([v for v in vulnerabilities if not v.get('exploitable', True)])
        unknown = total_vulns - exploitable - not_exploitable
        
        return {
            'exploitable': exploitable,
            'not_exploitable': not_exploitable,
            'unknown': unknown,
            'exploitability_rate': (exploitable / total_vulns) * 100
        }
    
    def _analyze_impact(self, vulnerabilities: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze impact of vulnerabilities"""
        impact_levels = {'Critical': 0, 'High': 0, 'Medium': 0, 'Low': 0}
        for vuln in vulnerabilities:
            severity = vuln.get('severity', 'Low')
            impact_levels[severity] = impact_levels.get(severity, 0) + 1
        
        return {
            'impact_distribution': impact_levels,
            'business_impact': 'High' if impact_levels['Critical'] > 0 else 'Medium',
            'security_impact': 'High' if impact_levels['Critical'] + impact_levels['High'] > 0 else 'Medium',
            'operational_impact': 'Medium' if impact_levels['Critical'] + impact_levels['High'] > 0 else 'Low'
        }
    
    def _get_technical_recommendations(self, vulnerabilities: List[Dict[str, Any]]) -> List[str]:
        """Get technical recommendations based on vulnerabilities"""
        recommendations = []
        
        vuln_types = [v.get('type') for v in vulnerabilities]
        
        if 'XSS' in vuln_types:
            recommendations.append("Implement input validation and output encoding")
            recommendations.append("Use Content Security Policy (CSP) headers")
        
        if 'SQL Injection' in vuln_types:
            recommendations.append("Use parameterized queries")
            recommendations.append("Implement proper input validation")
        
        if 'Command Injection' in vuln_types:
            recommendations.append("Avoid executing user input as commands")
            recommendations.append("Use whitelist-based input validation")
        
        return recommendations
    
    def _get_policy_recommendations(self, vulnerabilities: List[Dict[str, Any]]) -> List[str]:
        """Get policy recommendations based on vulnerabilities"""
        return [
            "Update security policies and procedures",
            "Implement regular security training",
            "Establish incident response procedures",
            "Create security awareness program",
            "Implement continuous monitoring"
        ]
    
    def get_report_statistics(self) -> Dict[str, Any]:
        """Get report generation statistics"""
        total_reports = len(self.report_history)
        total_vulnerabilities = sum(
            len(report.get('attack_data', {}).get('results', {}).get('vulnerabilities', []))
            for report in self.report_history
        )
        
        return {
            'total_reports': total_reports,
            'total_vulnerabilities': total_vulnerabilities,
            'average_vulnerabilities_per_report': total_vulnerabilities / total_reports if total_reports > 0 else 0,
            'last_report': self.report_history[-1] if self.report_history else None
        }
