#!/usr/bin/env python3
"""
JWT Authentication System
"""

try:
    import jwt
    JWT_AVAILABLE = True
except ImportError:
    JWT_AVAILABLE = False
    print("JWT module not available. Authentication features will be limited.")

import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
import os

class JWTAuth:
    """JWT Authentication Manager"""
    
    def __init__(self, secret_key: str = None):
        self.secret_key = secret_key or os.environ.get('JWT_SECRET_KEY', 'devsecops-jwt-secret-2024')
        self.algorithm = 'HS256'
        self.access_token_expire_minutes = 30
        self.refresh_token_expire_days = 7
    
    def create_access_token(self, user_data: Dict[str, Any]) -> str:
        """Create JWT access token"""
        if not JWT_AVAILABLE:
            return "jwt_not_available"
            
        to_encode = user_data.copy()
        expire = datetime.utcnow() + timedelta(minutes=self.access_token_expire_minutes)
        to_encode.update({"exp": expire, "type": "access"})
        
        encoded_jwt = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return encoded_jwt
    
    def create_refresh_token(self, user_data: Dict[str, Any]) -> str:
        """Create JWT refresh token"""
        if not JWT_AVAILABLE:
            return "jwt_not_available"
            
        to_encode = user_data.copy()
        expire = datetime.utcnow() + timedelta(days=self.refresh_token_expire_days)
        to_encode.update({"exp": expire, "type": "refresh"})
        
        encoded_jwt = jwt.encode(to_encode, self.secret_key, algorithm=self.algorithm)
        return encoded_jwt
    
    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify JWT token"""
        if not JWT_AVAILABLE:
            return None
            
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    def hash_password(self, password: str) -> str:
        """Hash password using SHA-256"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    def verify_password(self, password: str, hashed_password: str) -> bool:
        """Verify password against hash"""
        return self.hash_password(password) == hashed_password
    
    def generate_user_tokens(self, user_data: Dict[str, Any]) -> Dict[str, str]:
        """Generate both access and refresh tokens for user"""
        return {
            'access_token': self.create_access_token(user_data),
            'refresh_token': self.create_refresh_token(user_data),
            'token_type': 'bearer',
            'expires_in': self.access_token_expire_minutes * 60
        }
    
    def refresh_access_token(self, refresh_token: str) -> Optional[Dict[str, str]]:
        """Refresh access token using refresh token"""
        payload = self.verify_token(refresh_token)
        
        if not payload or payload.get('type') != 'refresh':
            return None
        
        # Remove token-specific fields
        user_data = {k: v for k, v in payload.items() if k not in ['exp', 'type']}
        
        return self.generate_user_tokens(user_data)
