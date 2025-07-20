from src.llm_service import LLMService
from src.vector_service import VectorService
import uuid
from dotenv import load_dotenv

load_dotenv()

# Test data: (text, expected_category)
TEST_DATA = [
    # Personal Knowledge & Memory Aids
    ("What is blockchain technology?", "personal_knowledge"),
    ("Definition of machine learning", "personal_knowledge"),
    ("Summary of the book 1984", "personal_knowledge"),
    ("Quote: The only way to do great work is to love what you do", "personal_knowledge"),
    ("Explain quantum physics", "personal_knowledge"),
    ("Book summary of Harry Potter", "personal_knowledge"),
    
    # Time-Sensitive & Reminder Notes
    ("Buy milk from the grocery store", "time_sensitive"),
    ("Dentist appointment at 3pm Friday", "time_sensitive"),
    ("Submit tax forms by April 15", "time_sensitive"),
    ("Worked out today at gym", "time_sensitive"),
    ("Meeting tomorrow at 9am", "time_sensitive"),
    ("Reminder to call mom", "time_sensitive"),
    
    # Work & Productivity
    ("Meeting notes from standup today", "work_productivity"),
    ("Project idea for new mobile app", "work_productivity"),
    ("Code snippet for API authentication", "work_productivity"),
    ("Q3 sales goals need to increase by 15%", "work_productivity"),
    ("Client feedback on presentation", "work_productivity"),
    ("Team building event next week", "work_productivity"),
    
    # Study & Research
    ("Lecture notes from Computer Science 101", "study_research"),
    ("Research paper summary on climate change", "study_research"),
    ("Flashcard: Capital of France is Paris", "study_research"),
    ("Academic journal about AI", "study_research"),
    ("Homework assignment due Monday", "study_research"),
    
    # Communication & Social
    ("Alex likes jazz music and red wine", "communication_social"),
    ("Sarah's birthday is March 15th", "communication_social"),
    ("Gift idea for mom: new book about gardening", "communication_social"),
    ("John's phone number is 555-1234", "communication_social"),
    ("Anniversary dinner with spouse", "communication_social"),
    
    # Shopping & Lists
    ("Grocery list: eggs, bread, milk, cheese", "shopping_lists"),
    ("Amazon wishlist: new laptop and headphones", "shopping_lists"),
    ("Need to buy new running shoes", "shopping_lists"),
    ("Shopping for Christmas gifts", "shopping_lists"),
    
    # Personal Life
    ("Journal entry: feeling grateful today", "personal_life"),
    ("Goal: exercise 3 times per week", "personal_life"),
    ("Dream about flying last night", "personal_life"),
    ("Meditation session was peaceful", "personal_life"),
    
    # Finance
    ("Monthly budget: $3000 income, $2000 expenses", "finance"),
    ("Investment idea: tech stocks", "finance"),
    ("Netflix subscription renewal date", "finance"),
    ("Stock market analysis notes", "finance"),
    
    # Home & Lifestyle
    ("Recipe: chocolate chip cookies", "home_lifestyle"),
    ("Change AC filter every 3 months", "home_lifestyle"),
    ("Dog vaccination due next month", "home_lifestyle"),
    ("Garden planting schedule", "home_lifestyle"),
    
    # Travel
    ("Flight to Paris on June 15th", "travel"),
    ("Places to visit in Rome: Colosseum, Vatican", "travel"),
    ("Packing checklist for Europe trip", "travel"),
    ("Hotel booking confirmation", "travel"),
    
    # Miscellaneous & Utility
    ("WiFi password: MyNetwork123", "miscellaneous"),
    ("Blood type is O positive", "miscellaneous"),
    ("Link to important document", "miscellaneous"),
    ("Serial number of laptop", "miscellaneous"),
]


def test_top_n_classification():
    """Test top-N category classification accuracy"""
    llm_service = LLMService()
    
    print("🧪 Top-N Classification Test:")
    
    top1_correct = 0
    top2_correct = 0
    top3_correct = 0
    errors = {"top1": [], "top2": [], "top3": []}  # Track errors by expected category

    for text, expected in TEST_DATA:
        try:
            # Get top 3 categories with scores
            _, top3_categories = llm_service.prepare_text(text, n=3)
            
            if not top3_categories:
                raise Exception("test_top_n_classification: No categories returned")
            
            # Extract just the category IDs
            top1_category = top3_categories[0]
            top2_categories = top3_categories[:2]
            
            # Check results
            if top1_category == expected:
                top1_correct += 1
                top2_correct += 1
                top3_correct += 1
            elif expected in top2_categories:  # top-2
                errors["top1"].append((text[:40] + "...", expected, top1_category))
                top2_correct += 1
                top3_correct += 1
            elif expected in top3_categories:  # top-3
                errors["top1"].append((text[:40] + "...", expected, top1_category))
                errors["top2"].append((text[:40] + "...", expected, top2_categories))
                top3_correct += 1
            else:
                errors["top1"].append((text[:40] + "...", expected, top1_category))
                errors["top2"].append((text[:40] + "...", expected, top2_categories))
                errors["top3"].append((text[:40] + "...", expected, top3_categories))

        except Exception as e:
            raise Exception(f"test_top_n_classification: No categories returned. {e}")

    
    total = len(TEST_DATA)
    top1_accuracy = (top1_correct / total) * 100
    top2_accuracy = (top2_correct / total) * 100
    top3_accuracy = (top3_correct / total) * 100
    
    print(f"📈 Top-1 Accuracy: {top1_correct}/{total} ({top1_accuracy:.1f}%)")
    print(f"📈 Top-2 Accuracy: {top2_correct}/{total} ({top2_accuracy:.1f}%)")
    print(f"📈 Top-3 Accuracy: {top3_correct}/{total} ({top3_accuracy:.1f}%)")
    
    # Print errors by category
    for level, error_list in errors.items():
        if error_list:
            print(f"\n❌ Top 3 errors in {level.upper()}:")
            for text, expected, got in error_list[:3]:
                print(f"  - Text: {text}, Expected: {expected}, Got: {got}")
    
    return top1_accuracy, top2_accuracy, top3_accuracy

