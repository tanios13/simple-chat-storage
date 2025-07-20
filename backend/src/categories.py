from typing import Dict, List
from src.embeddings.base import BaseEmbeddingModel
import numpy as np

class CategoryClassifier:
    def __init__(self, embedding_model: BaseEmbeddingModel):
        """
        Initialize category classifier with an embedding model.
        
        Args:
            embedding_model: Any implementation of BaseEmbeddingModel
        """
        self.embedding_model = embedding_model
        self.categories = {
            "personal_knowledge": {
                "name": "Personal Knowledge & Memory Aids",
                "keywords": [
                    "definition of", "what is", "explain", "summary of", "book summary", 
                    "article about", "podcast notes", "quote", "lesson learned", 
                    "reflection", "learned today", "study notes", "remember that"
                ]
            },
            "time_sensitive": {
                "name": "Time-Sensitive & Reminder Notes", 
                "keywords": [
                    "reminder", "todo", "buy", "appointment", "meeting", "deadline",
                    "due date", "renew", "submit", "days till", "countdown", 
                    "worked out", "habit", "schedule", "calendar"
                ]
            },
            "work_productivity": {
                "name": "Work & Productivity",
                "keywords": [
                    "meeting notes", "project", "standup", "feedback", "code", 
                    "development", "work goal", "KPI", "performance", "team",
                    "client", "business", "presentation", "report"
                ]
            },
            "study_research": {
                "name": "Study & Research",
                "keywords": [
                    "lecture", "research", "paper", "study", "academic", "citation",
                    "flashcard", "exam", "homework", "thesis", "journal article",
                    "experiment", "hypothesis", "methodology"
                ]
            },
            "communication_social": {
                "name": "Communication & Social",
                "keywords": [
                    "person likes", "friend", "conversation", "gift idea", "birthday",
                    "anniversary", "contact", "relationship", "social", "party",
                    "wedding", "celebration", "family"
                ]
            },
            "shopping_lists": {
                "name": "Shopping & Lists",
                "keywords": [
                    "grocery", "shopping list", "buy", "wishlist", "amazon", 
                    "packing list", "items", "purchase", "store", "mall"
                ]
            },
            "personal_life": {
                "name": "Personal Life",
                "keywords": [
                    "journal", "diary", "mood", "feeling", "dream", "goal", 
                    "resolution", "grateful", "gratitude", "personal", "emotion",
                    "meditation", "therapy", "self-care"
                ]
            },
            "finance": {
                "name": "Finance",
                "keywords": [
                    "budget", "expense", "cost", "money", "subscription", "payment",
                    "investment", "savings", "bank", "credit", "debt", "tax",
                    "financial", "income", "salary"
                ]
            },
            "home_lifestyle": {
                "name": "Home & Lifestyle",
                "keywords": [
                    "recipe", "cooking", "maintenance", "repair", "home", "house",
                    "garden", "pet", "dog", "cat", "plant", "cleaning", "furniture"
                ]
            },
            "travel": {
                "name": "Travel",
                "keywords": [
                    "travel", "trip", "flight", "hotel", "visa", "passport",
                    "vacation", "destination", "restaurant", "places to visit",
                    "itinerary", "booking"
                ]
            },
            "miscellaneous": {
                "name": "Miscellaneous & Utility",
                "keywords": [
                    "link", "bookmark", "password", "wifi", "serial number",
                    "warranty", "medical", "blood type", "allergy", "license plate",
                    "settings", "backup", "utility"
                ]
            }
        }
        
        # Pre-compute embeddings for all category keywords
        self._compute_category_embeddings()
    
    def classify_text(self, text: str, n: int) -> str:
        """
        Classify text into one of the predefined categories using semantic similarity
        """
        try:
            # Get embedding for input text
            text_embedding = self.embedding_model.get_embedding(text.lower())
            
            # Calculate similarity with each category
            similarities = {}
            for category_id, category_embedding in self.category_embeddings.items():
                # Calculate cosine similarity
                similarity = self._cosine_similarity(text_embedding, category_embedding)
                similarities[category_id] = similarity
            
            if not similarities:
                raise Exception("CategoryClassifier: No category embeddings were found.")
            
            # Get top n categories
            sorted_categories = sorted(similarities.items(), key=lambda x: x[1], reverse=True)
            good_categories = [cat_id for cat_id, sim in sorted_categories]

            return good_categories[:n]
        except Exception as e:
            raise Exception(f"CategoryClassifier: Error classifying text: {str(e)}")
        

    def get_category_name(self, category_id: str) -> str:
        """
        Get human-readable category name
        """
        try:
            return self.categories[category_id]["name"]
        except KeyError:
            raise Exception(f"CategoryClassifier: Category '{category_id}' not found.")

#--------------------------------------------------HELPER FUNCTIONS--------------------------------------------------#

    def _compute_category_embeddings(self):
        """
        Pre-compute embeddings for category keywords
        """
        try:
            self.category_embeddings = {}
            
            for category_id, category_info in self.categories.items():
                # Combine all keywords for this category
                combined_text = " ".join(category_info["keywords"])
                # Get embedding for this category
                embedding = self.embedding_model.get_embedding(combined_text)
                if embedding:  # Only store if embedding was successful
                    self.category_embeddings[category_id] = embedding
                else:
                    raise Exception(f"CategoryClassifier: Failed to compute embedding for category {category_id}")
                
        except Exception as e:
            raise Exception(f"CategoryClassifier: Error computing category embeddings: {str(e)}")
        

    def _cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """
        Calculate cosine similarity between two vectors
        """
        try:
            # Convert to numpy arrays
            a = np.array(vec1)
            b = np.array(vec2)
            
            # Calculate cosine similarity
            similarity = np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
            return float(similarity)
        except Exception as e:
            raise Exception(f"CategoryClassifier: Error calculating cosine similarity: {str(e)}")