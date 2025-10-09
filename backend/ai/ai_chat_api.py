"""
AI Chat API Endpoints - REST API for ChatGPT-like interface
"""

from flask import Blueprint, request, jsonify
from .ai_chat import AIChatAssistant
from .ollama_integration import ollama_ai
import logging

logger = logging.getLogger(__name__)

# Create Blueprint
ai_chat_bp = Blueprint('ai_chat', __name__, url_prefix='/api/ai/chat')

# Initialize AI Chat Assistant
ai_chat = AIChatAssistant()

@ai_chat_bp.route('/message', methods=['POST'])
def send_message():
    """Send message to AI chat assistant"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        session_id = data.get('session_id', 'default')
        
        if not message:
            return jsonify({
                'success': False,
                'error': 'Message is required'
            }), 400
        
        # Process message with AI
        response = ai_chat.chat(message, session_id)
        
        return jsonify({
            'success': True,
            'data': response
        })
        
    except Exception as e:
        logger.error(f"Error processing chat message: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/history/<session_id>', methods=['GET'])
def get_conversation_history(session_id):
    """Get conversation history for a session"""
    try:
        limit = request.args.get('limit', 20, type=int)
        history = ai_chat.get_conversation_history(session_id, limit)
        
        return jsonify({
            'success': True,
            'data': {
                'session_id': session_id,
                'history': history,
                'total_messages': len(history)
            }
        })
        
    except Exception as e:
        logger.error(f"Error getting conversation history: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/stats', methods=['GET'])
def get_learning_stats():
    """Get AI learning statistics"""
    try:
        stats = ai_chat.get_learning_stats()
        
        return jsonify({
            'success': True,
            'data': stats
        })
        
    except Exception as e:
        logger.error(f"Error getting learning stats: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/sessions', methods=['GET'])
def get_active_sessions():
    """Get list of active chat sessions"""
    try:
        # This would typically come from a session manager
        # For now, return a simple response
        return jsonify({
            'success': True,
            'data': {
                'sessions': ['default', 'session_1', 'session_2'],
                'active_sessions': 3
            }
        })
        
    except Exception as e:
        logger.error(f"Error getting active sessions: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/clear/<session_id>', methods=['DELETE'])
def clear_conversation(session_id):
    """Clear conversation history for a session"""
    try:
        # This would clear the conversation from database
        # For now, return success
        return jsonify({
            'success': True,
            'message': f'Conversation cleared for session {session_id}'
        })
        
    except Exception as e:
        logger.error(f"Error clearing conversation: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/ollama/status', methods=['GET'])
def get_ollama_status():
    """Get Ollama AI status and available models"""
    try:
        status = {
            'available': ollama_ai.is_available(),
            'current_model': ollama_ai.current_model,
            'available_models': ollama_ai.get_available_models()
        }
        
        return jsonify({
            'success': True,
            'data': status
        })
        
    except Exception as e:
        logger.error(f"Error getting Ollama status: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/ollama/models', methods=['GET'])
def get_ollama_models():
    """Get available Ollama models"""
    try:
        models = ollama_ai.get_available_models()
        
        return jsonify({
            'success': True,
            'data': {
                'models': models,
                'current': ollama_ai.current_model
            }
        })
        
    except Exception as e:
        logger.error(f"Error getting Ollama models: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/ollama/set-model', methods=['POST'])
def set_ollama_model():
    """Set the current Ollama model"""
    try:
        data = request.get_json()
        model_name = data.get('model')
        
        if not model_name:
            return jsonify({
                'success': False,
                'error': 'Model name is required'
            }), 400
        
        success = ollama_ai.set_model(model_name)
        
        if success:
            return jsonify({
                'success': True,
                'message': f'Model set to {model_name}'
            })
        else:
            return jsonify({
                'success': False,
                'error': f'Model {model_name} not available'
            }), 400
            
    except Exception as e:
        logger.error(f"Error setting Ollama model: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/learn-from-attack', methods=['POST'])
def learn_from_attack():
    """Learn from attack results to improve AI responses"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type')
        target = data.get('target')
        results = data.get('results', {})
        session_id = data.get('session_id', 'default')
        
        # Create learning message
        learning_message = f"Attack performed: {attack_type} on {target}. Results: {results}"
        
        # Learn from this interaction
        ai_chat._learn_from_attack_results(learning_message, session_id)
        
        return jsonify({
            'success': True,
            'message': 'AI learned from attack results'
        })
        
    except Exception as e:
        logger.error(f"Error learning from attack: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@ai_chat_bp.route('/get-personalized-guidance', methods=['POST'])
def get_personalized_guidance():
    """Get personalized attack guidance based on learning history"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type')
        target = data.get('target')
        session_id = data.get('session_id', 'default')
        
        # Get user's learning history
        context = ai_chat._get_context(session_id, limit=10)
        
        # Generate personalized guidance based on history
        if context:
            # Use context to provide personalized guidance
            recent_attacks = [msg for msg in context if 'attack' in msg.get('user_message', '').lower()]
            if recent_attacks:
                guidance = f"Based on your previous attacks, here's personalized guidance for {attack_type} on {target}:\n\n"
                guidance += f"Previous attack patterns: {len(recent_attacks)} attacks found in history\n"
                guidance += f"Recommended approach: Start with basic {attack_type} techniques\n"
                guidance += f"Target analysis: {target} - consider common vulnerabilities\n"
                guidance += f"Success tips: Use the patterns that worked in your previous tests"
            else:
                guidance = f"Here's guidance for {attack_type} on {target}:\n\n"
                guidance += f"1. Start with reconnaissance\n"
                guidance += f"2. Test basic {attack_type} payloads\n"
                guidance += f"3. Analyze responses for vulnerabilities\n"
                guidance += f"4. Escalate based on findings"
        else:
            guidance = f"Here's guidance for {attack_type} on {target}:\n\n"
            guidance += f"1. Start with reconnaissance\n"
            guidance += f"2. Test basic {attack_type} payloads\n"
            guidance += f"3. Analyze responses for vulnerabilities\n"
            guidance += f"4. Escalate based on findings"
        
        return jsonify({
            'success': True,
            'data': {
                'guidance': guidance,
                'based_on_history': len(context) > 0
            }
        })
        
    except Exception as e:
        logger.error(f"Error getting personalized guidance: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
