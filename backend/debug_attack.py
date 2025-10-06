#!/usr/bin/env python3
"""
Debug script to test attack functionality
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from attacks.http_flood import HTTPFloodAttack
import time
import json

def test_attack():
    """Test attack functionality"""
    print("Testing HTTP Flood Attack...")
    
    # Create attack instance
    attack = HTTPFloodAttack()
    
    # Test parameters
    target = {
        'host': 'httpbin.org',
        'port': 80,
        'path': '/get',
        'use_ssl': False
    }
    
    params = {
        'attack_intensity': 'low',
        'duration': 10,
        'request_count': 10,
        'concurrent_requests': 2
    }
    
    print(f"Target: {target}")
    print(f"Params: {params}")
    
    # Start attack
    attack_id = f"test_{int(time.time())}"
    print(f"Starting attack with ID: {attack_id}")
    
    try:
        attack.start(target, params, attack_id)
        
        # Monitor for 15 seconds
        for i in range(15):
            time.sleep(1)
            stats = attack.get_stats()
            print(f"Second {i+1}: {json.dumps(stats, indent=2)}")
            
            if not attack.is_attack_running():
                print("Attack stopped")
                break
        
        # Stop attack
        attack.stop()
        print("Attack stopped")
        
        # Final stats
        final_stats = attack.get_stats()
        print(f"Final stats: {json.dumps(final_stats, indent=2)}")
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_attack()
