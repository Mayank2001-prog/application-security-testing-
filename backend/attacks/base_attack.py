#!/usr/bin/env python3
"""
Base Attack Class - Abstract base class for all attack modules
"""

from abc import ABC, abstractmethod
import time
import threading
from typing import Dict, Any, Optional

class BaseAttack(ABC):
    """Abstract base class for all attack modules"""
    
    def __init__(self):
        self.is_running = False
        self.attack_thread = None
        self.stats = {
            'packets_sent': 0,
            'bytes_sent': 0,
            'requests_sent': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'response_times': [],
            'status_codes': {},
            'start_time': None,
            'end_time': None,
            'success_rate': 0.0,
            'errors': [],
            'target_responses': [],
            'attack_progress': 0
        }
        self.target = None
        self.params = None
        self.attack_id = None
    
    @abstractmethod
    def get_name(self) -> str:
        """Return the name of the attack"""
        pass
    
    @abstractmethod
    def get_description(self) -> str:
        """Return the description of the attack"""
        pass
    
    @abstractmethod
    def get_parameters(self) -> Dict[str, Any]:
        """Return the required parameters for the attack"""
        pass
    
    @abstractmethod
    def _execute_attack(self) -> None:
        """Execute the actual attack logic"""
        pass
    
    def start(self, target: Dict[str, Any], params: Dict[str, Any], attack_id: str) -> None:
        """Start the attack"""
        try:
            self.target = target
            self.params = params
            self.attack_id = attack_id
            self.is_running = True
            self.stats['start_time'] = time.time()
            
            # Start attack in separate thread
            self.attack_thread = threading.Thread(target=self._run_attack, daemon=True)
            self.attack_thread.start()
            
        except Exception as e:
            self.stats['errors'].append(str(e))
            raise
    
    def stop(self) -> None:
        """Stop the attack"""
        self.is_running = False
        if self.attack_thread and self.attack_thread.is_alive():
            self.attack_thread.join(timeout=5)
        
        self.stats['end_time'] = time.time()
    
    def _run_attack(self) -> None:
        """Main attack loop"""
        try:
            while self.is_running:
                self._execute_attack()
                
                # Check if we should continue
                if not self.is_running:
                    break
                    
                # Add small delay to prevent overwhelming
                time.sleep(0.001)  # 1ms delay
                
        except Exception as e:
            self.stats['errors'].append(str(e))
            self.is_running = False
    
    def get_stats(self) -> Dict[str, Any]:
        """Get current attack statistics"""
        current_stats = self.stats.copy()
        
        if current_stats['start_time'] and current_stats['end_time']:
            current_stats['duration'] = current_stats['end_time'] - current_stats['start_time']
        elif current_stats['start_time']:
            current_stats['duration'] = time.time() - current_stats['start_time']
        else:
            current_stats['duration'] = 0
        
        # Calculate rates
        if current_stats['duration'] > 0:
            current_stats['packets_per_second'] = current_stats['packets_sent'] / current_stats['duration']
            current_stats['bytes_per_second'] = current_stats['bytes_sent'] / current_stats['duration']
            current_stats['requests_per_second'] = current_stats.get('requests_sent', 0) / current_stats['duration']
        else:
            current_stats['packets_per_second'] = 0
            current_stats['bytes_per_second'] = 0
            current_stats['requests_per_second'] = 0
        
        # Add success rate
        total_requests = current_stats.get('requests_sent', 0)
        successful_requests = current_stats.get('successful_requests', 0)
        current_stats['success_rate'] = (successful_requests / total_requests * 100) if total_requests > 0 else 0
        
        return current_stats
    
    def _update_stats(self, packets: int = 0, bytes: int = 0) -> None:
        """Update attack statistics"""
        self.stats['packets_sent'] += packets
        self.stats['bytes_sent'] += bytes
    
    def _add_error(self, error: str) -> None:
        """Add error to statistics"""
        self.stats['errors'].append(error)
    
    def is_attack_running(self) -> bool:
        """Check if attack is currently running"""
        return self.is_running
