#!/usr/bin/env python3
"""
AI API - REST API for AI Learning System
Provides endpoints for AI interaction and learning
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import logging
from datetime import datetime
from .ai_brain import create_ai_brain, AIBrain, create_ml_enhanced_ai_brain
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Global AI Brain instance
ai_brain = None

def initialize_ai_brain():
    """Initialize ML Enhanced AI Brain"""
    global ai_brain
    if ai_brain is None:
        codebase_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        
        # Try to create ML Enhanced AI Brain first
        try:
            ai_brain = create_ml_enhanced_ai_brain(codebase_path)
            logger.info("ML Enhanced AI Brain initialized successfully")
        except Exception as e:
            logger.warning(f"ML Enhanced AI Brain not available, falling back to basic AI Brain: {e}")
            ai_brain = create_ai_brain(codebase_path)
            logger.info("Basic AI Brain initialized successfully")

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ai_type': 'AI Learning System',
        'timestamp': datetime.now().isoformat(),
        'features': [
            'Codebase Analysis',
            'Attack Learning',
            'Conversation Memory',
            'Pattern Recognition',
            'Self-Learning'
        ]
    })

@app.route('/api/ai/chat', methods=['POST'])
def chat_with_ai():
    """Chat with AI assistant"""
    try:
        data = request.get_json()
        user_input = data.get('message', '')
        context = data.get('context', 'general')
        
        if not user_input:
            return jsonify({'error': 'Message is required'}), 400
        
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        # Generate AI response
        response = ai_brain.generate_response(user_input, context)
        
        return jsonify({
            'success': True,
            'response': response,
            'timestamp': datetime.now().isoformat(),
            'context': context
        })
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/learn', methods=['POST'])
def learn_from_interaction():
    """Learn from user interaction"""
    try:
        data = request.get_json()
        
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        # Learn from attack execution
        if data.get('type') == 'attack':
            ai_brain.learn_from_attack(
                attack_type=data.get('attack_type', ''),
                success=data.get('success', False),
                details=data.get('details', {})
            )
        
        return jsonify({
            'success': True,
            'message': 'Learning data stored successfully'
        })
        
    except Exception as e:
        logger.error(f"Error in learn endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/knowledge', methods=['GET'])
def get_knowledge():
    """Get AI knowledge base"""
    try:
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        category = request.args.get('category')
        limit = int(request.args.get('limit', 100))
        
        knowledge_data = ai_brain.db.get_learning_data(category, limit)
        
        return jsonify({
            'success': True,
            'knowledge': knowledge_data,
            'total_count': len(knowledge_data)
        })
        
    except Exception as e:
        logger.error(f"Error in knowledge endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/stats', methods=['GET'])
def get_ai_stats():
    """Get AI learning statistics"""
    try:
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        stats = ai_brain.get_learning_stats()
        
        return jsonify({
            'success': True,
            'stats': stats
        })
        
    except Exception as e:
        logger.error(f"Error in stats endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/analyze', methods=['POST'])
def analyze_code():
    """Analyze code for learning"""
    try:
        data = request.get_json()
        code = data.get('code', '')
        file_path = data.get('file_path', '')
        
        if not code:
            return jsonify({'error': 'Code is required'}), 400
        
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        # Analyze code
        analysis = ai_brain.code_analyzer.analyze_file(file_path)
        
        return jsonify({
            'success': True,
            'analysis': analysis
        })
        
    except Exception as e:
        logger.error(f"Error in analyze endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/guidance', methods=['POST'])
def get_guidance():
    """Get AI guidance for specific task"""
    try:
        data = request.get_json()
        task = data.get('task', '')
        context = data.get('context', 'general')
        
        if not task:
            return jsonify({'error': 'Task is required'}), 400
        
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        # Generate guidance
        guidance = ai_brain.generate_response(f"Help me with: {task}", context)
        
        return jsonify({
            'success': True,
            'guidance': guidance,
            'task': task,
            'context': context
        })
        
    except Exception as e:
        logger.error(f"Error in guidance endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check for AI system"""
    try:
        # Initialize AI Brain if not already done
        initialize_ai_brain()
        
        return jsonify({
            'success': True,
            'status': 'healthy',
            'ai_brain_initialized': ai_brain is not None,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in health check: {e}")
        return jsonify({
            'success': False,
            'status': 'unhealthy',
            'error': str(e)
        }), 500

if __name__ == '__main__':
    # Initialize AI Brain
    initialize_ai_brain()
    
    # Run the API server
    app.run(host='0.0.0.0', port=5001, debug=True)
