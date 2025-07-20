import openai
import os
from typing import List
from .base import BaseEmbeddingModel

class OpenAIEmbedding(BaseEmbeddingModel):
    """OpenAI embedding model implementation."""
    
    def __init__(self, model_name: str = "text-embedding-3-small"):
        """
        Initialize OpenAI embedding model.
        
        Args:
            model_name: OpenAI embedding model name
        """
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        
        print(f"✅ OpenAI embedding model initialized: {model_name}")
    
    def get_embedding(self, text: str) -> List[float]:
        """Get embedding for a single text."""
        try:
            response = self.client.embeddings.create(
                input=text,
                model=self._model_name
            )
            return response.data[0].embedding
        except Exception as e:
            print(f"OpenAI embedding failed for text: {text[:50]}... Error: {e}")
            return []
    
    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Get embeddings for multiple texts."""
        try:
            response = self.client.embeddings.create(
                input=texts,
                model=self._model_name
            )
            return [data.embedding for data in response.data]
        except Exception as e:
            print(f"OpenAI batch embedding failed. Error: {e}")
            return []
