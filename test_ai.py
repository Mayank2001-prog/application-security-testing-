#!/usr/bin/env python3
import requests
import json

def test_ai_service():
    try:
        # Test health endpoint
        print("Testing AI Service Health...")
        response = requests.get('http://localhost:5001/api/ai/health', timeout=5)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
        # Test chat endpoint
        print("\nTesting AI Chat...")
        chat_data = {
            "message": "How can I perform TCP SYN flood attack?",
            "context": "attack_help"
        }
        response = requests.post('http://localhost:5001/api/ai/chat', 
                               json=chat_data, 
                               headers={'Content-Type': 'application/json'},
                               timeout=5)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_ai_service()
