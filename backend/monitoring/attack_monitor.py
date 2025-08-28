#!/usr/bin/env python3
"""
Attack Monitoring Module
Provides real-time monitoring and statistics for attacks
"""

import time
import threading
from datetime import datetime
from typing import Dict, Any, List
from collections import defaultdict, deque

class AttackMonitor:
    """Monitor and track attack statistics"""
    
    def __init__(self, max_history: int = 1000):
        self.max_history = max_history
        self.attack_stats = {}
        self.global_stats = {
            'total_attacks': 0,
            'active_attacks': 0,
            'total_packets_sent': 0,
            'total_bytes_sent': 0,
            'start_time': time.time()
        }
        self.history = deque(maxlen=max_history)
        self.lock = threading.Lock()
    
    def start_monitoring(self, attack_id: str):
        """Start monitoring an attack"""
        with self.lock:
            self.attack_stats[attack_id] = {
                'start_time': time.time(),
                'packets_sent': 0,
                'bytes_sent': 0,
                'errors': [],
                'status': 'running'
            }
            self.global_stats['total_attacks'] += 1
            self.global_stats['active_attacks'] += 1
    
    def stop_monitoring(self, attack_id: str):
        """Stop monitoring an attack"""
        with self.lock:
            if attack_id in self.attack_stats:
                self.attack_stats[attack_id]['status'] = 'stopped'
                self.attack_stats[attack_id]['end_time'] = time.time()
                self.global_stats['active_attacks'] -= 1
    
    def update_stats(self, attack_id: str, packets: int = 0, bytes: int = 0, error: str = None):
        """Update attack statistics"""
        with self.lock:
            if attack_id in self.attack_stats:
                self.attack_stats[attack_id]['packets_sent'] += packets
                self.attack_stats[attack_id]['bytes_sent'] += bytes
                
                if error:
                    self.attack_stats[attack_id]['errors'].append({
                        'timestamp': time.time(),
                        'error': error
                    })
            
            # Update global stats
            self.global_stats['total_packets_sent'] += packets
            self.global_stats['total_bytes_sent'] += bytes
            
            # Add to history
            self.history.append({
                'timestamp': time.time(),
                'attack_id': attack_id,
                'packets': packets,
                'bytes': bytes,
                'error': error
            })
    
    def get_attack_stats(self, attack_id: str) -> Dict[str, Any]:
        """Get statistics for a specific attack"""
        with self.lock:
            if attack_id in self.attack_stats:
                stats = self.attack_stats[attack_id].copy()
                
                # Calculate duration
                if 'end_time' in stats:
                    stats['duration'] = stats['end_time'] - stats['start_time']
                else:
                    stats['duration'] = time.time() - stats['start_time']
                
                # Calculate rates
                if stats['duration'] > 0:
                    stats['packets_per_second'] = stats['packets_sent'] / stats['duration']
                    stats['bytes_per_second'] = stats['bytes_sent'] / stats['duration']
                else:
                    stats['packets_per_second'] = 0
                    stats['bytes_per_second'] = 0
                
                return stats
            return {}
    
    def get_all_attack_stats(self) -> Dict[str, Dict[str, Any]]:
        """Get statistics for all attacks"""
        with self.lock:
            all_stats = {}
            for attack_id in self.attack_stats:
                all_stats[attack_id] = self.get_attack_stats(attack_id)
            return all_stats
    
    def get_global_stats(self) -> Dict[str, Any]:
        """Get global statistics"""
        with self.lock:
            stats = self.global_stats.copy()
            stats['uptime'] = time.time() - stats['start_time']
            
            # Calculate averages
            if stats['total_attacks'] > 0:
                stats['avg_packets_per_attack'] = stats['total_packets_sent'] / stats['total_attacks']
                stats['avg_bytes_per_attack'] = stats['total_bytes_sent'] / stats['total_attacks']
            else:
                stats['avg_packets_per_attack'] = 0
                stats['avg_bytes_per_attack'] = 0
            
            return stats
    
    def get_history(self, limit: int = None) -> List[Dict[str, Any]]:
        """Get attack history"""
        with self.lock:
            if limit:
                return list(self.history)[-limit:]
            return list(self.history)
    
    def get_recent_activity(self, seconds: int = 60) -> List[Dict[str, Any]]:
        """Get recent activity within specified time window"""
        with self.lock:
            cutoff_time = time.time() - seconds
            recent = []
            
            for entry in reversed(self.history):
                if entry['timestamp'] >= cutoff_time:
                    recent.append(entry)
                else:
                    break
            
            return recent
    
    def get_error_summary(self) -> Dict[str, int]:
        """Get summary of errors by type"""
        with self.lock:
            error_counts = defaultdict(int)
            
            for attack_stats in self.attack_stats.values():
                for error_entry in attack_stats.get('errors', []):
                    error_type = error_entry['error'].split(':')[0] if ':' in error_entry['error'] else 'Unknown'
                    error_counts[error_type] += 1
            
            return dict(error_counts)
    
    def clear_history(self):
        """Clear attack history"""
        with self.lock:
            self.history.clear()
    
    def reset_stats(self):
        """Reset all statistics"""
        with self.lock:
            self.attack_stats.clear()
            self.global_stats = {
                'total_attacks': 0,
                'active_attacks': 0,
                'total_packets_sent': 0,
                'total_bytes_sent': 0,
                'start_time': time.time()
            }
            self.history.clear()
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get comprehensive statistics"""
        return {
            'global': self.get_global_stats(),
            'attacks': self.get_all_attack_stats(),
            'recent_activity': self.get_recent_activity(300),  # Last 5 minutes
            'error_summary': self.get_error_summary(),
            'timestamp': datetime.now().isoformat()
        }
