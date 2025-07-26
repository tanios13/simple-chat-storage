from abc import ABC, abstractmethod
from typing import List

class BaseEmbeddingModel(ABC):
    """Abstract base class for embedding models."""
    
    @abstractmethod
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding.
        
        Args:
            text: Input text to embed
            
        Returns:
            List of float values representing the embedding
        """
        pass
    
    @abstractmethod
    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """
        Get embeddings for multiple texts.
        
        Args:
            texts: List of input texts to embed
            
        Returns:
            List of embeddings, each embedding is a list of floats
        """
        pass