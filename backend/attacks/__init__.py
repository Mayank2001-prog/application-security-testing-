# Web Application Security Testing Attack Modules Package

from .base_attack import BaseAttack
from .tcp_syn_flood import TCPSynFloodAttack
from .udp_flood import UDPFloodAttack
from .icmp_flood import ICMPFloodAttack
from .http_flood import HTTPFloodAttack
from .dns_amplification import DNSAmplificationAttack
from .slowloris import SlowlorisAttack
from .brute_force import BruteForceAttack
from .credential_stuffing import CredentialStuffingAttack
from .auth_protection_test import AuthProtectionTest
from .xss_attack import XSSAttack
from .sqli_attack import SQLInjectionAttack

# Available attack modules
ATTACK_MODULES = {
    'tcp_syn_flood': TCPSynFloodAttack,
    'udp_flood': UDPFloodAttack,
    'icmp_flood': ICMPFloodAttack,
    'http_flood': HTTPFloodAttack,
    'dns_amplification': DNSAmplificationAttack,
    'slowloris': SlowlorisAttack,
    'brute_force': BruteForceAttack,
    'credential_stuffing': CredentialStuffingAttack,
    'auth_protection_test': AuthProtectionTest,
    'xss_attack': XSSAttack,
    'sqli_attack': SQLInjectionAttack,
}

# Attack categories
ATTACK_CATEGORIES = {
    'DoS/DDoS': [
        'tcp_syn_flood', 'udp_flood', 'icmp_flood', 
        'http_flood', 'dns_amplification', 'slowloris'
    ],
    'Authentication': [
        'brute_force', 'credential_stuffing', 'auth_protection_test'
    ],
    'Web Application': [
        'xss_attack', 'sqli_attack'
    ]
}
