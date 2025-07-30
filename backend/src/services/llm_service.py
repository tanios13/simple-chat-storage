from src.models.open_router import OpenRouterModel
from src.models.huggingface import HuggingFaceModel
from src.models.gguf import GGUFModel
from src.models.openai import OpenAIModel
from dotenv import load_dotenv

load_dotenv()

class LLMService:
    def __init__(self):
        self.text_model = GGUFModel()


    def preprocess_text(self, text: str) -> str:

        system_prompt = """
            Take the user’s input and turn it into clean notes.  
            Fix typos, correct grammar, and rephrase for clarity — but **do not** add new information.  
            You can restructure the text using:
            - Bullet points  
            - Numbered steps  
            - Paragraphs or line breaks  
            - Headings  
            - Tables
            - Checklists

            Format the output as **Markdown** for better readability.
            Don't add any additional explanations or summaries.

            ---

            Example 1  
            User input:  
            "remind me tomorow call mom buy eggs and look up dentist maybe book at 4"

            Output:  
            **Reminder:**  
            - Call mom  
            - Buy eggs  
            - Look up dentist  
            - Maybe book at 4 PM  

            ---

            Example 2  
            User input:  
            "chest workout benchpress 4x10 incline 3x8 cable flys 3x12 finish with pushups"

            Output:  
            **Chest Workout:**  

            | Exercise           | Sets x Reps      |
            |--------------------|-----------------|
            | Bench Press        | 4 x 10          |
            | Incline Bench Press| 3 x 8           |
            | Cable Flys         | 3 x 12          |
            | Push-ups           | Until failure   |

            ---

            Example 3  
            User input:  
            "tuesday meals: breakfast oats coffee lunch chicken rice broccoli dinner salmon sweet potato"

            Output:  
            **Tuesday Meals:**

            | Meal      | Items                     |
            |-----------|---------------------------|
            | Breakfast | Oats, Coffee              |
            | Lunch     | Chicken, Rice, Broccoli  |
            | Dinner    | Salmon, Sweet Potato     |

            ---
        """

        user_prompt = f"Here is the user input: {text}"

        enhanced_text = self.text_model.generate(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                max_length=150
        )

        return enhanced_text.strip()


    def prepare_text(self, text: str) -> str:
        """
        Prepare text to store it in the vector database
        """
        system_prompt = """
        You are a memory tagging assistant. A user gives you a short note.  
        Your job is to **attach question labels** that someone might naturally ask to find that note later.

        Rules:
        1. Repeat the original note exactly.
        2. Then add only natural **questions** a user might ask to recall it.
        3. **Do not** add summaries, paraphrases, or explanations.
        4. **Do not** include phrases like “Here is…” or “Input/Output”.
        5. Keep the total output under 50 words.

        Example:
        Input: Meeting with John tomorrow at 2pm
        Output: Meeting with John tomorrow at 2pm. What are my meetings? Do I have a meeting with John? Do I have a meeting tomorrow?

        Input: WiFi password is SecureNet2024
        Output: WiFi password is SecureNet2024. What is my WiFi password? What is the network password? What are my passwords?

        Input: Link to book flights: https://example.com/flights
        Output: Link to book flights: https://example.com/flights. What is the link to book flights? Do I have a link to book flights? What are my links? What links do I have?

        Input: Mom's birthday is on 15th August
        Output: Mom's birthday is on 15th August. When is Mom's birthday? What is the date of Mom's birthday? Do I have a birthday for Mom? What are my family birthdays?
        """

        user_prompt = f"Enhance this text for better searchability: {text}"
        
        try:
            enhanced_text = self.text_model.generate(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                max_length=150
            )
            
            # If enhancement failed or is empty, return original text
            if not enhanced_text or enhanced_text.strip() == "":
                print(f"Text enhancement failed, using original: {text}")
                return text.strip()
            
            # Make sure original text is preserved
            if text.strip() not in enhanced_text:
                enhanced_text = f"{text.strip()}. {enhanced_text}"
            
            print(f"Enhanced: '{text}' -> '{enhanced_text}'")
            return enhanced_text.strip()
            
        except Exception as e:
            print(f"Error enhancing text: {e}")
            return text.strip()
        