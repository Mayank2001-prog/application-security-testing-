#!/usr/bin/env python3
"""
AI Brain - Self-Learning AI Assistant
Independent AI system that learns from codebase and user interactions
"""

import os
import json
import sqlite3
import hashlib
import ast
import re
from datetime import datetime
from typing import Dict, List, Any, Optional
from pathlib import Path
import openai
from dataclasses import dataclass
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class LearningData:
    """Structure for learning data"""
    id: str
    context: str
    question: str
    answer: str
    code_snippet: str
    file_path: str
    timestamp: datetime
    confidence: float
    category: str

class AILearningDatabase:
    """SQLite database for AI learning data"""
    
    def __init__(self, db_path: str = "ai_learning.db"):
        self.db_path = db_path
        self.init_database()
    
    def init_database(self):
        """Initialize the learning database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Create learning data table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS learning_data (
                id TEXT PRIMARY KEY,
                context TEXT,
                question TEXT,
                answer TEXT,
                code_snippet TEXT,
                file_path TEXT,
                timestamp DATETIME,
                confidence REAL,
                category TEXT
            )
        ''')
        
        # Create code patterns table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS code_patterns (
                id TEXT PRIMARY KEY,
                pattern TEXT,
                description TEXT,
                usage_count INTEGER,
                success_rate REAL,
                file_type TEXT,
                timestamp DATETIME
            )
        ''')
        
        # Create attack patterns table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS attack_patterns (
                id TEXT PRIMARY KEY,
                attack_type TEXT,
                success_patterns TEXT,
                failure_patterns TEXT,
                recommendations TEXT,
                usage_count INTEGER,
                timestamp DATETIME
            )
        ''')
        
        # Create user preferences table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_preferences (
                id TEXT PRIMARY KEY,
                preference_key TEXT,
                preference_value TEXT,
                context TEXT,
                timestamp DATETIME
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def store_learning(self, data: LearningData):
        """Store learning data"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT OR REPLACE INTO learning_data 
            (id, context, question, answer, code_snippet, file_path, timestamp, confidence, category)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data.id, data.context, data.question, data.answer,
            data.code_snippet, data.file_path, data.timestamp,
            data.confidence, data.category
        ))
        
        conn.commit()
        conn.close()
    
    def get_learning_data(self, category: str = None, limit: int = 100) -> List[Dict]:
        """Retrieve learning data"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if category:
            cursor.execute('''
                SELECT * FROM learning_data 
                WHERE category = ? 
                ORDER BY timestamp DESC 
                LIMIT ?
            ''', (category, limit))
        else:
            cursor.execute('''
                SELECT * FROM learning_data 
                ORDER BY timestamp DESC 
                LIMIT ?
            ''', (limit,))
        
        results = cursor.fetchall()
        conn.close()
        
        return [dict(zip([col[0] for col in cursor.description], row)) for row in results]

class CodeAnalyzer:
    """Analyzes codebase to learn patterns and structures"""
    
    def __init__(self, codebase_path: str):
        self.codebase_path = Path(codebase_path)
        self.patterns = {}
    
    def analyze_codebase(self) -> Dict[str, Any]:
        """Analyze entire codebase for learning"""
        analysis = {
            'files_analyzed': 0,
            'patterns_found': 0,
            'functions': [],
            'classes': [],
            'imports': [],
            'dependencies': set(),
            'file_types': {}
        }
        
        for file_path in self.codebase_path.rglob('*.py'):
            if 'venv' in str(file_path) or '__pycache__' in str(file_path):
                continue
                
            try:
                file_analysis = self.analyze_file(file_path)
                analysis['files_analyzed'] += 1
                analysis['patterns_found'] += len(file_analysis.get('patterns', []))
                analysis['functions'].extend(file_analysis.get('functions', []))
                analysis['classes'].extend(file_analysis.get('classes', []))
                analysis['imports'].extend(file_analysis.get('imports', []))
                analysis['dependencies'].update(file_analysis.get('dependencies', []))
                
                file_ext = file_path.suffix
                if file_ext not in analysis['file_types']:
                    analysis['file_types'][file_ext] = 0
                analysis['file_types'][file_ext] += 1
                
            except Exception as e:
                logger.error(f"Error analyzing {file_path}: {e}")
        
        analysis['dependencies'] = list(analysis['dependencies'])
        return analysis
    
    def analyze_file(self, file_path: Path) -> Dict[str, Any]:
        """Analyze individual file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            tree = ast.parse(content)
            
            analysis = {
                'file_path': str(file_path),
                'patterns': [],
                'functions': [],
                'classes': [],
                'imports': [],
                'dependencies': []
            }
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    func_info = {
                        'name': node.name,
                        'line': node.lineno,
                        'args': [arg.arg for arg in node.args.args],
                        'docstring': ast.get_docstring(node)
                    }
                    analysis['functions'].append(func_info)
                
                elif isinstance(node, ast.ClassDef):
                    class_info = {
                        'name': node.name,
                        'line': node.lineno,
                        'bases': [base.id for base in node.bases if isinstance(base, ast.Name)],
                        'docstring': ast.get_docstring(node)
                    }
                    analysis['classes'].append(class_info)
                
                elif isinstance(node, (ast.Import, ast.ImportFrom)):
                    if isinstance(node, ast.Import):
                        for alias in node.names:
                            analysis['imports'].append(alias.name)
                            analysis['dependencies'].append(alias.name)
                    else:
                        module = node.module or ''
                        for alias in node.names:
                            full_name = f"{module}.{alias.name}" if module else alias.name
                            analysis['imports'].append(full_name)
                            analysis['dependencies'].append(module)
            
            # Extract patterns
            patterns = self.extract_patterns(content)
            analysis['patterns'] = patterns
            
            return analysis
            
        except Exception as e:
            logger.error(f"Error analyzing file {file_path}: {e}")
            return {'file_path': str(file_path), 'error': str(e)}
    
    def extract_patterns(self, content: str) -> List[Dict[str, str]]:
        """Extract code patterns"""
        patterns = []
        
        # Common patterns
        pattern_regexes = {
            'api_route': r'@app\.route\([^)]+\)',
            'class_definition': r'class\s+\w+[^:]*:',
            'function_definition': r'def\s+\w+[^:]*:',
            'try_except': r'try:\s*.*?except[^:]*:',
            'async_function': r'async\s+def\s+\w+[^:]*:',
            'decorator': r'@\w+',
            'import_statement': r'(?:from\s+\w+\s+)?import\s+\w+',
            'http_request': r'requests\.(?:get|post|put|delete)',
            'database_query': r'cursor\.execute\([^)]+\)',
            'socket_emit': r'socketio\.emit\([^)]+\)'
        }
        
        for pattern_name, regex in pattern_regexes.items():
            matches = re.findall(regex, content, re.MULTILINE | re.DOTALL)
            for match in matches:
                patterns.append({
                    'type': pattern_name,
                    'pattern': match.strip(),
                    'description': f"Found {pattern_name} pattern"
                })
        
        return patterns

