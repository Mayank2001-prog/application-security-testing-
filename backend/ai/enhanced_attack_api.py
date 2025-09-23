"""
Enhanced Attack API - Integrated web spider and step-by-step attack execution
"""

from flask import Blueprint, request, jsonify
import logging
from .simple_web_spider import SimpleWebSpider
from .step_by_step_executor import StepByStepExecutor

logger = logging.getLogger(__name__)

# Create Blueprint
enhanced_attack_bp = Blueprint('enhanced_attack', __name__, url_prefix='/api/enhanced-attack')

# Initialize components
web_spider = SimpleWebSpider()
step_executor = StepByStepExecutor()

@enhanced_attack_bp.route('/spider-crawl', methods=['POST'])
def spider_crawl():
    """Crawl website and discover all pages and injection points"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        max_pages = data.get('max_pages', 50)
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        logger.info(f"Starting web spider crawl for {target_url}")
        
        # Configure spider
        web_spider.max_pages = max_pages
        
        # Perform crawl
        crawl_result = web_spider.crawl_website(target_url)
        
        if 'error' in crawl_result:
            return jsonify(crawl_result), 400
        
        return jsonify({
            'success': True,
            'crawl_result': crawl_result,
            'message': f'Crawl completed. Found {crawl_result.get("total_pages_crawled", 0)} pages and {crawl_result.get("total_injection_points", 0)} injection points.'
        })
        
    except Exception as e:
        logger.error(f"Error in spider-crawl: {e}")
        return jsonify({'error': str(e)}), 500

@enhanced_attack_bp.route('/execute-sql-injection', methods=['POST'])
def execute_sql_injection():
    """Execute step-by-step SQL injection attack"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        injection_points = data.get('injection_points', [])
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        if not injection_points:
            return jsonify({'error': 'injection_points is required'}), 400
        
        logger.info(f"Starting SQL injection attack on {target_url}")
        
        # Execute attack
        attack_result = step_executor.execute_sql_injection_attack(target_url, injection_points)
        
        if 'error' in attack_result:
            return jsonify(attack_result), 400
        
        return jsonify({
            'success': True,
            'attack_result': attack_result,
            'message': f'SQL injection attack completed. Found {attack_result.get("vulnerabilities_found", 0)} vulnerabilities.'
        })
        
    except Exception as e:
        logger.error(f"Error in execute-sql-injection: {e}")
        return jsonify({'error': str(e)}), 500

