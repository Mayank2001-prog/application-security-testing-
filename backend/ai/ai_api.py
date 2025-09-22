"""
AI API Endpoints - REST API for AI Security Assistant
"""

from flask import Blueprint, request, jsonify
from .ai_assistant_simple import AISecurityAssistant
from .attack_predictor import AttackPredictor
from .payload_generator import PayloadGenerator
from .vulnerability_analyzer import VulnerabilityAnalyzer
from .internet_reference import InternetReference
from .ai_report_generator import AIReportGenerator
import logging

logger = logging.getLogger(__name__)

# Create Blueprint
ai_bp = Blueprint('ai', __name__, url_prefix='/api/ai')

# Initialize AI components
ai_assistant = AISecurityAssistant()
attack_predictor = AttackPredictor()
payload_generator = PayloadGenerator()
vulnerability_analyzer = VulnerabilityAnalyzer()
internet_reference = InternetReference()
ai_report_generator = AIReportGenerator()

@ai_bp.route('/analyze-target', methods=['POST'])
def analyze_target():
    """Analyze target and provide attack suggestions"""
    try:
        data = request.get_json()
        target = data.get('target', {})
        
        # Analyze target
        analysis = ai_assistant.analyze_target(target)
        
        return jsonify({
            'success': True,
            'analysis': analysis
        })
        
    except Exception as e:
        logger.error(f"Error analyzing target: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/get-attack-guidance', methods=['POST'])
def get_attack_guidance():
    """Get specific guidance for attack type"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type', '')
        target = data.get('target', {})
        
        # Get guidance
        guidance = ai_assistant.get_attack_guidance(attack_type, target)
        
        return jsonify({
            'success': True,
            'guidance': guidance
        })
        
    except Exception as e:
        logger.error(f"Error getting attack guidance: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/predict-success', methods=['POST'])
def predict_success():
    """Predict attack success probability"""
    try:
        data = request.get_json()
        attack_config = data.get('attack_config', {})
        
        # Predict success
        prediction = attack_predictor.predict_attack_success(attack_config)
        
        return jsonify({
            'success': True,
            'prediction': prediction
        })
        
    except Exception as e:
        logger.error(f"Error predicting success: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/generate-payloads', methods=['POST'])
def generate_payloads():
    """Generate optimized payloads"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type', '')
        target_info = data.get('target_info', {})
        count = data.get('count', 10)
        
        # Generate payloads
        payloads = payload_generator.generate_payloads(attack_type, target_info, count)
        
        return jsonify({
            'success': True,
            'payloads': payloads
        })
        
    except Exception as e:
        logger.error(f"Error generating payloads: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/analyze-vulnerabilities', methods=['POST'])
def analyze_vulnerabilities():
    """Analyze response for vulnerabilities"""
    try:
        data = request.get_json()
        response_data = data.get('response_data', {})
        
        # Analyze vulnerabilities
        analysis = vulnerability_analyzer.analyze_response(response_data)
        
        return jsonify({
            'success': True,
            'analysis': analysis
        })
        
    except Exception as e:
        logger.error(f"Error analyzing vulnerabilities: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/search-reference', methods=['POST'])
def search_reference():
    """Search for security references"""
    try:
        data = request.get_json()
        query = data.get('query', '')
        
        # Search references
        references = internet_reference.search_security_reference(query)
        
        return jsonify({
            'success': True,
            'references': references
        })
        
    except Exception as e:
        logger.error(f"Error searching references: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/generate-report', methods=['POST'])
def generate_report():
    """Generate AI-powered security report"""
    try:
        data = request.get_json()
        attack_data = data.get('attack_data', {})
        
        # Generate report
        report = ai_report_generator.generate_attack_report(attack_data)
        
        return jsonify({
            'success': True,
            'report': report
        })
        
    except Exception as e:
        logger.error(f"Error generating report: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/learn-from-attack', methods=['POST'])
def learn_from_attack():
    """Learn from attack results"""
    try:
        data = request.get_json()
        attack_id = data.get('attack_id', '')
        config = data.get('config', {})
        results = data.get('results', {})
        
        # Learn from attack
        attack_predictor.learn_from_attack(attack_id, config, results)
        
        # Learn from payloads
        if 'successful_payloads' in results:
            payload_generator.learn_from_success(
                config.get('type', ''),
                config.get('target', {}),
                results['successful_payloads']
            )
        
        # Learn from analysis
        if 'vulnerability_analysis' in results:
            vulnerability_analyzer.learn_from_analysis(results['vulnerability_analysis'])
        
        return jsonify({
            'success': True,
            'message': 'Learning completed successfully'
        })
        
    except Exception as e:
        logger.error(f"Error learning from attack: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/get-statistics', methods=['GET'])
def get_statistics():
    """Get AI module statistics"""
    try:
        stats = {
            'attack_predictor': attack_predictor.get_attack_statistics(),
            'payload_generator': payload_generator.get_payload_statistics(),
            'vulnerability_analyzer': vulnerability_analyzer.get_analysis_statistics(),
            'internet_reference': internet_reference.get_research_statistics(),
            'ai_report_generator': ai_report_generator.get_report_statistics()
        }
        
        return jsonify({
            'success': True,
            'statistics': stats
        })
        
    except Exception as e:
        logger.error(f"Error getting statistics: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/get-latest-threats', methods=['GET'])
def get_latest_threats():
    """Get latest security threats"""
    try:
        limit = request.args.get('limit', 10, type=int)
        threats = internet_reference.get_latest_threats(limit)
        
        return jsonify({
            'success': True,
            'threats': threats
        })
        
    except Exception as e:
        logger.error(f"Error getting latest threats: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_bp.route('/get-security-trends', methods=['GET'])
def get_security_trends():
    """Get current security trends"""
    try:
        trends = internet_reference.get_security_trends()
        
        return jsonify({
            'success': True,
            'trends': trends
        })
        
    except Exception as e:
        logger.error(f"Error getting security trends: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