class AIBrain:
    """Main AI Brain - Self-learning AI assistant"""
    
    def __init__(self, codebase_path: str, api_key: str = None):
        self.codebase_path = Path(codebase_path)
        self.db = AILearningDatabase()
        self.code_analyzer = CodeAnalyzer(codebase_path)
        self.knowledge_base = {}
        self.conversation_history = []
        
        # Initialize OpenAI (you can replace with any AI model)
        if api_key:
            openai.api_key = api_key
        else:
            # Use local model or fallback
            self.use_local_model = True
        
        # Analyze codebase on initialization
        self.learn_from_codebase()
    
    def learn_from_codebase(self):
        """Learn from the entire codebase"""
        logger.info("Learning from codebase...")
        analysis = self.code_analyzer.analyze_codebase()
        
        # Store patterns in database
        for pattern in analysis.get('patterns', []):
            pattern_id = hashlib.md5(pattern['pattern'].encode()).hexdigest()
            self.db.store_learning(LearningData(
                id=pattern_id,
                context="codebase_analysis",
                question=f"What is this {pattern['type']} pattern?",
                answer=pattern['description'],
                code_snippet=pattern['pattern'],
                file_path="codebase",
                timestamp=datetime.now(),
                confidence=0.8,
                category="code_pattern"
            ))
        
        logger.info(f"Learned from {analysis['files_analyzed']} files")
        self.knowledge_base['codebase_analysis'] = analysis
    
    def learn_from_attack(self, attack_type: str, success: bool, details: Dict[str, Any]):
        """Learn from attack execution"""
        learning_id = hashlib.md5(f"{attack_type}_{success}_{datetime.now()}".encode()).hexdigest()
        
        context = f"attack_execution_{attack_type}"
        question = f"How to improve {attack_type} attack?"
        
        if success:
            answer = f"Attack {attack_type} was successful. Key factors: {details.get('success_factors', [])}"
        else:
            answer = f"Attack {attack_type} failed. Issues: {details.get('failure_reasons', [])}. Recommendations: {details.get('recommendations', [])}"
        
        self.db.store_learning(LearningData(
            id=learning_id,
            context=context,
            question=question,
            answer=answer,
            code_snippet=json.dumps(details),
            file_path="attack_system",
            timestamp=datetime.now(),
            confidence=0.9,
            category="attack_learning"
        ))
    
    def generate_response(self, user_input: str, context: str = "general") -> str:
        """Generate AI response based on learning"""
        # Search relevant learning data
        relevant_data = self.search_knowledge(user_input)
        
        # Build context
        context_info = self.build_context(user_input, relevant_data, context)
        
        # Generate response using AI model
        if hasattr(self, 'use_local_model') and self.use_local_model:
            response = self.generate_local_response(context_info)
        else:
            response = self.generate_openai_response(context_info)
        
        # Store this interaction for learning
        self.store_interaction(user_input, response, context)
        
        return response
    
    def search_knowledge(self, query: str) -> List[Dict]:
        """Search knowledge base for relevant information"""
        # Simple keyword matching (can be improved with vector search)
        query_lower = query.lower()
        relevant_data = []
        
        # Search in learning data
        all_learning = self.db.get_learning_data(limit=1000)
        for data in all_learning:
            if any(keyword in data['question'].lower() or keyword in data['answer'].lower() 
                   for keyword in query_lower.split()):
                relevant_data.append(data)
        
        return relevant_data[:10]  # Return top 10 relevant items
    
    def build_context(self, user_input: str, relevant_data: List[Dict], context: str) -> Dict[str, Any]:
        """Build context for AI response"""
        return {
            'user_input': user_input,
            'context': context,
            'relevant_knowledge': relevant_data,
            'codebase_info': self.knowledge_base.get('codebase_analysis', {}),
            'conversation_history': self.conversation_history[-5:],  # Last 5 interactions
            'timestamp': datetime.now().isoformat()
        }
    
    def generate_local_response(self, context: Dict[str, Any]) -> str:
        """Generate response using local AI model (fallback)"""
        user_input = context['user_input']
        relevant_data = context['relevant_knowledge']
        
        # Simple rule-based response generation
        if 'attack' in user_input.lower():
            return self.generate_attack_guidance(user_input, relevant_data)
        elif 'code' in user_input.lower() or 'function' in user_input.lower():
            return self.generate_code_guidance(user_input, relevant_data)
        elif 'error' in user_input.lower() or 'problem' in user_input.lower():
            return self.generate_troubleshooting_guidance(user_input, relevant_data)
        else:
            return self.generate_general_guidance(user_input, relevant_data)
    
    def generate_attack_guidance(self, user_input: str, relevant_data: List[Dict]) -> str:
        """Generate attack-specific guidance"""
        guidance = "🔴 **Attack Guidance:**\n\n"
        
        # Find attack-related knowledge
        attack_data = [d for d in relevant_data if d['category'] == 'attack_learning']
        
        if attack_data:
            guidance += "Based on previous attack experiences:\n"
            for data in attack_data[:3]:
                guidance += f"• {data['answer']}\n"
        else:
            guidance += "• Start with HTTP Flood attack for testing\n"
            guidance += "• Monitor network traffic and response times\n"
            guidance += "• Use appropriate intensity levels\n"
        
        guidance += "\n**Current Recommendations:**\n"
        guidance += "• Check target connectivity first\n"
        guidance += "• Start with low intensity\n"
        guidance += "• Monitor system resources\n"
        guidance += "• Use proper target configuration\n"
        
        return guidance
    
    def generate_code_guidance(self, user_input: str, relevant_data: List[Dict]) -> str:
        """Generate code-specific guidance"""
        guidance = "💻 **Code Guidance:**\n\n"
        
        # Find code-related knowledge
        code_data = [d for d in relevant_data if d['category'] == 'code_pattern']
        
        if code_data:
            guidance += "Found relevant code patterns:\n"
            for data in code_data[:3]:
                guidance += f"• {data['code_snippet'][:100]}...\n"
        else:
            guidance += "• Check function definitions and imports\n"
            guidance += "• Verify error handling\n"
            guidance += "• Ensure proper async/await usage\n"
        
        return guidance
    
    def generate_troubleshooting_guidance(self, user_input: str, relevant_data: List[Dict]) -> str:
        """Generate troubleshooting guidance"""
        guidance = "🔧 **Troubleshooting:**\n\n"
        
        guidance += "**Common Issues & Solutions:**\n"
        guidance += "• Backend not running → Start with `python app.py`\n"
        guidance += "• Memory usage high → Check for memory leaks\n"
        guidance += "• Network issues → Verify port availability\n"
        guidance += "• Attack not working → Check target configuration\n"
        
        return guidance
    
    def generate_general_guidance(self, user_input: str, relevant_data: List[Dict]) -> str:
        """Generate general guidance"""
        guidance = "🤖 **AI Assistant:**\n\n"
        
        guidance += "I'm here to help with your security testing platform!\n\n"
        guidance += "**What I can help with:**\n"
        guidance += "• Attack configuration and execution\n"
        guidance += "• Code debugging and optimization\n"
        guidance += "• System troubleshooting\n"
        guidance += "• Learning from your interactions\n"
        
        return guidance
    
    def store_interaction(self, user_input: str, response: str, context: str):
        """Store user interaction for learning"""
        interaction_id = hashlib.md5(f"{user_input}_{datetime.now()}".encode()).hexdigest()
        
        self.db.store_learning(LearningData(
            id=interaction_id,
            context=context,
            question=user_input,
            answer=response,
            code_snippet="",
            file_path="interaction",
            timestamp=datetime.now(),
            confidence=0.7,
            category="user_interaction"
        ))
        
        # Add to conversation history
        self.conversation_history.append({
            'user': user_input,
            'ai': response,
            'timestamp': datetime.now()
        })
    
    def get_learning_stats(self) -> Dict[str, Any]:
        """Get learning statistics"""
        conn = sqlite3.connect(self.db.db_path)
        cursor = conn.cursor()
        
        # Get counts by category
        cursor.execute('SELECT category, COUNT(*) FROM learning_data GROUP BY category')
        category_counts = dict(cursor.fetchall())
        
        # Get total interactions
        cursor.execute('SELECT COUNT(*) FROM learning_data')
        total_interactions = cursor.fetchone()[0]
        
        conn.close()
        
        return {
            'total_interactions': total_interactions,
            'category_breakdown': category_counts,
            'conversation_history_length': len(self.conversation_history),
            'codebase_analyzed': 'codebase_analysis' in self.knowledge_base
        }

# Initialize AI Brain
def create_ai_brain(codebase_path: str, api_key: str = None) -> AIBrain:
    """Create and initialize AI Brain"""
    return AIBrain(codebase_path, api_key)

if __name__ == "__main__":
    # Test the AI Brain
    ai = create_ai_brain("/home/mayank/Desktop/application-testing-attacks")
    
    # Test learning
    print("AI Brain initialized!")
    print("Learning stats:", ai.get_learning_stats())
    
    # Test response generation
    response = ai.generate_response("How do I start an attack?")
    print("\nResponse:", response)

# ML Enhanced AI Brain Integration
def create_ml_enhanced_ai_brain(codebase_path: str, api_key: str = None) -> 'MLEnhancedAIBrain':
    """Create ML Enhanced AI Brain with advanced learning capabilities"""
    try:
        from ml_enhanced_brain import create_ml_enhanced_ai_brain as create_ml_brain
        return create_ml_brain(codebase_path, api_key)
    except ImportError:
        logger.warning("ML Enhanced Brain not available, falling back to basic AI Brain")
        return create_ai_brain(codebase_path, api_key)
