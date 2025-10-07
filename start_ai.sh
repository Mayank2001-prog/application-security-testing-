#!/bin/bash
echo "🤖 Starting AI Service..."
cd backend
source ../.venv/bin/activate
python3 simple_ai_api.py
