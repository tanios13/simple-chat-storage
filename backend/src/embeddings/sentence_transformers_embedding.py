from sentence_transformers import SentenceTransformer
from typing import List
from .base import BaseEmbeddingModel

class SentenceTransformersEmbedding(BaseEmbeddingModel):
    """Sentence Transformers embedding model implementation."""
    
    def __init__(self, model_name: str = 'all-MiniLM-L6-v2'):
        """
        Initialize Sentence Transformers model.
        
        Args:
            model_name: Name of the sentence transformers model
        """
        print(f"Loading Sentence Transformers model: {model_name}...")
        self.model = SentenceTransformer(model_name)
        print(f"✅ Embedding model loaded successfully! Dimension")
    
    def get_embedding(self, text: str) -> List[float]:
        """Get embedding for a single text."""
        try:
            embedding = self.model.encode(text)
            return embedding.tolist()
        except Exception as e:
            print(f"Embedding failed for text: {text[:50]}... Error: {e}")
            return []
    
    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Get embeddings for multiple texts."""
        try:
            embeddings = self.model.encode(texts)
            return [emb.tolist() for emb in embeddings]
        except Exception as e:
            print(f"Batch embedding failed. Error: {e}")
            return []
    