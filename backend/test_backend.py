#!/usr/bin/env python3
"""
Test script to verify backend is working
"""

import requests
import json
import time

def test_backend():
    """Test backend endpoints"""
    base_url = "http://localhost:5000"
    
    print("Testing backend endpoints...")
    
    # Test system info
    try:
        response = requests.get(f"{base_url}/api/system-info")
        print(f"System info status: {response.status_code}")
        if response.status_code == 200:
            print("✓ System info working")
        else:
            print("✗ System info failed")
    except Exception as e:
        print(f"✗ System info error: {e}")
    
    # Test attack types
    try:
        response = requests.get(f"{base_url}/api/attack-types")
        print(f"Attack types status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Found {len(data)} attack types")
            for i, attack in enumerate(data):
                if i < 3:  # Show first 3
                    print(f"  - {attack['name']} ({attack['id']})")
        else:
            print("✗ Attack types failed")
    except Exception as e:
        print(f"✗ Attack types error: {e}")
    
    # Test starting an attack
    try:
        attack_data = {
            "attack_type": "http_flood",
            "target": {
                "host": "httpbin.org",
                "port": 80,
                "path": "/get",
                "use_ssl": False
            },
            "params": {
                "attack_intensity": "low",
                "duration": 10,
                "request_count": 5,
                "concurrent_requests": 2
            }
        }
        
        response = requests.post(f"{base_url}/api/attacks", json=attack_data)
        print(f"Start attack status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            attack_id = data.get('attack_id')
            print(f"✓ Attack started with ID: {attack_id}")
            
            # Wait a bit and check attack status
            time.sleep(2)
            response = requests.get(f"{base_url}/api/attacks/{attack_id}")
            if response.status_code == 200:
                attack_info = response.json()
                stats = attack_info.get('stats', {})
                print(f"✓ Attack stats: {stats.get('requests_sent', 0)} requests sent")
            else:
                print("✗ Could not get attack status")
        else:
            print("✗ Start attack failed")
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"✗ Start attack error: {e}")

if __name__ == "__main__":
    test_backend()
