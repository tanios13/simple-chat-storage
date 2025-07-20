from src.llm_service import LLMService

# Test data: (text, expected_category)
TEST_DATA = [
    # Personal Knowledge & Memory Aids
    ("What is blockchain technology?", "personal_knowledge"),
    ("Definition of machine learning", "personal_knowledge"),
    ("Summary of the book 1984", "personal_knowledge"),
    ("Quote: The only way to do great work is to love what you do", "personal_knowledge"),
    
    # Time-Sensitive & Reminder Notes
    ("Buy milk from the grocery store", "time_sensitive"),
    ("Dentist appointment at 3pm Friday", "time_sensitive"),
    ("Submit tax forms by April 15", "time_sensitive"),
    ("Worked out today at gym", "time_sensitive"),
    
    # Work & Productivity
    ("Meeting notes from standup today", "work_productivity"),
    ("Project idea for new mobile app", "work_productivity"),
    ("Code snippet for API authentication", "work_productivity"),
    ("Q3 sales goals need to increase by 15%", "work_productivity"),
    
    # Study & Research
    ("Lecture notes from Computer Science 101", "study_research"),
    ("Research paper summary on climate change", "study_research"),
    ("Flashcard: Capital of France is Paris", "study_research"),
    
    # Communication & Social
    ("Alex likes jazz music and red wine", "communication_social"),
    ("Sarah's birthday is March 15th", "communication_social"),
    ("Gift idea for mom: new book about gardening", "communication_social"),
    
    # Shopping & Lists
    ("Grocery list: eggs, bread, milk, cheese", "shopping_lists"),
    ("Amazon wishlist: new laptop and headphones", "shopping_lists"),
    ("Need to buy new running shoes", "shopping_lists"),
    
    # Personal Life
    ("Journal entry: feeling grateful today", "personal_life"),
    ("Goal: exercise 3 times per week", "personal_life"),
    ("Dream about flying last night", "personal_life"),
    
    # Finance
    ("Monthly budget: $3000 income, $2000 expenses", "finance"),
    ("Investment idea: tech stocks", "finance"),
    ("Netflix subscription renewal date", "finance"),
    
    # Home & Lifestyle
    ("Recipe: chocolate chip cookies", "home_lifestyle"),
    ("Change AC filter every 3 months", "home_lifestyle"),
    ("Dog vaccination due next month", "home_lifestyle"),
    
    # Travel
    ("Flight to Paris on June 15th", "travel"),
    ("Places to visit in Rome: Colosseum, Vatican", "travel"),
    ("Packing checklist for Europe trip", "travel"),
    
    # Miscellaneous & Utility
    ("WiFi password: MyNetwork123", "miscellaneous"),
    ("Blood type is O positive", "miscellaneous"),
    ("Link to important document", "miscellaneous"),
]

def test_classification():
    """Test category classification"""
    llm_service = LLMService()
    
    correct = 0
    errors = []
    
    for text, expected in TEST_DATA:
        try:
            _, predicted = llm_service.prepare_text(text)
            if predicted == expected:
                correct += 1
            else:
                errors.append((text[:30] + "...", expected, predicted))
        except Exception as e:
            errors.append((text[:30] + "...", expected, f"ERROR: {str(e)}"))
    
    accuracy = (correct / len(TEST_DATA)) * 100
    
    print(f"🧪 Classification Test: {correct}/{len(TEST_DATA)} ({accuracy:.1f}%)")
    
    if errors and len(errors) <= 5:
        print("\n❌ Errors:")
        for text, expected, predicted in errors:
            print(f"  '{text}' → Expected: {expected}, Got: {predicted}")
    elif len(errors) > 5:
        print(f"\n❌ {len(errors)} errors (showing first 10):")
        for text, expected, predicted in errors[:10]:
            print(f"  '{text}' → Expected: {expected}, Got: {predicted}")
    
    return accuracy

def test_edge_cases():
    """Test tricky examples"""
    llm_service = LLMService()
    
    cases = [
        ("I need to budget for my vacation", "finance"),
        ("Meeting about budget planning", "work_productivity"), 
        ("Research on investment strategies", "study_research"),
    ]
    
    print("\n🎯 Edge Cases:")
    for text, expected in cases:
        _, predicted = llm_service.prepare_text(text)
        status = "✅" if predicted == expected else "❌"
        print(f"  {status} '{text}' → {predicted}")

if __name__ == "__main__":
    accuracy = test_classification()
    test_edge_cases()
    
    if accuracy >= 80:
        print(f"\n🟢 GOOD: {accuracy:.1f}% accuracy")
    elif accuracy >= 60:
        print(f"\n🟡 OKAY: {accuracy:.1f}% accuracy") 
    else:
        print(f"\n🔴 POOR: {accuracy:.1f}% accuracy")