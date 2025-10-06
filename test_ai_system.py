#!/usr/bin/env python3
"""
Test AI Learning System
Test the AI learning system functionality
"""

import sys
import os
from pathlib import Path

# Add the project root to Python path
project_root = Path(__file__).parent
sys.path.append(str(project_root))

def test_ai_brain():
    """Test AI Brain functionality"""
    print("🧠 Testing AI Brain...")
    
    try:
        from ai_learning_system.ai_brain import create_ai_brain
        
        # Create AI Brain
        ai = create_ai_brain(str(project_root))
        print("✅ AI Brain created successfully")
        
        # Test learning stats
        stats = ai.get_learning_stats()
        print(f"📊 Learning Stats: {stats}")
        
        # Test response generation
        response = ai.generate_response("How do I start an HTTP flood attack?")
        print(f"💬 AI Response: {response}")
        
        # Test learning from attack
        ai.learn_from_attack("http_flood", True, {
            "success_factors": ["proper_target_config", "adequate_resources"],
            "performance": "good"
        })
        print("✅ Learned from attack execution")
        
        return True
        
    except Exception as e:
        print(f"❌ Error testing AI Brain: {e}")
        return False

def test_ai_integration():
    """Test AI Integration"""
    print("\n🔗 Testing AI Integration...")
    
    try:
        from ai_learning_system.ai_integration import get_ai_integration
        
        # Get AI Integration
        ai = get_ai_integration()
        if ai and ai.is_initialized():
            print("✅ AI Integration initialized")
            
            # Test chat
            response = ai.get_ai_response("Help me with attack configuration")
            print(f"💬 Integration Response: {response}")
            
            return True
        else:
            print("❌ AI Integration not initialized")
            return False
            
    except Exception as e:
        print(f"❌ Error testing AI Integration: {e}")
        return False

def test_database():
    """Test AI Database"""
    print("\n🗄️  Testing AI Database...")
    
    try:
        from ai_learning_system.ai_brain import AILearningDatabase
        
        # Create database
        db = AILearningDatabase("test_ai_learning.db")
        print("✅ Database created successfully")
        
        # Test storing data
        from ai_learning_system.ai_brain import LearningData
        from datetime import datetime
        
        test_data = LearningData(
            id="test_001",
            context="test",
            question="Test question?",
            answer="Test answer",
            code_snippet="print('hello')",
            file_path="test.py",
            timestamp=datetime.now(),
            confidence=0.9,
            category="test"
        )
        
        db.store_learning(test_data)
        print("✅ Data stored successfully")
        
        # Test retrieving data
        data = db.get_learning_data(limit=10)
        print(f"📊 Retrieved {len(data)} learning records")
        
        # Clean up
        os.remove("test_ai_learning.db")
        print("✅ Database test completed")
        
        return True
        
    except Exception as e:
        print(f"❌ Error testing database: {e}")
        return False

def test_code_analyzer():
    """Test Code Analyzer"""
    print("\n🔍 Testing Code Analyzer...")
    
    try:
        from ai_learning_system.ai_brain import CodeAnalyzer
        
        # Create analyzer
        analyzer = CodeAnalyzer(str(project_root))
        print("✅ Code Analyzer created")
        
        # Analyze a sample file
        sample_file = project_root / "backend" / "app.py"
        if sample_file.exists():
            analysis = analyzer.analyze_file(sample_file)
            print(f"📊 Analyzed file: {analysis.get('file_path', 'unknown')}")
            print(f"🔧 Found {len(analysis.get('functions', []))} functions")
            print(f"🏗️  Found {len(analysis.get('classes', []))} classes")
            print(f"📦 Found {len(analysis.get('imports', []))} imports")
            print(f"🎯 Found {len(analysis.get('patterns', []))} patterns")
        else:
            print("⚠️  Sample file not found, skipping analysis")
        
        return True
        
    except Exception as e:
        print(f"❌ Error testing code analyzer: {e}")
        return False

def main():
    """Main test function"""
    print("🚀 Testing AI Learning System")
    print("=" * 50)
    
    tests = [
        ("Database", test_database),
        ("Code Analyzer", test_code_analyzer),
        ("AI Brain", test_ai_brain),
        ("AI Integration", test_ai_integration),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n🧪 Running {test_name} test...")
        if test_func():
            passed += 1
            print(f"✅ {test_name} test passed")
        else:
            print(f"❌ {test_name} test failed")
    
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! AI Learning System is ready.")
    else:
        print("⚠️  Some tests failed. Please check the errors above.")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
