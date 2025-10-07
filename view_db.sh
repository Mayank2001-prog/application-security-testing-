#!/bin/bash
echo "📊 Database Viewer - Attack History"
echo "=================================="

# Function to view recent attacks
view_attacks() {
    python3 -c "
import sqlite3
import json
from datetime import datetime

conn = sqlite3.connect('backend/attacks.db')
cursor = conn.cursor()

print('🔍 Recent Attacks:')
print('-' * 80)
cursor.execute('SELECT attack_id, attack_type, target_host, status, start_time, success FROM attacks ORDER BY start_time DESC LIMIT 10')
for row in cursor.fetchall():
    attack_id, attack_type, target_host, status, start_time, success = row
    success_icon = '✅' if success else '❌'
    print(f'{success_icon} {attack_id} | {attack_type} | {target_host} | {status} | {start_time}')

print('\n📈 Attack Statistics:')
print('-' * 40)
cursor.execute('SELECT COUNT(*) FROM attacks')
total = cursor.fetchone()[0]
cursor.execute('SELECT COUNT(*) FROM attacks WHERE success = 1')
successful = cursor.fetchone()[0]
print(f'Total Attacks: {total}')
print(f'Successful: {successful}')
print(f'Success Rate: {(successful/total*100):.1f}%' if total > 0 else 'Success Rate: 0%')

conn.close()
"
}

# Function to view specific attack details
view_attack_details() {
    echo "Enter Attack ID to view details (or press Enter to skip):"
    read attack_id
    if [ ! -z "$attack_id" ]; then
        python3 -c "
import sqlite3
import json

conn = sqlite3.connect('backend/attacks.db')
cursor = conn.cursor()
cursor.execute('SELECT * FROM attacks WHERE attack_id = ?', ('$attack_id',))
row = cursor.fetchone()
if row:
    print('📋 Attack Details:')
    print('-' * 50)
    print(f'ID: {row[1]}')
    print(f'Type: {row[2]}')
    print(f'Target: {row[3]}')
    print(f'Status: {row[6]}')
    print(f'Start: {row[7]}')
    print(f'End: {row[8]}')
    print(f'Success: {row[11]}')
    print(f'Results: {row[9][:200]}...')
else:
    print('❌ Attack not found!')
conn.close()
"
    fi
}

# Main menu
while true; do
    echo ""
    echo "Choose an option:"
    echo "1. View Recent Attacks"
    echo "2. View Attack Details"
    echo "3. Exit"
    read -p "Enter choice (1-3): " choice
    
    case $choice in
        1) view_attacks ;;
        2) view_attack_details ;;
        3) echo "👋 Goodbye!"; exit ;;
        *) echo "❌ Invalid choice!" ;;
    esac
done