def test_retrieval_accuracy():
    """Test if correct information is retrieved when searching with limit=1"""
    print("\n🔍 Retrieval Accuracy Test:")
    
    llm_service = LLMService()
    vector_service = VectorService()
    
    test_scenarios = [
        {
            "target": "My favorite restaurant is The Blue Whale on 5th Street",
            "query": "What is my favorite restaurant?",
            "distractors": [
                "I went to McDonald's yesterday",
                "Pizza place was closed",
                "The coffee shop has good wifi",
                "Restaurant reservation for Tuesday",
                "Food delivery was late",
                "Grocery shopping list",
                "Cooking dinner tonight",
                "Italian food is delicious",
                "Lunch meeting at cafe",
                "Birthday dinner plans"
            ]
        },
        {
            "target": "WiFi password is SecureNet2024",
            "query": "What is the WiFi password?",
            "distractors": [
                "Router needs to be reset",
                "Internet speed is slow",
                "Network settings updated",
                "Bluetooth connection failed",
                "Phone charger location",
                "Computer backup completed",
                "Software update available",
                "Email password changed",
                "Security camera offline",
                "Smart TV not connecting"
            ]
        },
        {
            "target": "John's birthday is March 15th, he likes jazz music",
            "query": "When is John's birthday?",
            "distractors": [
                "Sarah's anniversary is in June", 
                "Mom's birthday gift ideas",
                "Wedding invitation received",
                "Concert tickets purchased",
                "Music festival this weekend",
                "Party planning checklist",
                "Graduation ceremony date",
                "Holiday vacation plans",
                "Work meeting scheduled",
                "Doctor appointment booked"
            ]
        },
        {
            "target": "Car insurance policy number is ABC123456",
            "query": "What is my car insurance policy number?",
            "distractors": [
                "Health insurance claim submitted",
                "Home insurance renewal due",
                "Car maintenance schedule",
                "Vehicle registration expires",
                "Parking permit obtained",
                "Gas station receipt",
                "Traffic ticket paid",
                "Auto repair estimate",
                "Taxi ride receipt",
                "Bus pass purchased"
            ]
        },
        {
            "target": "Meeting with client tomorrow at 2pm in conference room B",
            "query": "When is my client meeting?",
            "distractors": [
                "Team standup at 9am daily",
                "Lunch break at noon",
                "Doctor appointment next week",
                "Gym session after work",
                "Coffee with friend Saturday",
                "Presentation preparation needed",
                "Email response pending",
                "Project deadline Friday",
                "Training session online",
                "Conference call rescheduled"
            ]
        }
    ]
    
    correct_retrievals = 0
    total_tests = len(test_scenarios)
    
    for i, scenario in enumerate(test_scenarios):
        try:
            # Store target - using top category only for storage
            target_prepared, target_categories = llm_service.prepare_text(scenario['target'], n=1)
            target_category = target_categories[0][0] if target_categories else "miscellaneous"
            target_embedding = llm_service.get_embedding(target_prepared)
            vector_service.store(target_prepared, target_embedding, target_category)
            
            # Store distractors
            for distractor in scenario['distractors']:
                dist_prepared, dist_categories = llm_service.prepare_text(distractor, n=1)
                dist_category = dist_categories[0][0] if dist_categories else "miscellaneous"
                dist_embedding = llm_service.get_embedding(dist_prepared)
                vector_service.store(dist_prepared, dist_embedding, dist_category)
            
            # Search with limit=1 - using top category for search
            query_prepared, query_categories = llm_service.prepare_text(scenario['query'], n=1)
            query_category = query_categories[0][0] if query_categories else "miscellaneous"
            query_embedding = llm_service.get_embedding(query_prepared)
            results = vector_service.search(query_embedding, query_category, limit=1)
            
            # Check if top result is correct
            if results and len(results) > 0:
                top_result = results[0]['content']
                if top_result == target_prepared:
                    correct_retrievals += 1
            
        except Exception as e:
            pass  # Silent fail for cleaner output
    
    retrieval_accuracy = (correct_retrievals / total_tests) * 100
    print(f"📊 Retrieval Accuracy: {correct_retrievals}/{total_tests} ({retrieval_accuracy:.1f}%)")
    
    return retrieval_accuracy


def run_comprehensive_tests():
    """Run all tests and provide summary"""
    print("🚀 Running Comprehensive LLM Service Tests\n")
    
    # Test 1: Top-N classification
    top1_acc, top2_acc, top3_acc = test_top_n_classification()
    
    # Test 2: Retrieval accuracy
    #retrieval_acc = test_retrieval_accuracy()
    
    
    # Summary
    print("\n" + "=" * 50)
    print("📋 TEST SUMMARY")
    print("=" * 50)
    
    print(f"🎯 Top-1 Classification: {top1_acc:.1f}%")
    print(f"🎯 Top-2 Classification: {top2_acc:.1f}%") 
    print(f"🎯 Top-3 Classification: {top3_acc:.1f}%")
    
    return {
        'top1_accuracy': top1_acc,
        'top2_accuracy': top2_acc,
        'top3_accuracy': top3_acc
    }

if __name__ == "__main__":
    results = run_comprehensive_tests()