import openai
import os

from sentence_transformers import SentenceTransformer
from typing import List

class OpenAIModel:
    def __init__(self):
        """
        Initialize Hugging Face models for text embedding and generation.
        """
        print("Loading OpenAI models...")
        
        # Load embedding model (lightweight, good for CPU)
        self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load text generation model (small, CPU-friendly)
        self.text_generator = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

        print("✅ Models loaded successfully!")
    
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding using sentence-transformers.
        """
        try:
            embedding = self.embedding_model.encode(text)
            return embedding.tolist()
        except Exception as e:
            print(f"Embedding failed: {e}")
            return []
    
    def generate(self, system_prompt: str, prompt: str, max_length: int=100) -> str:
        """
        Generate text using FLAN-T5.
        """
        try:
            client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt},
                ],
                max_tokens=max_length,
            )

            return response.choices[0].message.content
        except Exception as e:
            print(f"Text generation failed: {e}")
            return ""
    