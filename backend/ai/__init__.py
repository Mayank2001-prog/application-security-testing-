"""
AI Security Assistant Module
Optimized for security testing and attack assistance
"""

from .ai_assistant import AISecurityAssistant
from .attack_predictor import AttackPredictor
from .payload_generator import PayloadGenerator
from .vulnerability_analyzer import VulnerabilityAnalyzer
from .internet_reference import InternetReference
from .ai_report_generator import AIReportGenerator
from .ai_chat import AIChatAssistant
from .ai_chat_api import ai_chat_bp

__all__ = [
    'AISecurityAssistant',
    'AttackPredictor', 
    'PayloadGenerator',
    'VulnerabilityAnalyzer',
    'InternetReference',
    'AIReportGenerator',
    'AIChatAssistant',
    'ai_chat_bp'
]
