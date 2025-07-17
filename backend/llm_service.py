from models.huggingface_model import HuggingFaceModel
from models.openai import OpenAIModel
from typing import List

class LLMService:
    def __init__(self):
        self.model = OpenAIModel()
    
    def prepare_text(self, text: str) -> str:
        """
        Prepare text to store it in the vector database.
        """
        prompt = f"Prepare the user text for better search in vector database: {text}"    

        enhanced = self.model.generate(prompt, max_length=100)

        return enhanced if enhanced else text
        
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding using Hugging Face model.
        """
        return self.model.get_embedding(text)
    
    def format_results(self, query: str, results: List[str]) -> str:
        """
        Format results using Hugging Face model.
        """
        if not results:
            return "No relevant information found."
        
        # Combine results
        all_results = "\n".join(results)
        
        # Create prompt for answering
        prompt = f"The user wants {query}. Return only the relevant information from these or none: {all_results}"

        response = self.model.generate(prompt, max_length=150)

        return response if response else results[0]