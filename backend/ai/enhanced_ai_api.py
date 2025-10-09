"""
Enhanced AI API - Comprehensive AI-powered security testing API
"""

from flask import Blueprint, request, jsonify
import logging
from .website_analyzer import WebsiteAnalyzer
from .attack_session_manager import AttackSessionManager
from .payload_generator import PayloadGenerator
from .vulnerability_analyzer import VulnerabilityAnalyzer
from .ai_assistant import AISecurityAssistant

logger = logging.getLogger(__name__)

# Create Blueprint
ai_bp = Blueprint('enhanced_ai', __name__, url_prefix='/api/ai')

# Initialize AI components
website_analyzer = WebsiteAnalyzer()
attack_session_manager = AttackSessionManager()
payload_generator = PayloadGenerator()
vulnerability_analyzer = VulnerabilityAnalyzer()
ai_assistant = AISecurityAssistant()

@ai_bp.route('/analyze-website', methods=['POST'])
def analyze_website():
    """Comprehensive website analysis with AI insights"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        logger.info(f"Starting comprehensive analysis of {target_url}")
        
        # Perform comprehensive analysis
        analysis_result = website_analyzer.analyze_website(target_url)
        
        if 'error' in analysis_result:
            return jsonify(analysis_result), 400
        
        # Generate AI insights
        ai_insights = {
            'risk_assessment': analysis_result.get('risk_assessment', {}),
            'attack_opportunities': analysis_result.get('attack_suggestions', []),
            'payload_recommendations': analysis_result.get('payloads', {}),
            'security_recommendations': analysis_result.get('recommendations', []),
            'technology_analysis': analysis_result.get('technology_stack', {}),
            'vulnerability_summary': {
                'total_vulnerabilities': len(analysis_result.get('vulnerabilities', [])),
                'critical_vulnerabilities': len([v for v in analysis_result.get('vulnerabilities', []) if v.get('severity') == 'Critical']),
                'high_vulnerabilities': len([v for v in analysis_result.get('vulnerabilities', []) if v.get('severity') == 'High']),
                'vulnerability_types': list(set([v.get('type') for v in analysis_result.get('vulnerabilities', [])]))
            }
        }
        
        return jsonify({
            'success': True,
            'analysis': analysis_result,
            'ai_insights': ai_insights,
            'message': f'Analysis completed for {target_url}'
        })
        
    except Exception as e:
        logger.error(f"Error in analyze-website: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/create-attack-session', methods=['POST'])
def create_attack_session():
    """Create AI-powered attack session"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        user_id = data.get('user_id')
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        logger.info(f"Creating attack session for {target_url}")
        
        # Create session
        session_result = attack_session_manager.create_session(target_url, user_id)
        
        if 'error' in session_result:
            return jsonify(session_result), 400
        
        return jsonify({
            'success': True,
            'session': session_result,
            'message': 'Attack session created successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in create-attack-session: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/execute-attack', methods=['POST'])
def execute_attack():
    """Execute attack with AI guidance"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        attack_type = data.get('attack_type')
        attack_config = data.get('attack_config', {})
        
        if not all([session_id, attack_type]):
            return jsonify({'error': 'session_id and attack_type are required'}), 400
        
        logger.info(f"Executing {attack_type} attack in session {session_id}")
        
        # Execute attack
        attack_result = attack_session_manager.execute_attack(session_id, attack_type, attack_config)
        
        if 'error' in attack_result:
            return jsonify(attack_result), 400
        
        return jsonify({
            'success': True,
            'attack_result': attack_result,
            'message': f'{attack_type} attack executed successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in execute-attack: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/get-session-status', methods=['GET'])
def get_session_status():
    """Get session status and AI insights"""
    try:
        session_id = request.args.get('session_id')
        
        if not session_id:
            return jsonify({'error': 'session_id is required'}), 400
        
        # Get session status
        status_result = attack_session_manager.get_session_status(session_id)
        
        if 'error' in status_result:
            return jsonify(status_result), 400
        
        return jsonify({
            'success': True,
            'status': status_result,
            'message': 'Session status retrieved successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in get-session-status: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/end-session', methods=['POST'])
def end_session():
    """End session and get final report"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        
        if not session_id:
            return jsonify({'error': 'session_id is required'}), 400
        
        # End session
        end_result = attack_session_manager.end_session(session_id)
        
        if 'error' in end_result:
            return jsonify(end_result), 400
        
        return jsonify({
            'success': True,
            'final_report': end_result,
            'message': 'Session ended successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in end-session: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/generate-payloads', methods=['POST'])
def generate_payloads():
    """Generate AI-optimized payloads"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type')
        target_info = data.get('target_info', {})
        count = data.get('count', 10)
        
        if not attack_type:
            return jsonify({'error': 'attack_type is required'}), 400
        
        logger.info(f"Generating {count} payloads for {attack_type}")
        
        # Generate payloads
        payloads = payload_generator.generate_payloads(attack_type, target_info, count)
        
        return jsonify({
            'success': True,
            'payloads': payloads,
            'count': len(payloads),
            'attack_type': attack_type,
            'message': f'Generated {len(payloads)} payloads for {attack_type}'
        })
        
    except Exception as e:
        logger.error(f"Error in generate-payloads: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/analyze-response', methods=['POST'])
def analyze_response():
    """Analyze response for vulnerabilities"""
    try:
        data = request.get_json()
        response_data = data.get('response_data')
        
        if not response_data:
            return jsonify({'error': 'response_data is required'}), 400
        
        logger.info("Analyzing response for vulnerabilities")
        
        # Analyze response
        analysis_result = vulnerability_analyzer.analyze_response(response_data)
        
        if 'error' in analysis_result:
            return jsonify(analysis_result), 400
        
        return jsonify({
            'success': True,
            'analysis': analysis_result,
            'message': 'Response analysis completed'
        })
        
    except Exception as e:
        logger.error(f"Error in analyze-response: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/get-ai-guidance', methods=['POST'])
def get_ai_guidance():
    """Get AI guidance for attack"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type')
        target = data.get('target', {})
        
        if not attack_type:
            return jsonify({'error': 'attack_type is required'}), 400
        
        logger.info(f"Getting AI guidance for {attack_type}")
        
        # Get AI guidance
        guidance = ai_assistant.get_attack_guidance(attack_type, target)
        
        if 'error' in guidance:
            return jsonify(guidance), 400
        
        return jsonify({
            'success': True,
            'guidance': guidance,
            'message': f'AI guidance generated for {attack_type}'
        })
        
    except Exception as e:
        logger.error(f"Error in get-ai-guidance: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/predict-success', methods=['POST'])
def predict_success():
    """Predict attack success probability"""
    try:
        data = request.get_json()
        attack_config = data.get('attack_config')
        
        if not attack_config:
            return jsonify({'error': 'attack_config is required'}), 400
        
        logger.info("Predicting attack success probability")
        
        # Predict success
        prediction = ai_assistant.predict_attack_success(attack_config)
        
        if 'error' in prediction:
            return jsonify(prediction), 400
        
        return jsonify({
            'success': True,
            'prediction': prediction,
            'message': 'Success prediction completed'
        })
        
    except Exception as e:
        logger.error(f"Error in predict-success: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/learn-from-results', methods=['POST'])
def learn_from_results():
    """Learn from attack results"""
    try:
        data = request.get_json()
        attack_id = data.get('attack_id')
        results = data.get('results')
        
        if not all([attack_id, results]):
            return jsonify({'error': 'attack_id and results are required'}), 400
        
        logger.info(f"Learning from attack results for {attack_id}")
        
        # Learn from results
        ai_assistant.learn_from_results(attack_id, results)
        
        return jsonify({
            'success': True,
            'message': 'Learning completed successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in learn-from-results: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/get-internet-reference', methods=['POST'])
def get_internet_reference():
    """Get internet reference for security topics"""
    try:
        data = request.get_json()
        query = data.get('query')
        
        if not query:
            return jsonify({'error': 'query is required'}), 400
        
        logger.info(f"Getting internet reference for: {query}")
        
        # Get reference
        reference = ai_assistant.get_internet_reference(query)
        
        if 'error' in reference:
            return jsonify(reference), 400
        
        return jsonify({
            'success': True,
            'reference': reference,
            'message': f'Reference data retrieved for: {query}'
        })
        
    except Exception as e:
        logger.error(f"Error in get-internet-reference: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/quick-analysis', methods=['POST'])
def quick_analysis():
    """Quick website analysis for immediate insights"""
    try:
        data = request.get_json()
        target_url = data.get('target_url')
        
        if not target_url:
            return jsonify({'error': 'target_url is required'}), 400
        
        logger.info(f"Performing quick analysis of {target_url}")
        
        # Get quick analysis
        summary = website_analyzer.get_analysis_summary(target_url)
        
        if 'error' in summary:
            return jsonify(summary), 400
        
        return jsonify({
            'success': True,
            'summary': summary,
            'message': 'Quick analysis completed'
        })
        
    except Exception as e:
        logger.error(f"Error in quick-analysis: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/get-all-sessions', methods=['GET'])
def get_all_sessions():
    """Get all active and historical sessions"""
    try:
        sessions = attack_session_manager.get_all_sessions()
        
        return jsonify({
            'success': True,
            'sessions': sessions,
            'message': 'Sessions retrieved successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in get-all-sessions: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/get-payload-statistics', methods=['GET'])
def get_payload_statistics():
    """Get payload generation statistics"""
    try:
        stats = payload_generator.get_payload_statistics()
        
        return jsonify({
            'success': True,
            'statistics': stats,
            'message': 'Payload statistics retrieved successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in get-payload-statistics: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/get-vulnerability-statistics', methods=['GET'])
def get_vulnerability_statistics():
    """Get vulnerability analysis statistics"""
    try:
        stats = vulnerability_analyzer.get_analysis_statistics()
        
        return jsonify({
            'success': True,
            'statistics': stats,
            'message': 'Vulnerability statistics retrieved successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in get-vulnerability-statistics: {e}")
        return jsonify({'error': str(e)}), 500

@ai_bp.route('/health', methods=['GET'])
def health_check():
    """Health check for AI services"""
    try:
        return jsonify({
            'success': True,
            'status': 'healthy',
            'services': {
                'website_analyzer': 'active',
                'attack_session_manager': 'active',
                'payload_generator': 'active',
                'vulnerability_analyzer': 'active',
                'ai_assistant': 'active'
            },
            'message': 'All AI services are operational'
        })
        
    except Exception as e:
        logger.error(f"Error in health check: {e}")
        return jsonify({'error': str(e)}), 500
