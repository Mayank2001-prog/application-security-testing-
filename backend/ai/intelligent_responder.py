#!/usr/bin/env python3
"""
Intelligent Responder - Advanced AI response system with code analysis and internet research
Combines code analysis, internet research, and self-learning for intelligent responses
"""

import json
import re
from typing import Dict, List, Any, Optional
from datetime import datetime
import sqlite3

from .code_analyzer import code_analyzer
from .internet_researcher import internet_researcher

class IntelligentResponder:
    """Advanced AI response system with comprehensive analysis capabilities"""
    
    def __init__(self, db_path: str = "ai_chat.db"):
        self.db_path = db_path
        self.response_patterns = {}
        self.learning_data = {}
        self.init_database()
    
    def init_database(self):
        """Initialize database for intelligent responses"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Intelligent responses table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS intelligent_responses (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    query_hash TEXT,
                    query_type TEXT,
                    response_data TEXT,
                    confidence_score REAL,
                    success_rating REAL,
                    usage_count INTEGER,
                    last_used TEXT,
                    context TEXT
                )
            ''')
            
            # Learning patterns table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS response_patterns (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    pattern_type TEXT,
                    pattern_data TEXT,
                    effectiveness REAL,
                    usage_count INTEGER,
                    last_used TEXT,
                    success_cases TEXT
                )
            ''')
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            print(f"Error initializing intelligent responder database: {e}")
    
    def generate_intelligent_response(self, query: str, context: Dict = None) -> Dict[str, Any]:
        """Generate intelligent response with code analysis and internet research"""
        try:
            if context is None:
                context = {}
            
            # Analyze query intent and complexity
            query_analysis = self._analyze_query(query, context)
            
            # Get code insights
            code_insights = code_analyzer.get_code_insights(query)
            
            # Get internet research
            research_results = internet_researcher.research_security_topic(query)
            
            # Generate intelligent response
            response = self._generate_comprehensive_response(
                query, query_analysis, code_insights, research_results, context
            )
            
            # Learn from this interaction
            self._learn_from_response(query, response, context)
            
            return response
            
        except Exception as e:
            return {
                'error': f'Intelligent response generation failed: {str(e)}',
                'fallback_response': self._get_fallback_response(query)
            }
    
    def _analyze_query(self, query: str, context: Dict) -> Dict[str, Any]:
        """Analyze query for intent, complexity, and requirements"""
        analysis = {
            'intent': self._detect_intent(query),
            'complexity': self._calculate_complexity(query),
            'domain': self._detect_domain(query),
            'urgency': self._detect_urgency(query),
            'context_relevance': self._calculate_context_relevance(query, context),
            'keywords': self._extract_keywords(query)
        }
        
        return analysis
    
    def _detect_intent(self, query: str) -> str:
        """Detect user intent from query"""
        query_lower = query.lower()
        
        # Code-related intents
        if any(word in query_lower for word in ['explain', 'show', 'how does', 'what is', 'code']):
            return 'code_explanation'
        
        # Security-related intents
        if any(word in query_lower for word in ['attack', 'vulnerability', 'security', 'exploit']):
            return 'security_guidance'
        
        # Implementation intents
        if any(word in query_lower for word in ['implement', 'create', 'build', 'develop']):
            return 'implementation_help'
        
        # Analysis intents
        if any(word in query_lower for word in ['analyze', 'review', 'check', 'assess']):
            return 'analysis_request'
        
        # Learning intents
        if any(word in query_lower for word in ['learn', 'understand', 'study', 'tutorial']):
            return 'learning_request'
        
        return 'general_inquiry'
    
    def _calculate_complexity(self, query: str) -> str:
        """Calculate query complexity"""
        word_count = len(query.split())
        technical_terms = len([word for word in query.split() if word.lower() in [
            'api', 'database', 'security', 'vulnerability', 'attack', 'exploit',
            'authentication', 'authorization', 'encryption', 'decryption'
        ]])
        
        if word_count > 20 or technical_terms > 5:
            return 'high'
        elif word_count > 10 or technical_terms > 2:
            return 'medium'
        else:
            return 'low'
    
    def _detect_domain(self, query: str) -> str:
        """Detect domain of the query"""
        query_lower = query.lower()
        
        if any(word in query_lower for word in ['frontend', 'react', 'typescript', 'ui', 'component']):
            return 'frontend'
        elif any(word in query_lower for word in ['backend', 'python', 'flask', 'api', 'server']):
            return 'backend'
        elif any(word in query_lower for word in ['database', 'sql', 'sqlite', 'db']):
            return 'database'
        elif any(word in query_lower for word in ['ai', 'machine learning', 'neural', 'model']):
            return 'ai'
        elif any(word in query_lower for word in ['security', 'attack', 'vulnerability', 'exploit']):
            return 'security'
        else:
            return 'general'
    
    def _detect_urgency(self, query: str) -> str:
        """Detect urgency level of query"""
        urgent_keywords = ['urgent', 'critical', 'emergency', 'asap', 'immediately', 'help']
        if any(keyword in query.lower() for keyword in urgent_keywords):
            return 'high'
        elif '?' in query and len(query.split()) < 10:
            return 'medium'
        else:
            return 'low'
    
    def _calculate_context_relevance(self, query: str, context: Dict) -> float:
        """Calculate how relevant the query is to current context"""
        if not context:
            return 0.0
        
        query_words = set(query.lower().split())
        context_words = set()
        
        for key, value in context.items():
            if isinstance(value, str):
                context_words.update(value.lower().split())
        
        if not context_words:
            return 0.0
        
        intersection = query_words.intersection(context_words)
        return len(intersection) / len(query_words) if query_words else 0.0
    
    def _extract_keywords(self, query: str) -> List[str]:
        """Extract important keywords from query"""
        # Technical keywords
        technical_keywords = [
            'api', 'database', 'security', 'vulnerability', 'attack', 'exploit',
            'authentication', 'authorization', 'encryption', 'frontend', 'backend',
            'react', 'python', 'flask', 'sql', 'xss', 'sql injection', 'ddos',
            'monitoring', 'logging', 'ai', 'machine learning', 'neural network'
        ]
        
        query_lower = query.lower()
        found_keywords = [keyword for keyword in technical_keywords if keyword in query_lower]
        
        return found_keywords
    
    def _generate_comprehensive_response(self, query: str, query_analysis: Dict, 
                                       code_insights: Dict, research_results: Dict, 
                                       context: Dict) -> Dict[str, Any]:
        """Generate comprehensive response combining all analysis"""
        
        response = {
            'query': query,
            'timestamp': datetime.now().isoformat(),
            'analysis': query_analysis,
            'response_type': 'intelligent_analysis',
            'sections': {}
        }
        
        # Generate code analysis section
        if query_analysis['domain'] in ['frontend', 'backend', 'database', 'ai']:
            response['sections']['code_analysis'] = self._generate_code_analysis_section(
                query, code_insights, query_analysis
            )
        
        # Generate security guidance section
        if query_analysis['domain'] == 'security' or query_analysis['intent'] == 'security_guidance':
            response['sections']['security_guidance'] = self._generate_security_guidance_section(
                query, research_results, query_analysis
            )
        
        # Generate implementation help section
        if query_analysis['intent'] == 'implementation_help':
            response['sections']['implementation_help'] = self._generate_implementation_section(
                query, code_insights, research_results, query_analysis
            )
        
        # Generate learning section
        if query_analysis['intent'] == 'learning_request':
            response['sections']['learning_resources'] = self._generate_learning_section(
                query, research_results, query_analysis
            )
        
        # Generate internet research section
        if research_results and not research_results.get('error'):
            response['sections']['internet_research'] = self._generate_research_section(
                research_results, query_analysis
            )
        
        # Generate summary and recommendations
        response['sections']['summary'] = self._generate_summary_section(
            query, response['sections'], query_analysis
        )
        
        return response
    
    def _generate_code_analysis_section(self, query: str, code_insights: Dict, 
                                      query_analysis: Dict) -> Dict[str, Any]:
        """Generate code analysis section"""
        return {
            'title': 'Code Analysis',
            'content': f"Based on analysis of the codebase for '{query}':",
            'insights': code_insights.get('analysis', {}),
            'recommendations': [
                "Review code structure and patterns",
                "Implement security best practices",
                "Consider performance optimizations",
                "Follow coding standards and conventions"
            ],
            'related_files': self._get_related_files(query_analysis['keywords']),
            'complexity_notes': f"Query complexity: {query_analysis['complexity']}"
        }
    
    def _generate_security_guidance_section(self, query: str, research_results: Dict, 
                                          query_analysis: Dict) -> Dict[str, Any]:
        """Generate security guidance section"""
        return {
            'title': 'Security Guidance',
            'content': f"Security analysis for '{query}':",
            'vulnerabilities': research_results.get('vulnerabilities', []),
            'best_practices': research_results.get('best_practices', []),
            'tools': research_results.get('tools', []),
            'recommendations': [
                "Implement proper input validation",
                "Use secure coding practices",
                "Apply security patches regularly",
                "Conduct regular security assessments"
            ],
            'risk_level': self._assess_risk_level(research_results),
            'implementation_steps': self._get_security_implementation_steps(query)
        }
    
    def _generate_implementation_section(self, query: str, code_insights: Dict, 
                                       research_results: Dict, query_analysis: Dict) -> Dict[str, Any]:
        """Generate implementation help section"""
        return {
            'title': 'Implementation Guide',
            'content': f"Step-by-step implementation guide for '{query}':",
            'steps': self._get_implementation_steps(query, query_analysis['domain']),
            'code_examples': research_results.get('code_examples', []),
            'tools_needed': research_results.get('tools', []),
            'best_practices': [
                "Follow secure coding principles",
                "Implement proper error handling",
                "Add comprehensive logging",
                "Write unit tests"
            ],
            'testing_guidelines': self._get_testing_guidelines(query_analysis['domain'])
        }
    
    def _generate_learning_section(self, query: str, research_results: Dict, 
                                 query_analysis: Dict) -> Dict[str, Any]:
        """Generate learning resources section"""
        return {
            'title': 'Learning Resources',
            'content': f"Educational resources for '{query}':",
            'concepts': self._get_learning_concepts(query),
            'resources': research_results.get('references', []),
            'practical_examples': research_results.get('code_examples', []),
            'next_steps': [
                "Practice with hands-on exercises",
                "Read official documentation",
                "Join relevant communities",
                "Build sample projects"
            ],
            'difficulty_level': query_analysis['complexity']
        }
    
    def _generate_research_section(self, research_results: Dict, query_analysis: Dict) -> Dict[str, Any]:
        """Generate internet research section"""
        return {
            'title': 'Internet Research',
            'content': "Latest information and references from web research:",
            'vulnerabilities': research_results.get('vulnerabilities', []),
            'news': research_results.get('recent_news', []),
            'tools': research_results.get('tools', []),
            'analysis': research_results.get('analysis', {}),
            'sources': list(research_results.get('sources', {}).keys()),
            'last_updated': research_results.get('timestamp', '')
        }
    
    def _generate_summary_section(self, query: str, sections: Dict, query_analysis: Dict) -> Dict[str, Any]:
        """Generate summary and recommendations section"""
        summary = {
            'title': 'Summary & Recommendations',
            'query_summary': f"Analysis of '{query}' completed",
            'key_findings': [],
            'recommendations': [],
            'next_actions': [],
            'confidence_score': self._calculate_confidence_score(sections, query_analysis)
        }
        
        # Extract key findings from sections
        for section_name, section_data in sections.items():
            if isinstance(section_data, dict) and 'recommendations' in section_data:
                summary['key_findings'].extend(section_data['recommendations'][:2])
        
        # Generate overall recommendations
        summary['recommendations'] = [
            "Review all findings and prioritize based on risk level",
            "Implement recommended security measures",
            "Conduct regular security assessments",
            "Stay updated with latest security trends"
        ]
        
        # Generate next actions
        if query_analysis['intent'] == 'implementation_help':
            summary['next_actions'] = [
                "Start with basic implementation",
                "Test thoroughly in development environment",
                "Deploy to production with monitoring"
            ]
        elif query_analysis['intent'] == 'security_guidance':
            summary['next_actions'] = [
                "Assess current security posture",
                "Implement immediate security fixes",
                "Plan long-term security improvements"
            ]
        else:
            summary['next_actions'] = [
                "Review provided information",
                "Ask follow-up questions if needed",
                "Apply learnings to your project"
            ]
        
        return summary
    
    def _get_related_files(self, keywords: List[str]) -> List[str]:
        """Get related files based on keywords"""
        file_mappings = {
            'api': ['app.py', 'apiService.ts'],
            'database': ['ai_chat.py', 'models.py'],
            'security': ['base_attack.py', 'xss_attack.py', 'sqli_attack.py'],
            'frontend': ['AttackPanel.tsx', 'AIChatAssistant.tsx'],
            'ai': ['ai_chat.py', 'ai_assistant.py', 'ollama_integration.py']
        }
        
        related_files = []
        for keyword in keywords:
            for category, files in file_mappings.items():
                if keyword in category or category in keyword:
                    related_files.extend(files)
        
        return list(set(related_files))[:5]  # Limit to 5 files
    
    def _assess_risk_level(self, research_results: Dict) -> str:
        """Assess risk level based on research results"""
        vuln_count = len(research_results.get('vulnerabilities', []))
        
        if vuln_count > 3:
            return 'High'
        elif vuln_count > 0:
            return 'Medium'
        else:
            return 'Low'
    
    def _get_security_implementation_steps(self, query: str) -> List[str]:
        """Get security implementation steps based on query"""
        query_lower = query.lower()
        
        if 'xss' in query_lower:
            return [
                "Implement input validation",
                "Use output encoding",
                "Set Content Security Policy headers",
                "Test with XSS payloads"
            ]
        elif 'sql' in query_lower:
            return [
                "Use parameterized queries",
                "Implement input validation",
                "Apply principle of least privilege",
                "Enable SQL query logging"
            ]
        else:
            return [
                "Identify attack vectors",
                "Implement defense mechanisms",
                "Test security measures",
                "Monitor for vulnerabilities"
            ]
    
    def _get_implementation_steps(self, query: str, domain: str) -> List[str]:
        """Get implementation steps based on query and domain"""
        if domain == 'frontend':
            return [
                "Create React component structure",
                "Implement state management",
                "Add API integration",
                "Apply styling and UX"
            ]
        elif domain == 'backend':
            return [
                "Design API endpoints",
                "Implement business logic",
                "Add database integration",
                "Implement security measures"
            ]
        elif domain == 'ai':
            return [
                "Design AI model architecture",
                "Implement training pipeline",
                "Add inference capabilities",
                "Integrate with application"
            ]
        else:
            return [
                "Analyze requirements",
                "Design solution architecture",
                "Implement core functionality",
                "Test and deploy"
            ]
    
    def _get_testing_guidelines(self, domain: str) -> List[str]:
        """Get testing guidelines based on domain"""
        if domain == 'frontend':
            return [
                "Write unit tests for components",
                "Test user interactions",
                "Validate responsive design",
                "Test browser compatibility"
            ]
        elif domain == 'backend':
            return [
                "Write unit tests for functions",
                "Test API endpoints",
                "Validate data processing",
                "Test error handling"
            ]
        else:
            return [
                "Write comprehensive tests",
                "Test edge cases",
                "Validate error handling",
                "Test performance"
            ]
    
    def _get_learning_concepts(self, query: str) -> List[str]:
        """Get learning concepts based on query"""
        concepts = []
        query_lower = query.lower()
        
        if 'security' in query_lower:
            concepts.extend(['OWASP Top 10', 'Security by Design', 'Defense in Depth'])
        
        if 'api' in query_lower:
            concepts.extend(['RESTful Design', 'API Security', 'Rate Limiting'])
        
        if 'database' in query_lower:
            concepts.extend(['SQL Injection Prevention', 'Data Validation', 'Query Optimization'])
        
        if 'ai' in query_lower:
            concepts.extend(['Machine Learning', 'Neural Networks', 'Model Training'])
        
        return concepts[:5]  # Limit to 5 concepts
    
    def _calculate_confidence_score(self, sections: Dict, query_analysis: Dict) -> float:
        """Calculate confidence score for the response"""
        base_score = 0.5
        
        # Increase score based on available sections
        section_count = len(sections)
        base_score += min(section_count * 0.1, 0.3)
        
        # Increase score based on query complexity
        if query_analysis['complexity'] == 'high':
            base_score += 0.1
        elif query_analysis['complexity'] == 'medium':
            base_score += 0.05
        
        # Increase score based on context relevance
        base_score += query_analysis['context_relevance'] * 0.2
        
        return min(base_score, 1.0)
    
    def _learn_from_response(self, query: str, response: Dict, context: Dict):
        """Learn from response to improve future responses"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Store response pattern
            query_hash = hash(query)
            response_data = json.dumps(response)
            confidence = response.get('sections', {}).get('summary', {}).get('confidence_score', 0.5)
            
            cursor.execute('''
                INSERT OR REPLACE INTO intelligent_responses
                (query_hash, query_type, response_data, confidence_score, success_rating, 
                 usage_count, last_used, context)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                str(query_hash),
                'intelligent_analysis',
                response_data,
                confidence,
                0.8,  # Default success rating
                1,
                datetime.now().isoformat(),
                json.dumps(context)
            ))
            
            conn.commit()
            conn.close()
            
        except Exception as e:
            print(f"Error learning from response: {e}")
    
    def _get_fallback_response(self, query: str) -> str:
        """Get fallback response when intelligent response fails"""
        return f"I apologize, but I encountered an issue processing your query about '{query}'. Please try rephrasing your question or ask about a specific aspect of the codebase, security, or implementation."

# Global instance
intelligent_responder = IntelligentResponder()
