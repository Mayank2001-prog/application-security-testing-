#!/usr/bin/env python3
"""
Simple test script to check monitoring endpoint
"""

import requests
import json

def test_monitoring():
    try:
        print("Testing monitoring endpoint...")
        response = requests.get('http://localhost:5000/monitoring')
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {response.headers}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Monitoring endpoint working!")
            print(f"Data received: {json.dumps(data, indent=2)}")
        else:
            print(f"❌ Error: {response.status_code}")
            print(f"Response: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed - backend not running")
    except Exception as e:
        print(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    test_monitoring()
