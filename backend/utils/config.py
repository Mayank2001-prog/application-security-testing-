#!/usr/bin/env python3
"""
Configuration Utility Module
"""

import os
import json
from typing import Dict, Any

class Config:
    """Configuration management class"""
    
    def __init__(self, config_file: str = None):
        self.config_file = config_file or 'config.json'
        self.config = self._load_default_config()
        self._load_config()
    
    def _load_default_config(self) -> Dict[str, Any]:
        """Load default configuration"""
        return {
            'server': {
                'host': '0.0.0.0',
                'port': 5000,
                'debug': True,
                'secret_key': 'devsecops-secret-key-2024'
            },
            'attacks': {
                'max_concurrent': 5,
                'default_timeout': 300,
                'rate_limit': {
                    'requests_per_minute': 100,
                    'burst_size': 20
                }
            },
            'monitoring': {
                'update_interval': 2,
                'log_level': 'INFO',
                'max_log_size': 100
            },
            'security': {
                'require_auth': False,
                'allowed_ips': ['127.0.0.1', '::1'],
                'max_payload_size': 1048576  # 1MB
            }
        }
    
    def _load_config(self):
        """Load configuration from file"""
        try:
            if os.path.exists(self.config_file):
                with open(self.config_file, 'r') as f:
                    file_config = json.load(f)
                    self._merge_config(file_config)
        except Exception as e:
            print(f"Warning: Could not load config file: {e}")
    
    def _merge_config(self, new_config: Dict[str, Any]):
        """Merge new configuration with existing"""
        def merge_dict(base: Dict, update: Dict):
            for key, value in update.items():
                if key in base and isinstance(base[key], dict) and isinstance(value, dict):
                    merge_dict(base[key], value)
                else:
                    base[key] = value
        
        merge_dict(self.config, new_config)
    
    def get(self, key: str, default: Any = None) -> Any:
        """Get configuration value by key (supports dot notation)"""
        keys = key.split('.')
        value = self.config
        
        try:
            for k in keys:
                value = value[k]
            return value
        except (KeyError, TypeError):
            return default
    
    def set(self, key: str, value: Any):
        """Set configuration value by key (supports dot notation)"""
        keys = key.split('.')
        config = self.config
        
        # Navigate to the parent of the target key
        for k in keys[:-1]:
            if k not in config:
                config[k] = {}
            config = config[k]
        
        # Set the value
        config[keys[-1]] = value
    
    def save(self):
        """Save configuration to file"""
        try:
            with open(self.config_file, 'w') as f:
                json.dump(self.config, f, indent=2)
        except Exception as e:
            print(f"Warning: Could not save config file: {e}")
    
    def reload(self):
        """Reload configuration from file"""
        self._load_config()
    
    def get_all(self) -> Dict[str, Any]:
        """Get all configuration"""
        return self.config.copy()
