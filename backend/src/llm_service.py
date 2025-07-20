from src.models.huggingface_model import HuggingFaceModel
from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
from src.embeddings.openai_embedding import OpenAIEmbedding
from src.models.openai_model import OpenAIModel

from src.categories import CategoryClassifier
from typing import List, Tuple

class LLMService:
    def __init__(self):
        self.model = HuggingFaceModel()
        self.embedding_model = SentenceTransformersEmbedding()
        self.category_classifier = CategoryClassifier(self.embedding_model)

    
    def prepare_text(self, text: str, n: int = 2) -> Tuple[str, List[Tuple[str, float]]]:
        """
        Prepare text to store it in the vector database (#TODO: add rephrasing or correcting typos).
        Now returns top n categories with their similarity scores.
        
        Returns:
            Tuple of (prepared_text, list_of_category_tuples)
            where each category tuple is (category_id, similarity_score)
        """
        top_categories = self.category_classifier.classify_text(text, n=n)
        prepared_text = text.strip()
        return prepared_text, top_categories
        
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