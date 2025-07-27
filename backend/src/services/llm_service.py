from src.models.open_router import OpenRouterModel
from src.models.huggingface import HuggingFaceModel
from src.models.gguf import GGUFModel
from src.models.openai import OpenAIModel
from dotenv import load_dotenv

load_dotenv()

class LLMService:
    def __init__(self):
        self.text_model = GGUFModel()

    
    def prepare_text(self, text: str) -> str:
        """
        Prepare text to store it in the vector database
        """
        system_prompt = """
        You are a memory tagging assistant. A user gives you a short note.  
        Your job is to **attach question labels** that someone might naturally ask to find that note later.

        Rules:
        1. Repeat the original note exactly.
        2. Then add only natural questions a user might ask to recall it.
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
        