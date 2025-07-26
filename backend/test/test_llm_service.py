"""Simple LLM Service Tests"""
from src.services.llm_service import LLMService

def test_prepare_text():
    print("Testing prepare_text...")
    llm = LLMService()
    
    tests = [
        "Meeting with John tomorrow at 2pm",
        "WiFi password is SecureNet2024", 
        "Dr. Smith office: 555-633-4225"
    ]
    
    for text in tests:
        result = llm.prepare_text(text)
        print(f"✅ {text} -> {result}")
        assert text in result, f"Original missing: {text}"
        assert len(result) > len(text), f"Not enhanced: {text}"

def test_format_results():
    print("\nTesting format_results...")
    llm = LLMService()
    
    # Should find answer
    results = [{"content": "WiFi password is SecureNet2024", "similarity": 0.95}]
    answer = llm.format_results("What is the WiFi password?", results)
    assert "SecureNet2024" in answer, f"Missing password: {answer}"
    print(f"✅ Found: {answer}")
    
    # Should find meeting
    results = [{"content": "Client meeting tomorrow 2pm conf room B", "similarity": 0.9}]
    answer = llm.format_results("When is my meeting?", results)
    assert "tomorrow" in answer and "2pm" in answer, f"Missing details: {answer}"
    print(f"✅ Found: {answer}")
    
    # Should not find
    results = [{"content": "WiFi password is test", "similarity": 0.2}]
    answer = llm.format_results("What is my bank account?", results)
    assert "No relevant information found" in answer, f"Should not find: {answer}"
    print(f"✅ Not found: {answer}")
    
    # Empty results
    answer = llm.format_results("Anything?", [])
    assert "No relevant information found" in answer, f"Should be empty: {answer}"
    print(f"✅ Empty: {answer}")

def test_embeddings():
    print("\nTesting embeddings...")
    llm = LLMService()
    
    emb = llm.get_embedding("test text")
    assert isinstance(emb, list) and len(emb) > 0 and isinstance(emb[0], float)
    print(f"✅ Embedding: {len(emb)} dims")

if __name__ == "__main__":
    test_prepare_text()
    test_format_results()
    test_embeddings()
    print("\n🎉 All tests passed!")