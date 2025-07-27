from src.services.llm_service import LLMService

def test_prepare_text():
    print("Testing prepare_text...")
    llm = LLMService()
    
    tests = [
        "Meeting with John tomorrow at 2pm",
        "WiFi password is SecureNet2024",
        "Dr. Smith office: 555-633-4225",
        "Buy groceries: milk, eggs, bread, and cheese",
        "Call mom about her birthday gift",
        "Project deadline is next Friday",
        "Lunch with Sarah at the new Italian place",
        "Remember to submit the tax documents",
        "Book flight tickets for vacation",
        "Gym session at 6am on Monday",
        "Read the new research paper on AI",
        "Dentist appointment on 12th August at 10am",
        "Renew car insurance before the end of the month",
        "Send the updated resume to HR",
        "Prepare slides for the team meeting"
    ]
    
    for text in tests:
        result = llm.prepare_text(text)
        print(f"✅ {text} -> {result}")
        assert text in result, f"Original missing: {text}"
        assert len(result) > len(text), f"Not enhanced: {text}"



if __name__ == "__main__":
    test_prepare_text()
    print("\n🎉 All tests passed!")