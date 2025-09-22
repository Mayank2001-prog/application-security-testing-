#!/bin/bash

echo "🤖 Setting up Ollama AI Integration..."

# Install Ollama
echo "📥 Installing Ollama..."
curl -fsSL https://ollama.ai/install.sh | sh

# Start Ollama service
echo "🚀 Starting Ollama service..."
ollama serve &

# Wait for service to start
sleep 5

# Download recommended models
echo "📦 Downloading AI models..."

# Llama2 (7B) - Good for general purpose
echo "Downloading Llama2..."
ollama pull llama2

# CodeLlama (7B) - Great for code analysis
echo "Downloading CodeLlama..."
ollama pull codellama

# Mistral (7B) - Fast and efficient
echo "Downloading Mistral..."
ollama pull mistral

# TinyLlama (1B) - Very fast, good for testing
echo "Downloading TinyLlama..."
ollama pull tinyllama

echo "✅ Ollama setup complete!"
echo ""
echo "Available models:"
ollama list

echo ""
echo "🎯 To use with your app:"
echo "1. Make sure Ollama is running: ollama serve"
echo "2. Your app will automatically detect and use Ollama"
echo "3. Check status: curl http://localhost:5000/api/ai/chat/ollama/status"
