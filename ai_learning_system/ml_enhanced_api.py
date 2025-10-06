#!/usr/bin/env python3
"""
ML Enhanced AI API - Advanced AI with Machine Learning
Provides intelligent responses based on codebase knowledge and ML analysis
"""

import os
import sys
import json
import logging
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from pathlib import Path

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from ml_enhanced_brain import create_ml_enhanced_ai_brain, MLEnhancedAIBrain
from ai_brain import AILearningDatabase

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Global AI Brain instance
ai_brain = None

def initialize_ai_brain():
    """Initialize the ML Enhanced AI Brain"""
    global ai_brain
    try:
        # Get codebase path
        codebase_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        
        # Create ML Enhanced AI Brain
        ai_brain = create_ml_enhanced_ai_brain(codebase_path)
        
        logger.info("ML Enhanced AI Brain initialized successfully")
        return True
        
    except Exception as e:
        logger.error(f"Error initializing AI Brain: {e}")
        return False

@app.route('/api/ai/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ai_type': 'ML Enhanced AI Brain',
        'timestamp': datetime.now().isoformat(),
        'features': [
            'Codebase Analysis',
            'ML Pattern Recognition',
            'Intent Classification',
            'Contextual Responses',
            'Learning from Interactions',
            'Attack Guidance',
            'Troubleshooting Support'
        ]
    })

