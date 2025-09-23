"""
Enhanced Ollama Integration - Advanced AI models for security analysis
"""

import requests
import json
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime

logger = logging.getLogger(__name__)

class OllamaEnhanced:
    """Enhanced Ollama integration with multiple AI models for security analysis"""
    
    def __init__(self, base_url: str = "http://localhost:11434"):
        self.base_url = base_url
        self.available_models = []
        self.model_capabilities = {
            'llama2': {
                'description': 'General purpose model for text analysis',
                'strengths': ['text_analysis', 'general_reasoning', 'code_analysis'],
                'max_tokens': 4096
            },
            'codellama': {
                'description': 'Code-specialized model for security code analysis',
                'strengths': ['code_analysis', 'vulnerability_detection', 'payload_generation'],
                'max_tokens': 4096
            },
            'mistral': {
                'description': 'Efficient model for quick analysis',
                'strengths': ['quick_analysis', 'pattern_recognition', 'classification'],
                'max_tokens': 8192
            },
            'neural-chat': {
                'description': 'Conversational model for security guidance',
                'strengths': ['conversation', 'guidance', 'explanation'],
                'max_tokens': 4096
            },
            'security-llm': {
                'description': 'Security-specialized model (if available)',
                'strengths': ['security_analysis', 'threat_modeling', 'vulnerability_assessment'],
                'max_tokens': 4096
            }
        }
        
        # Initialize available models
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialize available models"""
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=10)
            if response.status_code == 200:
                data = response.json()
                self.available_models = [model['name'] for model in data.get('models', [])]
                logger.info(f"Available models: {self.available_models}")
            else:
                logger.warning("Could not fetch available models from Ollama")
        except Exception as e:
            logger.error(f"Error initializing models: {e}")
    
    def analyze_vulnerability(self, code: str, vulnerability_type: str = None) -> Dict[str, Any]:
        """Analyze code for vulnerabilities using CodeLlama"""
        try:
            model = 'codellama' if 'codellama' in self.available_models else 'llama2'
            
            prompt = f"""
            Analyze the following code for security vulnerabilities, specifically looking for {vulnerability_type or 'any security issues'}:
            
            Code:
            {code}
            
            Please provide:
            1. List of vulnerabilities found
            2. Severity level for each vulnerability
            3. Exploitation techniques
            4. Remediation suggestions
            5. Risk assessment
            
            Format your response as JSON.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'analysis': response,
                'timestamp': datetime.now().isoformat(),
                'vulnerability_type': vulnerability_type
            }
            
        except Exception as e:
            logger.error(f"Error analyzing vulnerability: {e}")
            return {'error': str(e)}
    
    def generate_payloads(self, attack_type: str, target_info: Dict[str, Any]) -> Dict[str, Any]:
        """Generate advanced payloads using AI"""
        try:
            model = 'codellama' if 'codellama' in self.available_models else 'llama2'
            
            prompt = f"""
            Generate advanced payloads for {attack_type} attack against the following target:
            
            Target Information:
            - URL: {target_info.get('url', 'Unknown')}
            - Technology: {target_info.get('technology', 'Unknown')}
            - Server: {target_info.get('server', 'Unknown')}
            - Framework: {target_info.get('framework', 'Unknown')}
            
            Please generate:
            1. Basic payloads
            2. Advanced payloads with encoding
            3. Bypass techniques
            4. Custom payloads for the specific technology stack
            5. Evasion techniques
            
            Format as JSON with categories and explanations.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'payloads': response,
                'attack_type': attack_type,
                'target_info': target_info,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error generating payloads: {e}")
            return {'error': str(e)}
    
    def analyze_website_security(self, website_data: Dict[str, Any]) -> Dict[str, Any]:
        """Comprehensive website security analysis"""
        try:
            model = 'mistral' if 'mistral' in self.available_models else 'llama2'
            
            prompt = f"""
            Perform a comprehensive security analysis of this website:
            
            Website Data:
            - URL: {website_data.get('url', 'Unknown')}
            - Status Code: {website_data.get('status_code', 'Unknown')}
            - Server: {website_data.get('server', 'Unknown')}
            - Technology Stack: {website_data.get('technology_stack', {})}
            - Security Headers: {website_data.get('security_headers', {})}
            - Forms Found: {len(website_data.get('forms', []))}
            - Vulnerabilities: {website_data.get('vulnerabilities', [])}
            
            Provide:
            1. Overall security assessment
            2. Risk level and justification
            3. Specific attack vectors to test
            4. Priority order for testing
            5. Expected success probability for each attack
            6. Custom attack strategies
            7. Bypass techniques for security measures
            
            Format as structured JSON.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'security_analysis': response,
                'website_data': website_data,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error analyzing website security: {e}")
            return {'error': str(e)}
    
    def generate_attack_strategy(self, target_info: Dict[str, Any], attack_goals: List[str]) -> Dict[str, Any]:
        """Generate comprehensive attack strategy"""
        try:
            model = 'neural-chat' if 'neural-chat' in self.available_models else 'llama2'
            
            prompt = f"""
            Create a comprehensive attack strategy for the following target:
            
            Target Information:
            {json.dumps(target_info, indent=2)}
            
            Attack Goals:
            {', '.join(attack_goals)}
            
            Generate:
            1. Reconnaissance phase strategy
            2. Vulnerability assessment approach
            3. Attack execution plan with phases
            4. Specific techniques for each phase
            5. Success metrics and indicators
            6. Risk mitigation strategies
            7. Contingency plans
            8. Timeline and milestones
            
            Format as structured JSON with detailed explanations.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'attack_strategy': response,
                'target_info': target_info,
                'attack_goals': attack_goals,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error generating attack strategy: {e}")
            return {'error': str(e)}
    
    def analyze_attack_results(self, attack_results: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze attack results and provide insights"""
        try:
            model = 'mistral' if 'mistral' in self.available_models else 'llama2'
            
            prompt = f"""
            Analyze the following attack results and provide insights:
            
            Attack Results:
            {json.dumps(attack_results, indent=2)}
            
            Provide:
            1. Success/failure analysis
            2. Key findings and patterns
            3. Lessons learned
            4. Recommendations for next steps
            5. Optimization suggestions
            6. Risk assessment updates
            7. Additional attack vectors to explore
            8. Defensive measures observed
            
            Format as structured JSON with actionable insights.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'analysis': response,
                'attack_results': attack_results,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error analyzing attack results: {e}")
            return {'error': str(e)}
    
    def generate_security_recommendations(self, vulnerabilities: List[Dict[str, Any]], target_info: Dict[str, Any]) -> Dict[str, Any]:
        """Generate security recommendations based on findings"""
        try:
            model = 'neural-chat' if 'neural-chat' in self.available_models else 'llama2'
            
            prompt = f"""
            Generate comprehensive security recommendations based on these findings:
            
            Vulnerabilities Found:
            {json.dumps(vulnerabilities, indent=2)}
            
            Target Information:
            {json.dumps(target_info, indent=2)}
            
            Provide:
            1. Immediate actions required
            2. Short-term security improvements
            3. Long-term security strategy
            4. Specific remediation steps
            5. Security controls to implement
            6. Monitoring and detection measures
            7. Training recommendations
            8. Compliance considerations
            
            Format as structured JSON with priority levels and implementation guidance.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'recommendations': response,
                'vulnerabilities': vulnerabilities,
                'target_info': target_info,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error generating security recommendations: {e}")
            return {'error': str(e)}
    
    def chat_about_security(self, question: str, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """Interactive security chat"""
        try:
            model = 'neural-chat' if 'neural-chat' in self.available_models else 'llama2'
            
            context_str = ""
            if context:
                context_str = f"\n\nContext:\n{json.dumps(context, indent=2)}"
            
            prompt = f"""
            You are an expert cybersecurity consultant. Answer the following question about security testing and penetration testing:
            
            Question: {question}
            {context_str}
            
            Provide a comprehensive, technical answer with:
            1. Clear explanation
            2. Practical examples
            3. Step-by-step guidance
            4. Best practices
            5. Common pitfalls to avoid
            6. Additional resources if relevant
            
            Be specific and actionable in your response.
            """
            
            response = self._call_model(model, prompt)
            
            return {
                'model_used': model,
                'answer': response,
                'question': question,
                'context': context,
                'timestamp': datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error in security chat: {e}")
            return {'error': str(e)}
    
    def _call_model(self, model: str, prompt: str, max_tokens: int = None) -> str:
        """Call Ollama model with prompt"""
        try:
            if model not in self.available_models:
                logger.warning(f"Model {model} not available, using llama2")
                model = 'llama2'
            
            # Get model capabilities
            capabilities = self.model_capabilities.get(model, {})
            max_tokens = max_tokens or capabilities.get('max_tokens', 4096)
            
            payload = {
                'model': model,
                'prompt': prompt,
                'stream': False,
                'options': {
                    'num_predict': max_tokens,
                    'temperature': 0.7,
                    'top_p': 0.9
                }
            }
            
            response = requests.post(
                f"{self.base_url}/api/generate",
                json=payload,
                timeout=60
            )
            
            if response.status_code == 200:
                data = response.json()
                return data.get('response', '')
            else:
                logger.error(f"Ollama API error: {response.status_code}")
                return f"Error: {response.status_code}"
                
        except Exception as e:
            logger.error(f"Error calling model {model}: {e}")
            return f"Error: {str(e)}"
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about available models"""
        return {
            'available_models': self.available_models,
            'model_capabilities': self.model_capabilities,
            'base_url': self.base_url,
            'status': 'active' if self.available_models else 'inactive'
        }
    
    def test_connection(self) -> Dict[str, Any]:
        """Test connection to Ollama"""
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            if response.status_code == 200:
                return {
                    'status': 'connected',
                    'models_available': len(self.available_models),
                    'base_url': self.base_url
                }
            else:
                return {
                    'status': 'error',
                    'error': f"HTTP {response.status_code}",
                    'base_url': self.base_url
                }
        except Exception as e:
            return {
                'status': 'error',
                'error': str(e),
                'base_url': self.base_url
            }
