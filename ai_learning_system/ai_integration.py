#!/usr/bin/env python3
"""
AI Integration - Integrates AI Brain with main application
Provides seamless AI assistance throughout the platform
"""

import os
import sys
import json
import logging
from typing import Dict, Any, Optional
from datetime import datetime

# Add the ai_learning_system to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from ai_brain import create_ai_brain, AIBrain, create_ml_enhanced_ai_brain

logger = logging.getLogger(__name__)

class AIIntegration:
    """Integrates AI Brain with the main application"""
    
    def __init__(self, codebase_path: str):
        self.codebase_path = codebase_path
        self.ai_brain = None
        self.initialized = False
        self.ml_enhanced = False
        
    def initialize(self):
        """Initialize ML Enhanced AI Brain"""
        try:
            # Try to create ML Enhanced AI Brain first
            try:
                self.ai_brain = create_ml_enhanced_ai_brain(self.codebase_path)
                self.ml_enhanced = True
                logger.info("ML Enhanced AI Brain initialized successfully")
            except Exception as e:
                logger.warning(f"ML Enhanced AI Brain not available, falling back to basic AI Brain: {e}")
                self.ai_brain = create_ai_brain(self.codebase_path)
                self.ml_enhanced = False
                logger.info("Basic AI Brain initialized successfully")
            
            self.initialized = True
            logger.info("AI Integration initialized successfully")
            return True
        except Exception as e:
            logger.error(f"Failed to initialize AI Integration: {e}")
            return False
    
    def get_ai_response(self, user_input: str, context: str = "general") -> str:
        """Get ML Enhanced AI response"""
        if not self.initialized:
            return "AI system not initialized. Please try again."
        
        try:
            if self.ml_enhanced and hasattr(self.ai_brain, 'generate_ml_enhanced_response'):
                return self.ai_brain.generate_ml_enhanced_response(user_input, context)
            else:
                return self.ai_brain.generate_response(user_input, context)
        except Exception as e:
            logger.error(f"Error getting AI response: {e}")
            return f"Error generating response: {str(e)}"
    
    def learn_from_attack(self, attack_type: str, success: bool, details: Dict[str, Any]):
        """Learn from attack execution using ML"""
        if not self.initialized:
            return
        
        try:
            if self.ml_enhanced and hasattr(self.ai_brain, 'learn_from_attack_ml'):
                self.ai_brain.learn_from_attack_ml(attack_type, success, details)
                logger.info(f"ML Enhanced AI learned from {attack_type} attack execution")
            else:
                self.ai_brain.learn_from_attack(attack_type, success, details)
                logger.info(f"AI learned from {attack_type} attack execution")
        except Exception as e:
            logger.error(f"Error learning from attack: {e}")
    
    def get_attack_guidance(self, attack_type: str) -> str:
        """Get guidance for specific attack type"""
        if not self.initialized:
            return "AI system not initialized."
        
        try:
            guidance = self.ai_brain.generate_response(
                f"Provide guidance for {attack_type} attack",
                "attack_guidance"
            )
            return guidance
        except Exception as e:
            logger.error(f"Error getting attack guidance: {e}")
            return f"Error getting guidance: {str(e)}"
    
    def get_troubleshooting_help(self, error_message: str) -> str:
        """Get troubleshooting help for error"""
        if not self.initialized:
            return "AI system not initialized."
        
        try:
            help_text = self.ai_brain.generate_response(
                f"Help me troubleshoot this error: {error_message}",
                "troubleshooting"
            )
            return help_text
        except Exception as e:
            logger.error(f"Error getting troubleshooting help: {e}")
            return f"Error getting help: {str(e)}"
    
    def get_code_help(self, code_snippet: str, file_path: str = "") -> str:
        """Get help with code"""
        if not self.initialized:
            return "AI system not initialized."
        
        try:
            help_text = self.ai_brain.generate_response(
                f"Help me with this code: {code_snippet}",
                "code_help"
            )
            return help_text
        except Exception as e:
            logger.error(f"Error getting code help: {e}")
            return f"Error getting help: {str(e)}"
    
    def get_learning_stats(self) -> Dict[str, Any]:
        """Get AI learning statistics"""
        if not self.initialized:
            return {"error": "AI system not initialized"}
        
        try:
            return self.ai_brain.get_learning_stats()
        except Exception as e:
            logger.error(f"Error getting learning stats: {e}")
            return {"error": str(e)}
    
    def is_initialized(self) -> bool:
        """Check if AI system is initialized"""
        return self.initialized

# Global AI Integration instance
ai_integration = None

def get_ai_integration() -> Optional[AIIntegration]:
    """Get global AI Integration instance"""
    global ai_integration
    if ai_integration is None:
        codebase_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        ai_integration = AIIntegration(codebase_path)
        ai_integration.initialize()
    return ai_integration

def ai_chat(user_input: str, context: str = "general") -> str:
    """Quick AI chat function"""
    ai = get_ai_integration()
    if ai:
        return ai.get_ai_response(user_input, context)
    return "AI system not available"

def ai_learn_from_attack(attack_type: str, success: bool, details: Dict[str, Any]):
    """Quick learn from attack function"""
    ai = get_ai_integration()
    if ai:
        ai.learn_from_attack(attack_type, success, details)

def ai_get_guidance(task: str, context: str = "general") -> str:
    """Quick get guidance function"""
    ai = get_ai_integration()
    if ai:
        return ai.get_ai_response(f"Provide guidance for: {task}", context)
    return "AI system not available"

# Example usage
if __name__ == "__main__":
    # Test AI Integration
    ai = get_ai_integration()
    
    if ai and ai.is_initialized():
        print("AI Integration working!")
        
        # Test chat
        response = ai_chat("How do I start an HTTP flood attack?")
        print("AI Response:", response)
        
        # Test learning
        ai_learn_from_attack("http_flood", True, {
            "success_factors": ["proper_target_config", "adequate_resources"],
            "performance": "good"
        })
        
        # Test guidance
        guidance = ai_get_guidance("optimize attack performance")
        print("AI Guidance:", guidance)
        
        # Test stats
        stats = ai.get_learning_stats()
        print("Learning Stats:", stats)
    else:
        print("AI Integration failed to initialize")