@app.route('/api/ai/chat', methods=['POST'])
def chat():
    """Enhanced chat endpoint with ML capabilities"""
    try:
        data = request.get_json()
        user_input = data.get('message', '')
        context = data.get('context', 'general')
        
        if not user_input:
            return jsonify({
                'error': 'Message is required',
                'status': 'error'
            }), 400
        
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Generate ML-enhanced response
        response = ai_brain.generate_ml_enhanced_response(user_input, context)
        
        # Store conversation
        ai_brain.conversation_history.append({
            'user': user_input,
            'ai': response,
            'timestamp': datetime.now().isoformat(),
            'context': context
        })
        
        # Keep only last 100 conversations
        if len(ai_brain.conversation_history) > 100:
            ai_brain.conversation_history = ai_brain.conversation_history[-100:]
        
        return jsonify({
            'response': response,
            'status': 'success',
            'timestamp': datetime.now().isoformat(),
            'ai_type': 'ML Enhanced',
            'context': context
        })
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        return jsonify({
            'error': f'Chat error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/analyze-code', methods=['POST'])
def analyze_code():
    """Analyze code using ML techniques"""
    try:
        data = request.get_json()
        code = data.get('code', '')
        file_path = data.get('file_path', '')
        
        if not code:
            return jsonify({
                'error': 'Code is required',
                'status': 'error'
            }), 400
        
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Analyze code using ML
        analysis = ai_brain.ml_analyzer.analyze_file_ml(Path(file_path) if file_path else None)
        
        return jsonify({
            'analysis': analysis,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in analyze-code endpoint: {e}")
        return jsonify({
            'error': f'Code analysis error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/learn-attack', methods=['POST'])
def learn_attack():
    """Learn from attack execution"""
    try:
        data = request.get_json()
        attack_type = data.get('attack_type', '')
        success = data.get('success', False)
        details = data.get('details', {})
        
        if not attack_type:
            return jsonify({
                'error': 'Attack type is required',
                'status': 'error'
            }), 400
        
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Learn from attack using ML
        learning_result = ai_brain.learn_from_attack_ml(attack_type, success, details)
        
        return jsonify({
            'learning_result': learning_result,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in learn-attack endpoint: {e}")
        return jsonify({
            'error': f'Attack learning error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/patterns', methods=['GET'])
def get_patterns():
    """Get learned patterns"""
    try:
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Get patterns from knowledge base
        patterns = ai_brain.knowledge_base.get('ml_analysis', {}).get('patterns', [])
        
        return jsonify({
            'patterns': patterns,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in patterns endpoint: {e}")
        return jsonify({
            'error': f'Patterns error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/similar-code', methods=['POST'])
def find_similar_code():
    """Find similar code using ML"""
    try:
        data = request.get_json()
        query = data.get('query', '')
        
        if not query:
            return jsonify({
                'error': 'Query is required',
                'status': 'error'
            }), 400
        
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Find similar code using ML
        similar_code = ai_brain.find_relevant_code_ml(query)
        
        return jsonify({
            'similar_code': similar_code,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in similar-code endpoint: {e}")
        return jsonify({
            'error': f'Similar code error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/stats', methods=['GET'])
def get_stats():
    """Get AI learning statistics"""
    try:
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Get learning stats
        stats = ai_brain.get_learning_stats()
        
        # Get ML analysis stats
        ml_stats = ai_brain.knowledge_base.get('ml_analysis', {})
        
        return jsonify({
            'learning_stats': stats,
            'ml_analysis': {
                'files_analyzed': ml_stats.get('files_analyzed', 0),
                'functions_found': len(ml_stats.get('functions', [])),
                'classes_found': len(ml_stats.get('classes', [])),
                'patterns_found': len(ml_stats.get('patterns', []))
            },
            'conversation_history': len(ai_brain.conversation_history),
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in stats endpoint: {e}")
        return jsonify({
            'error': f'Stats error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/reset', methods=['POST'])
def reset_ai():
    """Reset AI learning data"""
    try:
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Reset conversation history
        ai_brain.conversation_history = []
        
        # Re-initialize AI brain
        initialize_ai_brain()
        
        return jsonify({
            'message': 'AI Brain reset successfully',
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in reset endpoint: {e}")
        return jsonify({
            'error': f'Reset error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/export', methods=['GET'])
def export_learning():
    """Export learning data"""
    try:
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Get all learning data
        all_data = ai_brain.db.get_learning_data(limit=10000)
        
        # Get conversation history
        conversations = ai_brain.conversation_history
        
        # Get ML analysis
        ml_analysis = ai_brain.knowledge_base.get('ml_analysis', {})
        
        export_data = {
            'learning_data': all_data,
            'conversations': conversations,
            'ml_analysis': ml_analysis,
            'export_timestamp': datetime.now().isoformat(),
            'total_items': len(all_data) + len(conversations)
        }
        
        return jsonify({
            'export_data': export_data,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in export endpoint: {e}")
        return jsonify({
            'error': f'Export error: {str(e)}',
            'status': 'error'
        }), 500

@app.route('/api/ai/import', methods=['POST'])
def import_learning():
    """Import learning data"""
    try:
        data = request.get_json()
        import_data = data.get('import_data', {})
        
        if not import_data:
            return jsonify({
                'error': 'Import data is required',
                'status': 'error'
            }), 400
        
        if not ai_brain:
            return jsonify({
                'error': 'AI Brain not initialized',
                'status': 'error'
            }), 500
        
        # Import learning data
        imported_count = 0
        
        # Import learning data
        for item in import_data.get('learning_data', []):
            try:
                ai_brain.db.store_learning(item)
                imported_count += 1
            except Exception as e:
                logger.error(f"Error importing item: {e}")
        
        # Import conversations
        for conv in import_data.get('conversations', []):
            ai_brain.conversation_history.append(conv)
        
        return jsonify({
            'message': f'Successfully imported {imported_count} items',
            'imported_count': imported_count,
            'status': 'success',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in import endpoint: {e}")
        return jsonify({
            'error': f'Import error: {str(e)}',
            'status': 'error'
        }), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'error': 'Endpoint not found',
        'status': 'error'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({
        'error': 'Internal server error',
        'status': 'error'
    }), 500

def main():
    """Main function to run the ML Enhanced AI API"""
    print("🚀 Starting ML Enhanced AI API Server...")
    
    # Initialize AI Brain
    if not initialize_ai_brain():
        print("❌ Failed to initialize AI Brain. Exiting...")
        sys.exit(1)
    
    print("✅ ML Enhanced AI Brain initialized successfully!")
    print("🤖 AI Features:")
    print("   • Codebase Analysis with ML")
    print("   • Intent Classification")
    print("   • Pattern Recognition")
    print("   • Contextual Responses")
    print("   • Learning from Interactions")
    print("   • Attack Guidance")
    print("   • Troubleshooting Support")
    print()
    print("🌐 Server starting on http://localhost:5001")
    print("📚 API Documentation:")
    print("   • POST /api/ai/chat - Enhanced chat with ML")
    print("   • POST /api/ai/analyze-code - ML code analysis")
    print("   • POST /api/ai/learn-attack - Learn from attacks")
    print("   • GET /api/ai/patterns - Get learned patterns")
    print("   • POST /api/ai/similar-code - Find similar code")
    print("   • GET /api/ai/stats - Get learning statistics")
    print("   • POST /api/ai/reset - Reset AI learning")
    print("   • GET /api/ai/export - Export learning data")
    print("   • POST /api/ai/import - Import learning data")
    print()
    print("Press Ctrl+C to stop the server")
    
    # Run the Flask app
    app.run(
        host='0.0.0.0',
        port=5001,
        debug=True,
        threaded=True
    )

if __name__ == '__main__':
    main()
