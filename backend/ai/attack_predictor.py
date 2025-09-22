"""
AI Attack Predictor - Machine Learning based attack success prediction
"""

import json
from typing import Dict, List, Any, Optional
from datetime import datetime
import logging
import pickle
import os

# Make numpy optional
try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False
    print("Warning: numpy not available. AI features will be limited.")

logger = logging.getLogger(__name__)

class AttackPredictor:
    """ML-based attack success prediction and optimization"""
    
    def __init__(self):
        self.model_path = "backend/ai/models/attack_predictor.pkl"
        self.feature_weights = {}
        self.success_patterns = {}
        self.load_model()
    
    def load_model(self):
        """Load pre-trained model or initialize new one"""
        try:
            if os.path.exists(self.model_path):
                with open(self.model_path, 'rb') as f:
                    model_data = pickle.load(f)
                    self.feature_weights = model_data.get('weights', {})
                    self.success_patterns = model_data.get('patterns', {})
                logger.info("AI model loaded successfully")
            else:
                self._initialize_model()
                logger.info("New AI model initialized")
        except Exception as e:
            logger.error(f"Error loading AI model: {e}")
            self._initialize_model()
    
    def save_model(self):
        """Save trained model"""
        try:
            os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
            model_data = {
                'weights': self.feature_weights,
                'patterns': self.success_patterns,
                'timestamp': datetime.now().isoformat()
            }
            with open(self.model_path, 'wb') as f:
                pickle.dump(model_data, f)
            logger.info("AI model saved successfully")
        except Exception as e:
            logger.error(f"Error saving AI model: {e}")
    
    def _initialize_model(self):
        """Initialize new model with default weights"""
        self.feature_weights = {
            'target_vulnerability': 0.3,
            'payload_effectiveness': 0.25,
            'timing_optimization': 0.2,
            'concurrent_requests': 0.15,
            'request_delay': 0.1
        }
        self.success_patterns = {}
    
    def predict_attack_success(self, attack_config: Dict[str, Any]) -> Dict[str, Any]:
        """Predict attack success probability using ML"""
        try:
            # Extract features
            features = self._extract_features(attack_config)
            
            # Calculate success probability
            probability = self._calculate_probability(features)
            
            # Get confidence level
            confidence = self._calculate_confidence(features)
            
            # Generate recommendations
            recommendations = self._generate_recommendations(features, probability)
            
            return {
                'success_probability': probability,
                'confidence_level': confidence,
                'features_analyzed': features,
                'recommendations': recommendations,
                'risk_level': self._get_risk_level(probability),
                'estimated_duration': self._estimate_duration(features)
            }
            
        except Exception as e:
            logger.error(f"Error predicting attack success: {e}")
            return {'error': str(e)}
    
    def learn_from_attack(self, attack_id: str, config: Dict[str, Any], results: Dict[str, Any]):
        """Learn from attack results to improve predictions"""
        try:
            # Extract features from successful attack
            features = self._extract_features(config)
            success = results.get('success', False)
            
            # Update feature weights based on success
            if success:
                self._update_weights_positive(features)
            else:
                self._update_weights_negative(features)
            
            # Store pattern for future reference
            pattern_key = f"{config.get('type', 'unknown')}_{config.get('target', {}).get('host', 'unknown')}"
            if pattern_key not in self.success_patterns:
                self.success_patterns[pattern_key] = []
            
            self.success_patterns[pattern_key].append({
                'features': features,
                'success': success,
                'timestamp': datetime.now().isoformat()
            })
            
            # Save updated model
            self.save_model()
            
        except Exception as e:
            logger.error(f"Error learning from attack: {e}")
    
    def _extract_features(self, config: Dict[str, Any]) -> Dict[str, float]:
        """Extract features from attack configuration"""
        features = {}
        
        # Target features
        target = config.get('target', {})
        features['target_port'] = float(target.get('port', 80))
        features['target_https'] = 1.0 if target.get('port') == 443 else 0.0
        features['target_path_length'] = len(target.get('path', ''))
        
        # Attack features
        features['request_count'] = float(config.get('request_count', 50))
        features['concurrent_requests'] = float(config.get('concurrent_requests', 5))
        features['request_delay'] = float(config.get('request_delay', 0.1))
        
        # Payload features
        payloads = config.get('payloads', [])
        features['payload_count'] = float(len(payloads))
        features['payload_complexity'] = self._calculate_payload_complexity(payloads)
        
        # Timing features
        features['total_duration'] = features['request_count'] * features['request_delay']
        features['requests_per_second'] = features['concurrent_requests'] / features['request_delay']
        
        return features
    
    def _calculate_payload_complexity(self, payloads: List[str]) -> float:
        """Calculate complexity score for payloads"""
        if not payloads:
            return 0.0
        
        complexity = 0.0
        for payload in payloads:
            # Length factor
            complexity += len(payload) * 0.1
            
            # Special characters factor
            special_chars = sum(1 for c in payload if c in '<>{}[]()"\'\\')
            complexity += special_chars * 0.2
            
            # Script tags factor
            if '<script' in payload.lower():
                complexity += 0.5
            
            # SQL injection patterns
            if any(keyword in payload.upper() for keyword in ['UNION', 'SELECT', 'INSERT', 'UPDATE', 'DELETE']):
                complexity += 0.3
        
        return min(complexity / len(payloads), 1.0)
    
    def _calculate_probability(self, features: Dict[str, float]) -> float:
        """Calculate success probability using weighted features"""
        probability = 0.0
        
        # Apply feature weights
        for feature, value in features.items():
            weight = self.feature_weights.get(feature, 0.1)
            probability += weight * value
        
        # Normalize to 0-1 range
        probability = min(max(probability, 0.0), 1.0)
        
        return probability
    
    def _calculate_confidence(self, features: Dict[str, float]) -> float:
        """Calculate confidence level based on feature completeness"""
        required_features = ['target_port', 'request_count', 'concurrent_requests']
        present_features = sum(1 for f in required_features if f in features)
        
        return present_features / len(required_features)
    
    def _generate_recommendations(self, features: Dict[str, float], probability: float) -> List[str]:
        """Generate optimization recommendations"""
        recommendations = []
        
        if probability < 0.3:
            recommendations.append("Consider increasing request count for better coverage")
            recommendations.append("Try different payload variations")
            recommendations.append("Adjust timing parameters for target characteristics")
        
        if features.get('concurrent_requests', 0) > 20:
            recommendations.append("High concurrency may trigger rate limiting")
        
        if features.get('request_delay', 0) < 0.01:
            recommendations.append("Very low delay may cause timeouts")
        
        if features.get('payload_complexity', 0) < 0.3:
            recommendations.append("Try more complex payloads for better detection")
        
        return recommendations
    
    def _get_risk_level(self, probability: float) -> str:
        """Get risk level based on probability"""
        if probability >= 0.8:
            return "High"
        elif probability >= 0.5:
            return "Medium"
        else:
            return "Low"
    
    def _estimate_duration(self, features: Dict[str, float]) -> int:
        """Estimate attack duration in seconds"""
        request_count = features.get('request_count', 50)
        request_delay = features.get('request_delay', 0.1)
        concurrent_requests = features.get('concurrent_requests', 5)
        
        # Calculate effective duration
        effective_delay = request_delay / concurrent_requests
        duration = request_count * effective_delay
        
        return int(duration)
    
    def _update_weights_positive(self, features: Dict[str, float]):
        """Update weights positively for successful features"""
        for feature, value in features.items():
            if feature in self.feature_weights:
                # Increase weight slightly for successful features
                self.feature_weights[feature] += 0.01 * value
                # Keep weights in reasonable range
                self.feature_weights[feature] = min(self.feature_weights[feature], 1.0)
    
    def _update_weights_negative(self, features: Dict[str, float]):
        """Update weights negatively for unsuccessful features"""
        for feature, value in features.items():
            if feature in self.feature_weights:
                # Decrease weight slightly for unsuccessful features
                self.feature_weights[feature] -= 0.005 * value
                # Keep weights positive
                self.feature_weights[feature] = max(self.feature_weights[feature], 0.0)
    
    def get_attack_statistics(self) -> Dict[str, Any]:
        """Get AI learning statistics"""
        return {
            'total_patterns': len(self.success_patterns),
            'feature_weights': self.feature_weights,
            'model_accuracy': self._calculate_model_accuracy(),
            'last_updated': datetime.now().isoformat()
        }
    
    def _calculate_model_accuracy(self) -> float:
        """Calculate model accuracy based on stored patterns"""
        if not self.success_patterns:
            return 0.0
        
        total_predictions = 0
        correct_predictions = 0
        
        for pattern_name, patterns in self.success_patterns.items():
            for pattern in patterns:
                total_predictions += 1
                predicted_prob = self._calculate_probability(pattern['features'])
                predicted_success = predicted_prob > 0.5
                actual_success = pattern['success']
                
                if predicted_success == actual_success:
                    correct_predictions += 1
        
        return correct_predictions / total_predictions if total_predictions > 0 else 0.0
