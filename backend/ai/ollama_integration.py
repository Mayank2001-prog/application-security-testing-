"""
Ollama Integration for AI Chat Assistant
Supports local AI models like Llama2, CodeLlama, Mistral
"""

import requests
import json
import logging
from typing import Dict, List, Any, Optional

logger = logging.getLogger(__name__)

class OllamaAI:
    """Ollama AI integration for local AI models"""
    
    def __init__(self, base_url: str = "http://localhost:11434"):
        self.base_url = base_url
        self.available_models = []
        self.current_model = "llama2"
        self._check_ollama_connection()
    
    def _check_ollama_connection(self):
        """Check if Ollama is running and get available models"""
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            if response.status_code == 200:
                data = response.json()
                self.available_models = [model['name'] for model in data.get('models', [])]
                logger.info(f"Ollama connected. Available models: {self.available_models}")
                
                # Set default model
                if self.available_models:
                    self.current_model = self.available_models[0]
                return True
            else:
                logger.warning("Ollama not responding properly")
                return False
        except Exception as e:
            logger.error(f"Ollama connection failed: {e}")
            return False
    
    def generate_response(self, message: str, context: List[Dict] = None) -> str:
        """Generate AI response using Ollama"""
        try:
            # Prepare context
            context_str = ""
            if context:
                for msg in context[-3:]:  # Last 3 messages
                    if 'user_message' in msg:
                        context_str += f"User: {msg['user_message']}\n"
                    if 'ai_response' in msg:
                        context_str += f"Assistant: {msg['ai_response']}\n"
            
            # Create prompt for security assistant
            prompt = f"""You are an AI Security Assistant specialized in penetration testing, vulnerability assessment, and security testing. You help users with:

1. XSS, SQL Injection, CSRF attacks
2. Code analysis and vulnerability detection
3. Attack methodologies and techniques
4. Security testing guidance
5. Payload generation and testing

Context from conversation:
{context_str}

User Question: {message}

Provide a detailed, helpful response with practical examples and code snippets when relevant. Focus on security testing and penetration testing topics.

Response:"""

            # Call Ollama API
            payload = {
                "model": self.current_model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.7,
                    "top_p": 0.9,
                    "max_tokens": 1000
                }
            }
            
            response = requests.post(
                f"{self.base_url}/api/generate",
                json=payload,
                timeout=120  # Increased timeout to 2 minutes
            )
            
            if response.status_code == 200:
                data = response.json()
                return data.get('response', 'Sorry, I could not generate a response.')
            else:
                logger.error(f"Ollama API error: {response.status_code}")
                return "Sorry, I encountered an error generating a response."
                
        except Exception as e:
            logger.error(f"Error generating response with Ollama: {e}")
            return "Sorry, I encountered an error. Please try again."
    
    def get_available_models(self) -> List[str]:
        """Get list of available models"""
        return self.available_models
    
    def set_model(self, model_name: str) -> bool:
        """Set the current model"""
        if model_name in self.available_models:
            self.current_model = model_name
            return True
        return False
    
    def is_available(self) -> bool:
        """Check if Ollama is available"""
        return len(self.available_models) > 0

# Global instance
ollama_ai = OllamaAI()
