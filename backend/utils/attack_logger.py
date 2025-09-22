#!/usr/bin/env python3
"""
Advanced Attack Logging System
Comprehensive logging for all attack activities
"""

import os
import json
import logging
import time
from datetime import datetime
from typing import Dict, Any, List, Optional
from pathlib import Path

class AttackLogger:
    """Advanced attack logging system"""
    
    def __init__(self, log_dir: str = "logs"):
        self.log_dir = Path(log_dir)
        self.log_dir.mkdir(exist_ok=True)
        
        # Setup main logger
        self.logger = logging.getLogger('attack_logger')
        self.logger.setLevel(logging.INFO)
        
        # Remove existing handlers
        for handler in self.logger.handlers[:]:
            self.logger.removeHandler(handler)
        
        # Create formatter
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        
        # File handler for all logs
        file_handler = logging.FileHandler(self.log_dir / 'attacks.log')
        file_handler.setFormatter(formatter)
        self.logger.addHandler(file_handler)
        
        # Console handler
        console_handler = logging.StreamHandler()
        console_handler.setFormatter(formatter)
        self.logger.addHandler(console_handler)
        
        # Attack-specific loggers
        self.attack_loggers = {}
        
    def get_attack_logger(self, attack_id: str) -> logging.Logger:
        """Get or create attack-specific logger"""
        if attack_id not in self.attack_loggers:
            logger = logging.getLogger(f'attack_{attack_id}')
            logger.setLevel(logging.INFO)
            
            # Remove existing handlers
            for handler in logger.handlers[:]:
                logger.removeHandler(handler)
            
            # Attack-specific file handler
            attack_file = self.log_dir / f'attack_{attack_id}.log'
            file_handler = logging.FileHandler(attack_file)
            formatter = logging.Formatter(
                '%(asctime)s - %(levelname)s - %(message)s'
            )
            file_handler.setFormatter(formatter)
            logger.addHandler(file_handler)
            
            # Console handler
            console_handler = logging.StreamHandler()
            console_handler.setFormatter(formatter)
            logger.addHandler(console_handler)
            
            self.attack_loggers[attack_id] = logger
            
        return self.attack_loggers[attack_id]
    
    def log_attack_start(self, attack_id: str, attack_type: str, target: Dict[str, Any], params: Dict[str, Any]):
        """Log attack start"""
        logger = self.get_attack_logger(attack_id)
        
        log_data = {
            'event': 'attack_started',
            'attack_id': attack_id,
            'attack_type': attack_type,
            'target': target,
            'params': params,
            'timestamp': datetime.now().isoformat(),
            'unix_timestamp': time.time()
        }
        
        logger.info(f"🚀 ATTACK STARTED: {attack_type} on {target.get('host', 'unknown')}")
        logger.info(f"Parameters: {json.dumps(params, indent=2)}")
        
        # Save to JSON log
        self._save_json_log(attack_id, log_data)
    
    def log_attack_progress(self, attack_id: str, stats: Dict[str, Any], message: str = ""):
        """Log attack progress"""
        logger = self.get_attack_logger(attack_id)
        
        log_data = {
            'event': 'attack_progress',
            'attack_id': attack_id,
            'stats': stats,
            'message': message,
            'timestamp': datetime.now().isoformat(),
            'unix_timestamp': time.time()
        }
        
        # Log key metrics
        requests_sent = stats.get('requests_sent', 0)
        packets_sent = stats.get('packets_sent', 0)
        success_rate = stats.get('success_rate', 0)
        duration = stats.get('duration', 0)
        
        logger.info(f"📊 PROGRESS: {requests_sent or packets_sent} sent, {success_rate:.1f}% success, {duration:.1f}s")
        
        if message:
            logger.info(f"ℹ️  {message}")
        
        # Save to JSON log
        self._save_json_log(attack_id, log_data)
    
    def log_attack_result(self, attack_id: str, result: Dict[str, Any]):
        """Log attack result"""
        logger = self.get_attack_logger(attack_id)
        
        log_data = {
            'event': 'attack_result',
            'attack_id': attack_id,
            'result': result,
            'timestamp': datetime.now().isoformat(),
            'unix_timestamp': time.time()
        }
        
        logger.info(f"✅ ATTACK RESULT: {json.dumps(result, indent=2)}")
        
        # Save to JSON log
        self._save_json_log(attack_id, log_data)
    
    def log_attack_error(self, attack_id: str, error: str, context: Dict[str, Any] = None):
        """Log attack error"""
        logger = self.get_attack_logger(attack_id)
        
        log_data = {
            'event': 'attack_error',
            'attack_id': attack_id,
            'error': error,
            'context': context or {},
            'timestamp': datetime.now().isoformat(),
            'unix_timestamp': time.time()
        }
        
        logger.error(f"❌ ATTACK ERROR: {error}")
        if context:
            logger.error(f"Context: {json.dumps(context, indent=2)}")
        
        # Save to JSON log
        self._save_json_log(attack_id, log_data)
    
    def log_attack_stop(self, attack_id: str, reason: str = "manual_stop"):
        """Log attack stop"""
        logger = self.get_attack_logger(attack_id)
        
        log_data = {
            'event': 'attack_stopped',
            'attack_id': attack_id,
            'reason': reason,
            'timestamp': datetime.now().isoformat(),
            'unix_timestamp': time.time()
        }
        
        logger.info(f"🛑 ATTACK STOPPED: {reason}")
        
        # Save to JSON log
        self._save_json_log(attack_id, log_data)
    
    def _save_json_log(self, attack_id: str, log_data: Dict[str, Any]):
        """Save log data to JSON file"""
        json_file = self.log_dir / f'attack_{attack_id}_detailed.json'
        
        # Load existing logs
        logs = []
        if json_file.exists():
            try:
                with open(json_file, 'r') as f:
                    logs = json.load(f)
            except:
                logs = []
        
        # Add new log
        logs.append(log_data)
        
        # Save updated logs
        try:
            with open(json_file, 'w') as f:
                json.dump(logs, f, indent=2)
        except Exception as e:
            self.logger.error(f"Failed to save JSON log: {e}")
    
    def get_attack_logs(self, attack_id: str) -> List[Dict[str, Any]]:
        """Get all logs for an attack"""
        json_file = self.log_dir / f'attack_{attack_id}_detailed.json'
        
        if json_file.exists():
            try:
                with open(json_file, 'r') as f:
                    return json.load(f)
            except:
                return []
        
        return []
    
    def get_all_attack_logs(self) -> List[Dict[str, Any]]:
        """Get all attack logs"""
        all_logs = []
        
        for json_file in self.log_dir.glob('attack_*_detailed.json'):
            try:
                with open(json_file, 'r') as f:
                    logs = json.load(f)
                    all_logs.extend(logs)
            except:
                continue
        
        # Sort by timestamp
        all_logs.sort(key=lambda x: x.get('unix_timestamp', 0))
        return all_logs
    
    def cleanup_old_logs(self, days: int = 7):
        """Clean up logs older than specified days"""
        cutoff_time = time.time() - (days * 24 * 60 * 60)
        
        for json_file in self.log_dir.glob('attack_*_detailed.json'):
            try:
                with open(json_file, 'r') as f:
                    logs = json.load(f)
                
                # Filter out old logs
                recent_logs = [
                    log for log in logs 
                    if log.get('unix_timestamp', 0) > cutoff_time
                ]
                
                # Save filtered logs
                with open(json_file, 'w') as f:
                    json.dump(recent_logs, f, indent=2)
                    
            except:
                continue

# Global logger instance
attack_logger = AttackLogger()
