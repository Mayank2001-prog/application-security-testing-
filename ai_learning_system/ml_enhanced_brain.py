#!/usr/bin/env python3
"""
ML Enhanced AI Brain - Advanced Learning with Machine Learning
Uses ML techniques for better understanding and response generation
"""

import os
import json
import sqlite3
import hashlib
import ast
import re
import numpy as np
from datetime import datetime
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path
import logging
from dataclasses import dataclass
from collections import defaultdict, Counter
import pickle
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.cluster import KMeans
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
import jieba  # For text segmentation
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer

# Download required NLTK data
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)
except:
    pass

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class CodeKnowledge:
    """Structure for code knowledge"""
    file_path: str
    function_name: str
    class_name: str
    code_snippet: str
    description: str
    parameters: List[str]
    return_type: str
    dependencies: List[str]
    usage_examples: List[str]
    complexity_score: float
    category: str

@dataclass
class LearningPattern:
    """Structure for learning patterns"""
    pattern_id: str
    pattern_type: str
    pattern_text: str
    context: str
    success_rate: float
    usage_count: int
    related_patterns: List[str]
    confidence: float

class MLCodeAnalyzer:
    """Advanced ML-based code analyzer"""
    
    def __init__(self, codebase_path: str):
        self.codebase_path = Path(codebase_path)
        self.vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            ngram_range=(1, 3)
        )
        self.stemmer = PorterStemmer()
        self.stop_words = set(stopwords.words('english'))
        self.code_patterns = {}
        self.function_embeddings = {}
        
    def analyze_codebase_ml(self) -> Dict[str, Any]:
        """Analyze codebase using ML techniques"""
        logger.info("Starting ML-based codebase analysis...")
        
        analysis = {
            'files_analyzed': 0,
            'functions': [],
            'classes': [],
            'patterns': [],
            'embeddings': {},
            'clusters': {},
            'complexity_scores': {},
            'dependency_graph': {},
            'code_similarities': {}
        }
        
        # Collect all code data
        all_code_texts = []
        all_functions = []
        all_classes = []
        
        for file_path in self.codebase_path.rglob('*.py'):
            if any(skip in str(file_path) for skip in ['venv', '__pycache__', '.git', 'node_modules']):
                continue
                
            try:
                file_analysis = self.analyze_file_ml(file_path)
                analysis['files_analyzed'] += 1
                
                all_functions.extend(file_analysis.get('functions', []))
                all_classes.extend(file_analysis.get('classes', []))
                
                # Collect code text for ML analysis
                code_text = self.extract_code_text(file_path)
                if code_text:
                    all_code_texts.append(code_text)
                
            except Exception as e:
                logger.error(f"Error analyzing {file_path}: {e}")
        
        # ML Analysis
        if all_code_texts:
            analysis['embeddings'] = self.create_code_embeddings(all_code_texts)
            analysis['clusters'] = self.cluster_code_patterns(all_code_texts)
            analysis['code_similarities'] = self.find_similar_code(all_code_texts)
        
        # Function analysis
        analysis['functions'] = self.analyze_functions_ml(all_functions)
        analysis['classes'] = self.analyze_classes_ml(all_classes)
        
        # Pattern extraction
        analysis['patterns'] = self.extract_ml_patterns(all_code_texts)
        
        # Complexity analysis
        analysis['complexity_scores'] = self.calculate_complexity_scores(all_functions)
        
        # Dependency analysis
        analysis['dependency_graph'] = self.build_dependency_graph(all_functions, all_classes)
        
        logger.info(f"ML analysis completed: {analysis['files_analyzed']} files analyzed")
        return analysis
    
    def analyze_file_ml(self, file_path: Path) -> Dict[str, Any]:
        """Analyze file using ML techniques"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            tree = ast.parse(content)
            
            analysis = {
                'file_path': str(file_path),
                'functions': [],
                'classes': [],
                'imports': [],
                'complexity': 0,
                'patterns': []
            }
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    func_analysis = self.analyze_function_ml(node, content)
                    analysis['functions'].append(func_analysis)
                
                elif isinstance(node, ast.ClassDef):
                    class_analysis = self.analyze_class_ml(node, content)
                    analysis['classes'].append(class_analysis)
                
                elif isinstance(node, (ast.Import, ast.ImportFrom)):
                    import_info = self.analyze_import_ml(node)
                    analysis['imports'].append(import_info)
            
            # Extract patterns
            patterns = self.extract_file_patterns(content)
            analysis['patterns'] = patterns
            
            # Calculate complexity
            analysis['complexity'] = self.calculate_file_complexity(tree)
            
            return analysis
            
        except Exception as e:
            logger.error(f"Error analyzing file {file_path}: {e}")
            return {'file_path': str(file_path), 'error': str(e)}
    
    def analyze_function_ml(self, node: ast.FunctionDef, content: str) -> Dict[str, Any]:
        """Analyze function using ML techniques"""
        # Extract function context
        lines = content.split('\n')
        func_lines = lines[node.lineno-1:node.end_lineno] if hasattr(node, 'end_lineno') else []
        func_text = '\n'.join(func_lines)
        
        # Analyze parameters
        params = [arg.arg for arg in node.args.args]
        
        # Analyze docstring
        docstring = ast.get_docstring(node) or ""
        
        # Calculate complexity metrics
        complexity = self.calculate_function_complexity(node)
        
        # Extract patterns
        patterns = self.extract_function_patterns(func_text)
        
        # Generate description using ML
        description = self.generate_function_description(node, func_text)
        
        return {
            'name': node.name,
            'line': node.lineno,
            'parameters': params,
            'docstring': docstring,
            'complexity': complexity,
            'patterns': patterns,
            'description': description,
            'code_text': func_text,
            'return_type': self.infer_return_type(node),
            'dependencies': self.extract_function_dependencies(func_text)
        }
    
    def analyze_class_ml(self, node: ast.ClassDef, content: str) -> Dict[str, Any]:
        """Analyze class using ML techniques"""
        # Extract class context
        lines = content.split('\n')
        class_lines = lines[node.lineno-1:node.end_lineno] if hasattr(node, 'end_lineno') else []
        class_text = '\n'.join(class_lines)
        
        # Analyze methods
        methods = []
        for item in node.body:
            if isinstance(item, ast.FunctionDef):
                method_analysis = self.analyze_function_ml(item, content)
                methods.append(method_analysis)
        
        # Calculate complexity
        complexity = self.calculate_class_complexity(node)
        
        # Generate description
        description = self.generate_class_description(node, class_text)
        
        return {
            'name': node.name,
            'line': node.lineno,
            'bases': [base.id for base in node.bases if isinstance(base, ast.Name)],
            'methods': methods,
            'complexity': complexity,
            'description': description,
            'code_text': class_text,
            'dependencies': self.extract_class_dependencies(class_text)
        }
    
    def create_code_embeddings(self, code_texts: List[str]) -> Dict[str, np.ndarray]:
        """Create embeddings for code texts using TF-IDF"""
        try:
            # Preprocess code texts
            processed_texts = [self.preprocess_code_text(text) for text in code_texts]
            
            # Create TF-IDF embeddings
            tfidf_matrix = self.vectorizer.fit_transform(processed_texts)
            
            # Convert to dictionary
            embeddings = {}
            for i, text in enumerate(code_texts):
                embeddings[hashlib.md5(text.encode()).hexdigest()] = tfidf_matrix[i].toarray()[0]
            
            return embeddings
            
        except Exception as e:
            logger.error(f"Error creating embeddings: {e}")
            return {}
    
    def cluster_code_patterns(self, code_texts: List[str]) -> Dict[str, Any]:
        """Cluster similar code patterns"""
        try:
            if len(code_texts) < 2:
                return {}
            
            # Preprocess texts
            processed_texts = [self.preprocess_code_text(text) for text in code_texts]
            
            # Create embeddings
            tfidf_matrix = self.vectorizer.fit_transform(processed_texts)
            
            # Cluster using K-means
            n_clusters = min(5, len(code_texts) // 2)
            kmeans = KMeans(n_clusters=n_clusters, random_state=42)
            clusters = kmeans.fit_predict(tfidf_matrix)
            
            # Group by clusters
            cluster_groups = defaultdict(list)
            for i, cluster_id in enumerate(clusters):
                cluster_groups[cluster_id].append({
                    'text': code_texts[i],
                    'index': i
                })
            
            return {
                'clusters': dict(cluster_groups),
                'cluster_centers': kmeans.cluster_centers_.tolist(),
                'n_clusters': n_clusters
            }
            
        except Exception as e:
            logger.error(f"Error clustering patterns: {e}")
            return {}
    
    def find_similar_code(self, code_texts: List[str]) -> Dict[str, List[Tuple[int, float]]]:
        """Find similar code snippets using cosine similarity"""
        try:
            if len(code_texts) < 2:
                return {}
            
            # Create embeddings
            processed_texts = [self.preprocess_code_text(text) for text in code_texts]
            tfidf_matrix = self.vectorizer.fit_transform(processed_texts)
            
            # Calculate cosine similarities
            similarities = cosine_similarity(tfidf_matrix)
            
            # Find similar pairs
            similar_pairs = {}
            for i in range(len(code_texts)):
                similar_indices = []
                for j in range(len(code_texts)):
                    if i != j and similarities[i][j] > 0.3:  # Threshold for similarity
                        similar_indices.append((j, similarities[i][j]))
                
                # Sort by similarity
                similar_indices.sort(key=lambda x: x[1], reverse=True)
                similar_pairs[i] = similar_indices[:5]  # Top 5 similar
            
            return similar_pairs
            
        except Exception as e:
            logger.error(f"Error finding similar code: {e}")
            return {}
    
    def preprocess_code_text(self, text: str) -> str:
        """Preprocess code text for ML analysis"""
        # Remove comments
        text = re.sub(r'#.*$', '', text, flags=re.MULTILINE)
        text = re.sub(r'""".*?"""', '', text, flags=re.DOTALL)
        text = re.sub(r"'''.*?'''", '', text, flags=re.DOTALL)
        
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Tokenize and stem
        tokens = word_tokenize(text.lower())
        tokens = [self.stemmer.stem(token) for token in tokens if token.isalpha()]
        
        return ' '.join(tokens)
    
    def generate_function_description(self, node: ast.FunctionDef, code_text: str) -> str:
        """Generate function description using ML"""
        # Extract key information
        name = node.name
        params = [arg.arg for arg in node.args.args]
        docstring = ast.get_docstring(node) or ""
        
        # Analyze code patterns
        patterns = self.extract_function_patterns(code_text)
        
        # Generate description based on patterns
        if 'api_route' in patterns:
            return f"API endpoint function '{name}' that handles HTTP requests with parameters: {', '.join(params)}"
        elif 'async' in patterns:
            return f"Async function '{name}' for asynchronous operations with parameters: {', '.join(params)}"
        elif 'attack' in name.lower():
            return f"Attack function '{name}' for security testing with parameters: {', '.join(params)}"
        else:
            return f"Function '{name}' with parameters: {', '.join(params)}"
    
    def generate_class_description(self, node: ast.ClassDef, code_text: str) -> str:
        """Generate class description using ML"""
        name = node.name
        methods = [item.name for item in node.body if isinstance(item, ast.FunctionDef)]
        
        # Analyze patterns
        patterns = self.extract_class_patterns(code_text)
        
        if 'attack' in name.lower():
            return f"Attack class '{name}' with methods: {', '.join(methods[:3])}"
        elif 'api' in name.lower():
            return f"API class '{name}' for handling requests with methods: {', '.join(methods[:3])}"
        else:
            return f"Class '{name}' with methods: {', '.join(methods[:3])}"
    
    def extract_function_patterns(self, code_text: str) -> List[str]:
        """Extract patterns from function code"""
        patterns = []
        
        if 'async def' in code_text:
            patterns.append('async')
        if '@app.route' in code_text:
            patterns.append('api_route')
        if 'requests.' in code_text:
            patterns.append('http_request')
        if 'socketio.emit' in code_text:
            patterns.append('socket_emit')
        if 'try:' in code_text and 'except' in code_text:
            patterns.append('error_handling')
        if 'threading' in code_text:
            patterns.append('threading')
        if 'attack' in code_text.lower():
            patterns.append('attack_related')
        
        return patterns
    
    def extract_class_patterns(self, code_text: str) -> List[str]:
        """Extract patterns from class code"""
        patterns = []
        
        if 'BaseAttack' in code_text:
            patterns.append('attack_base')
        if 'Flask' in code_text:
            patterns.append('flask_app')
        if 'SocketIO' in code_text:
            patterns.append('socketio')
        if 'Database' in code_text:
            patterns.append('database')
        
        return patterns
    
    def calculate_function_complexity(self, node: ast.FunctionDef) -> float:
        """Calculate function complexity using cyclomatic complexity"""
        complexity = 1  # Base complexity
        
        for child in ast.walk(node):
            if isinstance(child, (ast.If, ast.While, ast.For, ast.AsyncFor)):
                complexity += 1
            elif isinstance(child, ast.ExceptHandler):
                complexity += 1
            elif isinstance(child, (ast.And, ast.Or)):
                complexity += 1
        
        return complexity
    
    def calculate_class_complexity(self, node: ast.ClassDef) -> float:
        """Calculate class complexity"""
        complexity = 0
        
        for item in node.body:
            if isinstance(item, ast.FunctionDef):
                complexity += self.calculate_function_complexity(item)
        
        return complexity
    
    def calculate_file_complexity(self, tree: ast.AST) -> float:
        """Calculate file complexity"""
        complexity = 0
        
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                complexity += self.calculate_function_complexity(node)
        
        return complexity
    
    def extract_code_text(self, file_path: Path) -> str:
        """Extract code text from file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except:
            return ""
    
    def extract_file_patterns(self, content: str) -> List[Dict[str, str]]:
        """Extract patterns from file content"""
        patterns = []
        
        # Common patterns
        pattern_regexes = {
            'api_route': r'@app\.route\([^)]+\)',
            'class_definition': r'class\s+\w+[^:]*:',
            'function_definition': r'def\s+\w+[^:]*:',
            'async_function': r'async\s+def\s+\w+[^:]*:',
            'import_statement': r'(?:from\s+\w+\s+)?import\s+\w+',
            'http_request': r'requests\.(?:get|post|put|delete)',
            'socket_emit': r'socketio\.emit\([^)]+\)',
            'database_query': r'cursor\.execute\([^)]+\)',
            'attack_function': r'def\s+\w*attack\w*[^:]*:',
            'error_handling': r'try:\s*.*?except[^:]*:'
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
    
    def analyze_functions_ml(self, functions: List[Dict]) -> List[Dict]:
        """Analyze functions using ML techniques"""
        # Group functions by patterns
        pattern_groups = defaultdict(list)
        for func in functions:
            for pattern in func.get('patterns', []):
                pattern_groups[pattern].append(func)
        
        # Analyze each group
        analyzed_functions = []
        for func in functions:
            # Add ML-based insights
            func['ml_insights'] = {
                'complexity_level': 'high' if func.get('complexity', 0) > 10 else 'medium' if func.get('complexity', 0) > 5 else 'low',
                'pattern_count': len(func.get('patterns', [])),
                'is_attack_related': 'attack' in func.get('name', '').lower(),
                'is_api_related': 'api_route' in func.get('patterns', []),
                'is_async': 'async' in func.get('patterns', [])
            }
            analyzed_functions.append(func)
        
        return analyzed_functions
    
    def analyze_classes_ml(self, classes: List[Dict]) -> List[Dict]:
        """Analyze classes using ML techniques"""
        analyzed_classes = []
        for cls in classes:
            # Add ML-based insights
            cls['ml_insights'] = {
                'complexity_level': 'high' if cls.get('complexity', 0) > 20 else 'medium' if cls.get('complexity', 0) > 10 else 'low',
                'method_count': len(cls.get('methods', [])),
                'is_attack_related': 'attack' in cls.get('name', '').lower(),
                'is_base_class': 'Base' in cls.get('name', ''),
                'has_async_methods': any('async' in method.get('patterns', []) for method in cls.get('methods', []))
            }
            analyzed_classes.append(cls)
        
        return analyzed_classes
    
    def extract_ml_patterns(self, code_texts: List[str]) -> List[Dict[str, Any]]:
        """Extract ML-based patterns from code"""
        patterns = []
        
        # Analyze common patterns across all code
        all_patterns = defaultdict(int)
        for text in code_texts:
            file_patterns = self.extract_file_patterns(text)
            for pattern in file_patterns:
                all_patterns[pattern['type']] += 1
        
        # Convert to pattern objects
        for pattern_type, count in all_patterns.items():
            patterns.append({
                'type': pattern_type,
                'frequency': count,
                'confidence': min(1.0, count / len(code_texts)),
                'description': f"Pattern '{pattern_type}' found in {count} files"
            })
        
        return patterns
    
    def calculate_complexity_scores(self, functions: List[Dict]) -> Dict[str, float]:
        """Calculate complexity scores for functions"""
        scores = {}
        
        for func in functions:
            name = func.get('name', 'unknown')
            complexity = func.get('complexity', 0)
            
            # Normalize complexity score
            normalized_score = min(1.0, complexity / 20.0)  # Max complexity of 20
            scores[name] = normalized_score
        
        return scores
    
    def build_dependency_graph(self, functions: List[Dict], classes: List[Dict]) -> Dict[str, List[str]]:
        """Build dependency graph"""
        graph = defaultdict(list)
        
        # Add function dependencies
        for func in functions:
            name = func.get('name', '')
            dependencies = func.get('dependencies', [])
            graph[name] = dependencies
        
        # Add class dependencies
        for cls in classes:
            name = cls.get('name', '')
            dependencies = cls.get('dependencies', [])
            graph[name] = dependencies
        
        return dict(graph)

class MLEnhancedAIBrain:
    """ML Enhanced AI Brain with advanced learning capabilities"""
    
    def __init__(self, codebase_path: str, api_key: str = None):
        self.codebase_path = Path(codebase_path)
        self.db = AILearningDatabase()
        self.ml_analyzer = MLCodeAnalyzer(codebase_path)
        self.knowledge_base = {}
        self.conversation_history = []
        self.ml_models = {}
        self.code_embeddings = {}
        
        # Initialize ML models
        self.initialize_ml_models()
        
        # Analyze codebase with ML
        self.learn_from_codebase_ml()
    
    def initialize_ml_models(self):
        """Initialize ML models for better understanding"""
        try:
            # Initialize TF-IDF vectorizer for code similarity
            self.code_vectorizer = TfidfVectorizer(
                max_features=2000,
                stop_words='english',
                ngram_range=(1, 3)
            )
            
            # Initialize classifier for intent recognition
            self.intent_classifier = MultinomialNB()
            
            # Initialize response generator
            self.response_generator = None  # Will be initialized with data
            
            logger.info("ML models initialized successfully")
            
        except Exception as e:
            logger.error(f"Error initializing ML models: {e}")
    
    def learn_from_codebase_ml(self):
        """Learn from codebase using ML techniques"""
        logger.info("Starting ML-based codebase learning...")
        
        # Perform ML analysis
        ml_analysis = self.ml_analyzer.analyze_codebase_ml()
        
        # Store in knowledge base
        self.knowledge_base['ml_analysis'] = ml_analysis
        self.code_embeddings = ml_analysis.get('embeddings', {})
        
        # Create learning data from analysis
        self.create_learning_data_from_ml_analysis(ml_analysis)
        
        logger.info("ML-based learning completed")
    
    def create_learning_data_from_ml_analysis(self, analysis: Dict[str, Any]):
        """Create learning data from ML analysis"""
        # Learn from functions
        for func in analysis.get('functions', []):
            self.store_code_knowledge(func, 'function')
        
        # Learn from classes
        for cls in analysis.get('classes', []):
            self.store_code_knowledge(cls, 'class')
        
        # Learn from patterns
        for pattern in analysis.get('patterns', []):
            self.store_pattern_knowledge(pattern)
    
    def store_code_knowledge(self, code_item: Dict[str, Any], item_type: str):
        """Store code knowledge in database"""
        try:
            knowledge_id = hashlib.md5(f"{code_item.get('name', '')}_{item_type}".encode()).hexdigest()
            
            # Create comprehensive description
            description = self.create_comprehensive_description(code_item, item_type)
            
            # Store in database
            from ai_brain import LearningData
            learning_data = LearningData(
                id=knowledge_id,
                context=f"codebase_{item_type}",
                question=f"What is {code_item.get('name', 'unknown')}?",
                answer=description,
                code_snippet=code_item.get('code_text', ''),
                file_path=code_item.get('file_path', ''),
                timestamp=datetime.now(),
                confidence=0.9,
                category=f"code_{item_type}"
            )
            
            self.db.store_learning(learning_data)
            
        except Exception as e:
            logger.error(f"Error storing code knowledge: {e}")
    
    def store_pattern_knowledge(self, pattern: Dict[str, Any]):
        """Store pattern knowledge in database"""
        try:
            pattern_id = hashlib.md5(pattern.get('type', '').encode()).hexdigest()
            
            from ai_brain import LearningData
            learning_data = LearningData(
                id=pattern_id,
                context="codebase_pattern",
                question=f"What is {pattern.get('type', 'unknown')} pattern?",
                answer=pattern.get('description', ''),
                code_snippet=pattern.get('pattern', ''),
                file_path="codebase",
                timestamp=datetime.now(),
                confidence=pattern.get('confidence', 0.8),
                category="code_pattern"
            )
            
            self.db.store_learning(learning_data)
            
        except Exception as e:
            logger.error(f"Error storing pattern knowledge: {e}")
    
    def create_comprehensive_description(self, code_item: Dict[str, Any], item_type: str) -> str:
        """Create comprehensive description using ML insights"""
        name = code_item.get('name', 'unknown')
        description = code_item.get('description', '')
        
        # Add ML insights
        ml_insights = code_item.get('ml_insights', {})
        
        if item_type == 'function':
            complexity = ml_insights.get('complexity_level', 'unknown')
            is_attack = ml_insights.get('is_attack_related', False)
            is_api = ml_insights.get('is_api_related', False)
            is_async = ml_insights.get('is_async', False)
            
            enhanced_description = f"Function '{name}': {description}\n"
            enhanced_description += f"Complexity: {complexity}\n"
            if is_attack:
                enhanced_description += "Purpose: Security testing/attack execution\n"
            if is_api:
                enhanced_description += "Purpose: API endpoint handling\n"
            if is_async:
                enhanced_description += "Type: Asynchronous function\n"
            
            # Add parameters info
            params = code_item.get('parameters', [])
            if params:
                enhanced_description += f"Parameters: {', '.join(params)}\n"
            
            # Add patterns
            patterns = code_item.get('patterns', [])
            if patterns:
                enhanced_description += f"Patterns: {', '.join(patterns)}\n"
        
        elif item_type == 'class':
            complexity = ml_insights.get('complexity_level', 'unknown')
            method_count = ml_insights.get('method_count', 0)
            is_attack = ml_insights.get('is_attack_related', False)
            is_base = ml_insights.get('is_base_class', False)
            
            enhanced_description = f"Class '{name}': {description}\n"
            enhanced_description += f"Complexity: {complexity}\n"
            enhanced_description += f"Methods: {method_count}\n"
            if is_attack:
                enhanced_description += "Purpose: Security testing/attack framework\n"
            if is_base:
                enhanced_description += "Type: Base class for inheritance\n"
        
        else:
            enhanced_description = description
        
        return enhanced_description
    
    def generate_ml_enhanced_response(self, user_input: str, context: str = "general") -> str:
        """Generate ML-enhanced response"""
        try:
            # Analyze user intent using ML
            intent = self.analyze_user_intent(user_input)
            
            # Find relevant code using ML similarity
            relevant_code = self.find_relevant_code_ml(user_input)
            
            # Generate response based on intent and relevant code
            response = self.generate_contextual_response(user_input, intent, relevant_code, context)
            
            return response
            
        except Exception as e:
            logger.error(f"Error generating ML response: {e}")
            return self.generate_fallback_response(user_input)
    
    def analyze_user_intent(self, user_input: str) -> str:
        """Analyze user intent using ML"""
        user_lower = user_input.lower()
        
        # Intent patterns
        intent_patterns = {
            'attack_help': ['attack', 'flood', 'dos', 'ddos', 'security', 'test'],
            'code_help': ['code', 'function', 'class', 'error', 'debug', 'fix'],
            'configuration': ['config', 'setup', 'install', 'configure', 'settings'],
            'troubleshooting': ['problem', 'issue', 'error', 'not working', 'failed'],
            'learning': ['learn', 'understand', 'explain', 'how', 'what', 'why'],
            'monitoring': ['monitor', 'stats', 'performance', 'status', 'dashboard']
        }
        
        # Calculate intent scores
        intent_scores = {}
        for intent, keywords in intent_patterns.items():
            score = sum(1 for keyword in keywords if keyword in user_lower)
            intent_scores[intent] = score
        
        # Return intent with highest score
        if intent_scores:
            return max(intent_scores, key=intent_scores.get)
        else:
            return 'general'
    
    def find_relevant_code_ml(self, user_input: str) -> List[Dict[str, Any]]:
        """Find relevant code using ML similarity"""
        try:
            # Preprocess user input
            processed_input = self.ml_analyzer.preprocess_code_text(user_input)
            
            # Get all learning data
            all_data = self.db.get_learning_data(limit=1000)
            
            # Calculate similarities
            similarities = []
            for data in all_data:
                if data.get('code_snippet'):
                    # Calculate similarity
                    similarity = self.calculate_text_similarity(processed_input, data['code_snippet'])
                    if similarity > 0.1:  # Threshold
                        similarities.append((data, similarity))
            
            # Sort by similarity
            similarities.sort(key=lambda x: x[1], reverse=True)
            
            # Return top relevant items
            return [item[0] for item in similarities[:5]]
            
        except Exception as e:
            logger.error(f"Error finding relevant code: {e}")
            return []
    
    def calculate_text_similarity(self, text1: str, text2: str) -> float:
        """Calculate text similarity using TF-IDF"""
        try:
            # Create TF-IDF vectors
            vectorizer = TfidfVectorizer()
            tfidf_matrix = vectorizer.fit_transform([text1, text2])
            
            # Calculate cosine similarity
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            
            return similarity
            
        except Exception as e:
            logger.error(f"Error calculating similarity: {e}")
            return 0.0
    
    def generate_contextual_response(self, user_input: str, intent: str, relevant_code: List[Dict], context: str) -> str:
        """Generate contextual response based on intent and relevant code"""
        
        if intent == 'attack_help':
            return self.generate_attack_help_response(user_input, relevant_code)
        elif intent == 'code_help':
            return self.generate_code_help_response(user_input, relevant_code)
        elif intent == 'troubleshooting':
            return self.generate_troubleshooting_response(user_input, relevant_code)
        elif intent == 'configuration':
            return self.generate_configuration_response(user_input, relevant_code)
        elif intent == 'monitoring':
            return self.generate_monitoring_response(user_input, relevant_code)
        else:
            return self.generate_general_response(user_input, relevant_code)
    
    def generate_attack_help_response(self, user_input: str, relevant_code: List[Dict]) -> str:
        """Generate attack-specific help response"""
        response = "🔴 **Attack Configuration Help:**\n\n"
        
        # Find attack-related code
        attack_code = [code for code in relevant_code if 'attack' in code.get('category', '').lower()]
        
        if attack_code:
            response += "**Based on your codebase analysis:**\n"
            for code in attack_code[:3]:
                response += f"• {code.get('answer', '')}\n"
        else:
            response += "**General Attack Guidance:**\n"
            response += "• Start with HTTP Flood attack for testing\n"
            response += "• Configure target host and port properly\n"
            response += "• Use appropriate intensity levels\n"
            response += "• Monitor system resources during execution\n"
        
        # Add specific guidance based on user input
        if 'http' in user_input.lower():
            response += "\n**HTTP Flood Attack:**\n"
            response += "• Target: Set host and port (default: 80)\n"
            response += "• Parameters: request_count, concurrent_requests, duration\n"
            response += "• Method: GET, POST, HEAD available\n"
        
        return response
    
    def generate_code_help_response(self, user_input: str, relevant_code: List[Dict]) -> str:
        """Generate code-specific help response"""
        response = "💻 **Code Help:**\n\n"
        
        if relevant_code:
            response += "**Relevant code from your codebase:**\n"
            for code in relevant_code[:3]:
                response += f"• {code.get('answer', '')}\n"
                if code.get('code_snippet'):
                    snippet = code['code_snippet'][:100] + "..." if len(code['code_snippet']) > 100 else code['code_snippet']
                    response += f"  ```python\n  {snippet}\n  ```\n"
        else:
            response += "**General Code Guidance:**\n"
            response += "• Check function definitions and imports\n"
            response += "• Verify error handling patterns\n"
            response += "• Ensure proper async/await usage\n"
            response += "• Review parameter types and return values\n"
        
        return response
    
    def generate_troubleshooting_response(self, user_input: str, relevant_code: List[Dict]) -> str:
        """Generate troubleshooting response"""
        response = "🔧 **Troubleshooting Guide:**\n\n"
        
        response += "**Common Issues & Solutions:**\n"
        response += "• Backend not running → Start with `python app.py`\n"
        response += "• Memory usage high → Check for memory leaks\n"
        response += "• Network issues → Verify port availability\n"
        response += "• Attack not working → Check target configuration\n"
        response += "• AI not responding → Check AI service on port 5001\n"
        
        # Add specific troubleshooting based on user input
        if 'memory' in user_input.lower():
            response += "\n**Memory Issues:**\n"
            response += "• Check for infinite loops\n"
            response += "• Verify proper resource cleanup\n"
            response += "• Monitor thread usage\n"
        
        if 'network' in user_input.lower():
            response += "\n**Network Issues:**\n"
            response += "• Check firewall settings\n"
            response += "• Verify port availability\n"
            response += "• Test connectivity to target\n"
        
        return response
    
    def generate_configuration_response(self, user_input: str, relevant_code: List[Dict]) -> str:
        """Generate configuration response"""
        response = "⚙️ **Configuration Help:**\n\n"
        
        response += "**System Configuration:**\n"
        response += "• Backend: Port 5000 (Flask server)\n"
        response += "• Frontend: Port 3000 (React dev server)\n"
        response += "• AI System: Port 5001 (AI learning API)\n"
        
        response += "\n**Attack Configuration:**\n"
        response += "• Target: Set host, port, path\n"
        response += "• Parameters: intensity, duration, concurrent requests\n"
        response += "• SSL: Enable/disable based on target\n"
        
        return response
    
    def generate_monitoring_response(self, user_input: str, relevant_code: List[Dict]) -> str:
        """Generate monitoring response"""
        response = "📊 **Monitoring & Statistics:**\n\n"
        
        response += "**Real-time Monitoring:**\n"
        response += "• Attack progress and statistics\n"
        response += "• System resource usage\n"
        response += "• Network traffic analysis\n"
        response += "• Success/failure rates\n"
        
        response += "\n**AI Learning Stats:**\n"
        stats = self.get_learning_stats()
        response += f"• Total interactions: {stats.get('total_interactions', 0)}\n"
        response += f"• Code patterns learned: {len(stats.get('category_breakdown', {}).get('code_pattern', 0))}\n"
        
        return response
    
    def generate_general_response(self, user_input: str, relevant_code: List[Dict]) -> str:
        """Generate general response"""
        response = "🤖 **AI Assistant:**\n\n"
        
        response += "I'm here to help with your security testing platform!\n\n"
        response += "**What I can help with:**\n"
        response += "• Attack configuration and execution\n"
        response += "• Code debugging and optimization\n"
        response += "• System troubleshooting\n"
        response += "• Learning from your interactions\n"
        response += "• Real-time guidance and support\n"
        
        if relevant_code:
            response += "\n**Relevant information from your codebase:**\n"
            for code in relevant_code[:2]:
                response += f"• {code.get('answer', '')}\n"
        
        return response
    
    def generate_fallback_response(self, user_input: str) -> str:
        """Generate fallback response when ML fails"""
        return f"🤖 **AI Assistant:**\n\nI understand you're asking about: '{user_input}'\n\nI'm here to help with your security testing platform. Please try rephrasing your question or ask about:\n• Attack configuration\n• Code debugging\n• System troubleshooting\n• General guidance"
    
    def get_learning_stats(self) -> Dict[str, Any]:
        """Get learning statistics"""
        return self.db.get_learning_data(limit=1000)

# Create ML Enhanced AI Brain
def create_ml_enhanced_ai_brain(codebase_path: str, api_key: str = None) -> MLEnhancedAIBrain:
    """Create ML Enhanced AI Brain"""
    return MLEnhancedAIBrain(codebase_path, api_key)

if __name__ == "__main__":
    # Test the ML Enhanced AI Brain
    ai = create_ml_enhanced_ai_brain("/home/mayank/Desktop/application-testing-attacks")
    
    print("ML Enhanced AI Brain initialized!")
    
    # Test response generation
    response = ai.generate_ml_enhanced_response("How do I configure an HTTP flood attack?")
    print("\nML Enhanced Response:", response)
