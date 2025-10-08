#!/usr/bin/env python3
"""
Database Models for Attack History and User Management
"""

import sqlite3
import json
from datetime import datetime
from typing import Dict, List, Any, Optional
import os

class DatabaseManager:
    """Database manager for SQLite operations"""
    
    def __init__(self, db_path: str = "attacks.db"):
        self.db_path = db_path
        self.init_database()
    
    def init_database(self):
        """Initialize database tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Create attacks table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS attacks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attack_id TEXT UNIQUE NOT NULL,
                attack_type TEXT NOT NULL,
                target_host TEXT NOT NULL,
                target_port INTEGER,
                parameters TEXT,
                status TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT,
                duration REAL,
                results TEXT,
                vulnerabilities_found TEXT,
                success BOOLEAN DEFAULT FALSE,
                error_message TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT DEFAULT 'user',
                is_active BOOLEAN DEFAULT TRUE,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                last_login TEXT
            )
        ''')
        
        # Create attack_history table for detailed history
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS attack_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attack_id TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                event_type TEXT NOT NULL,
                data TEXT,
                FOREIGN KEY (attack_id) REFERENCES attacks (attack_id)
            )
        ''')
        
        # Create vulnerability_reports table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS vulnerability_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attack_id TEXT NOT NULL,
                vulnerability_name TEXT NOT NULL,
                severity TEXT NOT NULL,
                description TEXT,
                cve_id TEXT,
                cvss_score REAL,
                location TEXT,
                recommendation TEXT,
                status TEXT DEFAULT 'open',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (attack_id) REFERENCES attacks (attack_id)
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def save_attack(self, attack_data: Dict[str, Any]) -> bool:
        """Save attack data to database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT OR REPLACE INTO attacks 
                (attack_id, attack_type, target_host, target_port, parameters, 
                 status, start_time, end_time, duration, results, 
                 vulnerabilities_found, success, error_message)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                attack_data.get('attack_id'),
                attack_data.get('attack_type'),
                attack_data.get('target_host'),
                attack_data.get('target_port'),
                json.dumps(attack_data.get('parameters', {})),
                attack_data.get('status'),
                attack_data.get('start_time'),
                attack_data.get('end_time'),
                attack_data.get('duration'),
                json.dumps(attack_data.get('results', {})),
                json.dumps(attack_data.get('vulnerabilities_found', [])),
                attack_data.get('success', False),
                attack_data.get('error_message')
            ))
            
            conn.commit()
            conn.close()
            return True
            
        except Exception as e:
            print(f"Error saving attack: {e}")
            return False
    
    def get_attack_history(self, limit: int = 100, offset: int = 0, attack_type: str = None) -> List[Dict[str, Any]]:
        """Get attack history from database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()

            if attack_type:
                cursor.execute('''
                    SELECT * FROM attacks
                    WHERE attack_type = ?
                    ORDER BY created_at DESC
                    LIMIT ? OFFSET ?
                ''', (attack_type, limit, offset))
            else:
                cursor.execute('''
                    SELECT * FROM attacks
                    ORDER BY created_at DESC
                    LIMIT ? OFFSET ?
                ''', (limit, offset))
            
            columns = [description[0] for description in cursor.description]
            attacks = []
            
            for row in cursor.fetchall():
                attack = dict(zip(columns, row))
                # Parse JSON fields
                attack['parameters'] = json.loads(attack['parameters']) if attack['parameters'] else {}
                attack['results'] = json.loads(attack['results']) if attack['results'] else {}
                attack['vulnerabilities_found'] = json.loads(attack['vulnerabilities_found']) if attack['vulnerabilities_found'] else []
                attacks.append(attack)
            
            conn.close()
            return attacks
            
        except Exception as e:
            print(f"Error getting attack history: {e}")
            return []
    
    def get_attack_by_id(self, attack_id: str) -> Optional[Dict[str, Any]]:
        """Get specific attack by ID"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT * FROM attacks WHERE attack_id = ?
            ''', (attack_id,))
            
            row = cursor.fetchone()
            if row:
                columns = [description[0] for description in cursor.description]
                attack = dict(zip(columns, row))
                # Parse JSON fields
                attack['parameters'] = json.loads(attack['parameters']) if attack['parameters'] else {}
                attack['results'] = json.loads(attack['results']) if attack['results'] else {}
                attack['vulnerabilities_found'] = json.loads(attack['vulnerabilities_found']) if attack['vulnerabilities_found'] else []
                conn.close()
                return attack
            else:
                conn.close()
                return None
                
        except Exception as e:
            print(f"Error getting attack by ID: {e}")
            return None
            
            conn.close()
            return None
            
        except Exception as e:
            print(f"Error getting attack by ID: {e}")
            return None
    
    def save_vulnerability_report(self, attack_id: str, vulnerability: Dict[str, Any]) -> bool:
        """Save vulnerability report to database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO vulnerability_reports 
                (attack_id, vulnerability_name, severity, description, 
                 cve_id, cvss_score, location, recommendation)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                attack_id,
                vulnerability.get('name'),
                vulnerability.get('severity'),
                vulnerability.get('description'),
                vulnerability.get('cve'),
                vulnerability.get('cvss_score'),
                vulnerability.get('location'),
                vulnerability.get('recommendation')
            ))
            
            conn.commit()
            conn.close()
            return True
            
        except Exception as e:
            print(f"Error saving vulnerability report: {e}")
            return False
    
    def get_vulnerability_reports(self, attack_id: str = None) -> List[Dict[str, Any]]:
        """Get vulnerability reports"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            if attack_id:
                cursor.execute('''
                    SELECT * FROM vulnerability_reports 
                    WHERE attack_id = ? 
                    ORDER BY created_at DESC
                ''', (attack_id,))
            else:
                cursor.execute('''
                    SELECT * FROM vulnerability_reports 
                    ORDER BY created_at DESC
                ''')
            
            columns = [description[0] for description in cursor.description]
            reports = [dict(zip(columns, row)) for row in cursor.fetchall()]
            
            conn.close()
            return reports
            
        except Exception as e:
            print(f"Error getting vulnerability reports: {e}")
            return []
    
    def get_attack_statistics(self) -> Dict[str, Any]:
        """Get attack statistics"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Total attacks
            cursor.execute('SELECT COUNT(*) FROM attacks')
            total_attacks = cursor.fetchone()[0]
            
            # Successful attacks
            cursor.execute('SELECT COUNT(*) FROM attacks WHERE success = TRUE')
            successful_attacks = cursor.fetchone()[0]
            
            # Attacks by type
            cursor.execute('''
                SELECT attack_type, COUNT(*) 
                FROM attacks 
                GROUP BY attack_type 
                ORDER BY COUNT(*) DESC
            ''')
            attacks_by_type = dict(cursor.fetchall())
            
            # Vulnerabilities found
            cursor.execute('SELECT COUNT(*) FROM vulnerability_reports')
            total_vulnerabilities = cursor.fetchone()[0]
            
            # Vulnerabilities by severity
            cursor.execute('''
                SELECT severity, COUNT(*) 
                FROM vulnerability_reports 
                GROUP BY severity 
                ORDER BY COUNT(*) DESC
            ''')
            vulnerabilities_by_severity = dict(cursor.fetchall())
            
            conn.close()
            
            return {
                'total_attacks': total_attacks,
                'successful_attacks': successful_attacks,
                'success_rate': (successful_attacks / total_attacks * 100) if total_attacks > 0 else 0,
                'attacks_by_type': attacks_by_type,
                'total_vulnerabilities': total_vulnerabilities,
                'vulnerabilities_by_severity': vulnerabilities_by_severity
            }
            
        except Exception as e:
            print(f"Error getting attack statistics: {e}")
            return {}
    
    def cleanup_old_attacks(self, days: int = 30) -> int:
        """Clean up old attack records"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Delete attacks older than specified days
            cursor.execute('''
                DELETE FROM attacks 
                WHERE created_at < datetime('now', '-{} days')
            '''.format(days))
            
            deleted_count = cursor.rowcount
            conn.commit()
            conn.close()
            
            return deleted_count
            
        except Exception as e:
            print(f"Error cleaning up old attacks: {e}")
            return 0
