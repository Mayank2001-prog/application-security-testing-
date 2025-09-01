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
        """Get real-time statistics for a specific attack"""
        with self.lock:
            if attack_id in self.attack_stats:
                stats = self.attack_stats[attack_id].copy()
                
                # Calculate real-time metrics
                if 'start_time' in stats:
                    current_time = time.time()
                    stats['duration'] = current_time - stats['start_time']
                    
                    if stats['duration'] > 0:
                        stats['packets_per_second'] = stats['packets_sent'] / stats['duration']
                        stats['bytes_per_second'] = stats['bytes_sent'] / stats['duration']
                        stats['efficiency'] = stats['packets_sent'] / stats['duration']
                    else:
                        stats['packets_per_second'] = 0
                        stats['bytes_per_second'] = 0
                        stats['efficiency'] = 0
                    
                    # Add real-time status
                    stats['is_running'] = stats.get('status') == 'running'
                    stats['progress_percent'] = min(100, (stats['packets_sent'] / max(stats.get('target_packets', 1000), 1)) * 100)
                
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
    
    def get_network_traffic(self) -> Dict[str, Any]:
        """Get network traffic analysis"""
        with self.lock:
            # Calculate traffic patterns
            recent_traffic = self.get_recent_activity(60)  # Last minute
            
            # Group by time intervals (10-second buckets)
            traffic_buckets = defaultdict(lambda: {'packets': 0, 'bytes': 0})
            current_time = time.time()
            
            for entry in recent_traffic:
                bucket = int((current_time - entry['timestamp']) / 10) * 10
                traffic_buckets[bucket]['packets'] += entry['packets']
                traffic_buckets[bucket]['bytes'] += entry['bytes']
            
            # Calculate traffic trends
            if len(traffic_buckets) > 1:
                buckets = sorted(traffic_buckets.keys())
                if len(buckets) >= 2:
                    recent_packets = traffic_buckets[buckets[0]]['packets']
                    previous_packets = traffic_buckets[buckets[1]]['packets']
                    packet_trend = ((recent_packets - previous_packets) / max(previous_packets, 1)) * 100
                else:
                    packet_trend = 0
            else:
                packet_trend = 0
            
            return {
                'current_traffic': {
                    'packets_per_second': sum(b['packets'] for b in traffic_buckets.values()) / 60,
                    'bytes_per_second': sum(b['bytes'] for b in traffic_buckets.values()) / 60,
                    'packet_trend_percent': packet_trend
                },
                'traffic_buckets': dict(traffic_buckets),
                'total_interfaces': len(self.get_network_interfaces()),
                'timestamp': datetime.now().isoformat()
            }
    
    def get_performance_metrics(self) -> Dict[str, Any]:
        """Get performance metrics and analysis"""
        with self.lock:
            # Calculate attack success rates
            total_attacks = self.global_stats['total_attacks']
            successful_attacks = sum(1 for stats in self.attack_stats.values() 
                                   if stats.get('status') == 'completed')
            
            # Calculate efficiency metrics
            if total_attacks > 0:
                success_rate = (successful_attacks / total_attacks) * 100
                avg_duration = sum(stats.get('duration', 0) for stats in self.attack_stats.values()) / total_attacks
            else:
                success_rate = 0
                avg_duration = 0
            
            # Calculate resource utilization
            active_attacks = self.global_stats['active_attacks']
            if active_attacks > 0:
                avg_packets_per_active = self.global_stats['total_packets_sent'] / active_attacks
                avg_bytes_per_active = self.global_stats['total_bytes_sent'] / active_attacks
            else:
                avg_packets_per_active = 0
                avg_bytes_per_active = 0
            
            return {
                'success_rate': success_rate,
                'average_duration': avg_duration,
                'efficiency': {
                    'packets_per_active_attack': avg_packets_per_active,
                    'bytes_per_active_attack': avg_bytes_per_active,
                    'attacks_per_minute': len(self.get_recent_activity(60))
                },
                'resource_utilization': {
                    'active_attacks': active_attacks,
                    'total_attacks': total_attacks,
                    'uptime_hours': (time.time() - self.global_stats['start_time']) / 3600
                },
                'timestamp': datetime.now().isoformat()
            }
    
    def get_network_interfaces(self) -> List[str]:
        """Get list of network interfaces"""
        try:
            import netifaces
            return netifaces.interfaces()
        except ImportError:
            return ['eth0', 'lo']  # Fallback
    
    def get_attack_performance_summary(self) -> Dict[str, Any]:
        """Get detailed attack performance summary"""
        with self.lock:
            attack_types = defaultdict(lambda: {
                'count': 0,
                'total_packets': 0,
                'total_bytes': 0,
                'avg_duration': 0,
                'success_count': 0
            })
            
            for attack_id, stats in self.attack_stats.items():
                # Extract attack type from ID (e.g., "http_flood_123" -> "http_flood")
                attack_type = attack_id.split('_')[0] if '_' in attack_id else 'unknown'
                
                attack_types[attack_type]['count'] += 1
                attack_types[attack_type]['total_packets'] += stats.get('packets_sent', 0)
                attack_types[attack_type]['total_bytes'] += stats.get('bytes_sent', 0)
                
                if stats.get('status') == 'completed':
                    attack_types[attack_type]['success_count'] += 1
            
            # Calculate averages
            for attack_type, data in attack_types.items():
                if data['count'] > 0:
                    data['avg_duration'] = sum(
                        stats.get('duration', 0) for attack_id, stats in self.attack_stats.items()
                        if attack_id.startswith(attack_type)
                    ) / data['count']
            
            return {
                'attack_types': dict(attack_types),
                'timestamp': datetime.now().isoformat()
            }
