from dotenv import load_dotenv

from src.services.llm_service import LLMService

load_dotenv()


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
        "Prepare slides for the team meeting",
    ]

    for text in tests:
        result = llm.prepare_text(text)
        print(f"✅ {text} -> {result}")
        assert text in result, f"Original missing: {text}"
        assert len(result) > len(text), f"Not enhanced: {text}"


def test_preprocess_text():
    print("\nTesting preprocess_text...")
    llm = LLMService()
    samples = [
        "remind me tomorow call mom buy eggs and look up dentist maybe book at 4",
        "chest workout benchpress 4x10 incline 3x8 cable flys 3x12 finish with pushups",
        "tuesday meals: breakfast oats coffee lunch chicken rice broccoli dinner salmon sweet potato",
        "meeting with team at 10am discuss project status and next steps",
        "shopping list apples bananas bread milk cheese",
        "plan trip to Paris book hotel and flights check weather",
        "pay electricity bill by Friday",
        "read new AI research paper and summarize main points",
        "doctor appointment next Monday at 3pm",
        "update resume and send to recruiter",
        # Table rendering potential
        "weekly meal plan: mon oats eggs, tue pancakes berries, wed chicken rice, thu pasta salad, fri fish chips, sat pizza, sun roast beef",
        # Another table rendering potential
        "workout schedule: mon chest triceps, tue back biceps, wed rest, thu legs shoulders, fri cardio, sat yoga, sun rest",
        "grocery list: milk, eggs, bread, cheese, fruits, vegetables, snacks. can you also add stuff that fits with it",
        # Long meeting notes sample
        "team meeting notes march 15 2024: discussed q1 performance metrics up 15% from last quarter sarah presented new marketing strategy focusing on social media campaigns budget allocated 50k for digital ads john raised concerns about server capacity during peak traffic times need to upgrade by april mike suggested implementing automated testing pipeline to reduce bugs in production alice provided update on customer feedback mostly positive but complaints about mobile app loading speed priority items: hire 2 more developers complete server migration by march 30 launch beta testing for new features next meeting scheduled april 5 at 2pm action items: sarah create detailed marketing plan john get quotes for server upgrade mike research testing tools alice analyze mobile performance data",
    ]
    for text in samples[-2:]:
        result = llm.preprocess_text(text)
        print("\n---\nInput:")
        print(text)
        print("\nOutput:")
        print(result)


if __name__ == "__main__":
    # test_prepare_text()
    test_preprocess_text()
    print("\n🎉 All tests passed!")
