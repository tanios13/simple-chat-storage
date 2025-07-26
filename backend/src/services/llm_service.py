from src.models.huggingface_model import HuggingFaceModel
#from src.models.gguf_model import GGUFModel
from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
from src.models.open_router_model import OpenRouterModel

from typing import List, Tuple

from dotenv import load_dotenv
load_dotenv()

class LLMService:
    def __init__(self):
        self.text_model = OpenRouterModel()
        self.embedding_model = SentenceTransformersEmbedding()

    
    def prepare_text(self, text: str) -> str:
        """
        Prepare text to store it in the vector database
        """
        system_prompt = """You are a text enhancement assistant. Your job is to take the input text and return ONLY the enhanced version with additional keywords and context.

        Rules:
        1. Keep the original text at the beginning
        2. Add relevant keywords, synonyms, and search terms after it
        3. Do NOT explain what you did
        4. Do NOT add "Here's the enhanced text" or similar phrases
        5. Keep it under 50 words total
        6. Just return the enhanced text directly

        Example:
        Input: "Meeting with John tomorrow at 2pm"
        Output: "Meeting with John tomorrow at 2pm. Business meeting, appointment, schedule, calendar event, 2:00 PM, afternoon meeting, work meeting, John appointment"

        Input: "WiFi password is SecureNet2024"  
        Output: "WiFi password is SecureNet2024. Network password, internet access, wireless connection, home network, router password, network security, wifi credentials"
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
        
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding using Hugging Face model.
        """
        return self.embedding_model.get_embedding(text)
    
    def format_results(self, query: str, results: List[str]) -> str:
        """
        Format results using Hugging Face model.
        """
        if not results:
            return "No relevant information found."
        
        
        
        context = "\n".join(results)
        
        system_prompt = """You are a helpful assistant that answers questions using only the provided search results.

Your task is to:
1. Look at the search results and find information that answers the user's question.
2. If the question asks for reminders, list all entries that include the word "reminder:" or "remind".
3. Do NOT infer extra meaning or details.
4. If no relevant information is found, respond with exactly "No relevant information found."

Rules:
- Use ONLY the information from the search results.
- Recognize reminders by these patterns: lines starting with "reminder:", "remind", or similar.
- Do NOT guess or explain — just list what's present.
- Be clear, brief, and direct.
- Never invent or infer anything not in the results.

Examples:

Query: What are my reminders?
Search Results:
reminder: go to school
remind get water
appointment doctor on sunday
Answer: You have reminders to go to school and get water.

Query: Any reminders?
Search Results:
appointment doctor on sunday
Answer: No relevant information found.

Query: Do I have anything saved?
Search Results:
remind charge phone
reminder: send email
Answer: You have reminders to charge phone and send email.
"""

        user_prompt = f"""Question: {query}

Search Results:
{context}

Please answer the question using the information from the search results above. Provide a complete answer."""

        try:
            answer = self.text_model.generate(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                max_length=200
            )
            
            # Clean up the answer
            answer = answer.strip()
            
            # If LLM failed to generate, return no info found
            if not answer:
                return "No relevant information found."
            
            # If the answer indicates no information was found, standardize the response
            no_info_indicators = [
                "no relevant information",
                "no information found", 
                "cannot find",
                "don't have information",
                "no data found",
                "not found in the results"
            ]
            
            if any(indicator in answer.lower() for indicator in no_info_indicators):
                return "No relevant information found."
            
            return answer
            
        except Exception as e:
            print(f"Error formatting results: {e}")
            return "No relevant information found."