@enhanced_attack_bp.route('/full-attack-analysis', methods=['POST'])
def full_attack_analysis():
    """Perform complete attack analysis: crawl + execute attacks"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        max_pages = data.get('max_pages', 50)
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        logger.info(f"Starting full attack analysis for {target_url}")
        
        # Step 1: Crawl website
        web_spider.max_pages = max_pages
        crawl_result = web_spider.crawl_website(target_url)
        
        if 'error' in crawl_result:
            return jsonify(crawl_result), 400
        
        # Step 2: Execute SQL injection attacks
        injection_points = crawl_result.get('injection_points', [])
        attack_result = None
        
        if injection_points:
            attack_result = step_executor.execute_sql_injection_attack(target_url, injection_points)
        
        # Step 3: Generate comprehensive report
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
            'recommendations': _generate_comprehensive_recommendations(crawl_result, attack_result)
        }
        
        return jsonify({
            'success': True,
            'comprehensive_report': comprehensive_report,
            'message': f'Full attack analysis completed. Crawled {crawl_result.get("total_pages_crawled", 0)} pages and found {attack_result.get("vulnerabilities_found", 0) if attack_result else 0} vulnerabilities.'
        })
        
    except Exception as e:
        logger.error(f"Error in full-attack-analysis: {e}")
        return jsonify({'error': str(e)}), 500

@enhanced_attack_bp.route('/get-attack-progress', methods=['GET'])
def get_attack_progress():
    """Get current attack progress"""
    try:
        attack_id = request.args.get('attack_id')
        
        if attack_id:
            progress = step_executor.get_attack_progress(attack_id)
            if progress:
                return jsonify({
                    'success': True,
                    'progress': progress
                })
            else:
                return jsonify({'error': 'Attack not found'}), 404
        else:
            all_attacks = step_executor.get_all_attacks()
            return jsonify({
                'success': True,
                'all_attacks': all_attacks
            })
        
    except Exception as e:
        logger.error(f"Error in get-attack-progress: {e}")
        return jsonify({'error': str(e)}), 500

@enhanced_attack_bp.route('/get-step-by-step-guide', methods=['POST'])
def get_step_by_step_guide():
    """Get step-by-step attack guide for specific target"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        # Generate comprehensive guide
        guide = {
            'target_url': target_url,
            'steps': [
                {
                    'step': 1,
                    'title': 'Website Reconnaissance',
                    'description': 'Crawl the entire website to discover all pages, forms, and parameters',
                    'actions': [
                        'Use web spider to crawl all accessible pages',
                        'Identify all forms and input fields',
                        'Map all URL parameters and hidden inputs',
                        'Analyze JavaScript variables and AJAX endpoints'
                    ],
                    'expected_outcome': 'Complete map of all potential injection points',
                    'tools_used': 'Web Spider, HTML Parser, JavaScript Analyzer'
                },
                {
                    'step': 2,
                    'title': 'Parameter Analysis',
                    'description': 'Analyze each discovered parameter for injection potential',
                    'actions': [
                        'Categorize parameters by risk level (High/Medium/Low)',
                        'Identify parameter types (user ID, search, form input, etc.)',
                        'Generate specific payloads for each parameter type',
                        'Prioritize testing order based on risk assessment'
                    ],
                    'expected_outcome': 'Prioritized list of injection points with specific payloads',
                    'tools_used': 'Risk Assessment Engine, Payload Generator'
                },
                {
                    'step': 3,
                    'title': 'Basic SQL Injection Testing',
                    'description': 'Test basic SQL injection payloads on all identified points',
                    'actions': [
                        'Test each parameter with basic payloads: \' OR \'1\'=\'1',
                        'Look for SQL error messages in responses',
                        'Check for response time changes (time-based blind injection)',
                        'Verify payload reflection in responses'
                    ],
                    'expected_outcome': 'Identification of vulnerable parameters',
                    'tools_used': 'HTTP Request Engine, Response Analyzer'
                },
                {
                    'step': 4,
                    'title': 'Advanced SQL Injection Testing',
                    'description': 'Perform advanced injection techniques on vulnerable points',
                    'actions': [
                        'Test UNION-based injection for data extraction',
                        'Test time-based blind injection with SLEEP() functions',
                        'Test boolean-based blind injection',
                        'Test error-based injection for information disclosure'
                    ],
                    'expected_outcome': 'Confirmation of vulnerability types and exploitation methods',
                    'tools_used': 'Advanced Payload Engine, Response Pattern Analyzer'
                },
                {
                    'step': 5,
                    'title': 'Data Extraction',
                    'description': 'Extract sensitive information from vulnerable parameters',
                    'actions': [
                        'Extract database version and user information',
                        'Enumerate database tables and columns',
                        'Extract sensitive data (usernames, passwords, etc.)',
                        'Document all extracted information'
                    ],
                    'expected_outcome': 'Complete database schema and sensitive data',
                    'tools_used': 'Data Extraction Engine, Database Schema Mapper'
                },
                {
                    'step': 6,
                    'title': 'Report Generation',
                    'description': 'Generate comprehensive security report',
                    'actions': [
                        'Document all vulnerabilities found',
                        'Provide specific remediation steps',
                        'Generate proof-of-concept exploits',
                        'Create security recommendations'
                    ],
                    'expected_outcome': 'Complete security assessment report',
                    'tools_used': 'Report Generator, Vulnerability Database'
                }
            ],
            'estimated_time': '30-60 minutes depending on website size',
            'difficulty_level': 'Intermediate to Advanced',
            'prerequisites': [
                'Basic understanding of SQL injection',
                'Knowledge of HTTP protocols',
                'Understanding of web application security'
            ]
        }
        
        return jsonify({
            'success': True,
            'guide': guide,
            'message': 'Step-by-step guide generated successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in get-step-by-step-guide: {e}")
        return jsonify({'error': str(e)}), 500

def _generate_comprehensive_recommendations(crawl_result: dict, attack_result: dict) -> list:
    """Generate comprehensive security recommendations"""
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
