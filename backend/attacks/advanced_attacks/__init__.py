"""
Advanced Security Testing Attack Modules
"""

from .social_engineering import SocialEngineeringAttack
from .api_security import APISecurityTest

# Advanced attack modules (available but not imported to avoid missing dependencies)
# Uncomment these when implementing the corresponding attack modules:
# from .wireless_attacks import WirelessAttack
# from .physical_security import PhysicalSecurityTest
# from .blockchain_attacks import BlockchainAttack
# from .iot_attacks import IoTAttack
# from .cloud_security import CloudSecurityTest
# from .zero_day_simulation import ZeroDaySimulation

__all__ = [
    'SocialEngineeringAttack',
    'APISecurityTest'
    # Add other attacks when implemented:
    # 'WirelessAttack', 
    # 'PhysicalSecurityTest',
    # 'BlockchainAttack',
    # 'IoTAttack',
    # 'CloudSecurityTest',
    # 'ZeroDaySimulation'
]
