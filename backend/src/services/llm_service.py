from src.models.huggingface_model import HuggingFaceModel
from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
from src.embeddings.openai_embedding import OpenAIEmbedding
from src.models.openai_model import OpenAIModel

from typing import List, Tuple

class LLMService:
    def __init__(self):
        #self.model = HuggingFaceModel()
        self.embedding_model = SentenceTransformersEmbedding()

    
    def prepare_text(self, text: str) -> str:
        """
        Prepare text to store it in the vector database
        """
        prepared_text = text.strip()
        return prepared_text
        
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding using Hugging Face model.
        """
        return self.embedding_model.get_embedding(text)
    
    def format_results(self, query: str, results: List[str]) -> List[str]:
        """
        Format results using Hugging Face model.
        """
        if not results:
            return "No relevant information found."
        
        return results