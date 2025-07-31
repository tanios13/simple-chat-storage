import logging
from typing import List

from sentence_transformers import SentenceTransformer

from .base import BaseEmbeddingModel

# Get a logger instance
logger = logging.getLogger(__name__)


class SentenceTransformersEmbedding(BaseEmbeddingModel):
    """Sentence Transformers embedding model implementation."""

    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        """
        Initialize Sentence Transformers model.

        Args:
            model_name: Name of the sentence transformers model
        """
        logger.info(f"Loading Sentence Transformers model: {model_name}...")
        try:
            self.model = SentenceTransformer(model_name)
            logger.info("✅ Embedding model loaded successfully!")
        except Exception:
            logger.exception(
                f"Failed to load Sentence Transformers model: {model_name}"
            )
            raise

    def get_embedding(self, text: str) -> List[float]:
        """Get embedding for a single text."""
        try:
            embedding = self.model.encode(text)
            return embedding.tolist()
        except Exception:
            logger.exception(f"Embedding failed for text: {text[:50]}...")
            raise

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Get embeddings for multiple texts."""
        try:
            embeddings = self.model.encode(texts)
            return [emb.tolist() for emb in embeddings]
        except Exception:
            logger.exception("Batch embedding failed.")
            raise
