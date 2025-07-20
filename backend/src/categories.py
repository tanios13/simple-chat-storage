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
                "name": "Personal Knowledge",
                "keywords": [
                    "definition of", "what is", "explain", "summary of", "quote", 
                    "lesson learned", "reflection", "learned today", "insight", 
                    "fun fact", "remember that"
                ]
            },
            "time_sensitive": {
                "name": "Time-Sensitive Tasks", 
                "keywords": [
                    "reminder", "todo", "due", "appointment", "deadline",
                    "submit", "renew", "days till", "countdown", 
                    "habit", "task", "set alarm", "reschedule"
                ]
            },
            "work_productivity": {
                "name": "Work & Productivity",
                "keywords": [
                    "standup", "project", "task list", "feedback", "code", 
                    "development", "KPI", "performance", "team", "client", 
                    "presentation", "work goal", "work report"
                ]
            },
            "study_research": {
                "name": "Study & Research",
                "keywords": [
                    "lecture", "research", "paper", "academic", "citation",
                    "flashcard", "exam", "homework", "thesis", "study group",
                    "methodology", "experiment", "journal article"
                ]
            },
            "communication_social": {
                "name": "Communication & Social",
                "keywords": [
                    "friend", "conversation", "gift idea", "birthday",
                    "anniversary", "contact", "relationship", "family", "social event",
                    "celebration", "party", "call", "text"
                ]
            },
            "shopping_lists": {
                "name": "Shopping & Lists",
                "keywords": [
                    "grocery list", "shopping list", "wishlist", "buy from", 
                    "order", "purchase", "store list", "to buy", "pack list",
                    "cart", "mall"
                ]
            },
            "personal_life": {
                "name": "Personal Life",
                "keywords": [
                    "journal", "diary", "mood", "emotion", "feeling", "dream", 
                    "goal", "resolution", "self-care", "therapy", "mental health",
                    "reflection", "grateful", "habit tracker"
                ]
            },
            "finance": {
                "name": "Finance",
                "keywords": [
                    "budget", "expenses", "money", "subscription", "payment",
                    "investment", "savings", "debt", "income", "tax",
                    "bank", "salary", "credit card", "invoice"
                ]
            },
            "home_lifestyle": {
                "name": "Home & Lifestyle",
                "keywords": [
                    "recipe", "cooking", "maintenance", "cleaning", "repair",
                    "furniture", "home", "house", "garden", "pet care", "plant"
                ]
            },
            "travel": {
                "name": "Travel",
                "keywords": [
                    "flight", "trip", "hotel", "itinerary", "vacation", 
                    "visa", "passport", "travel plan", "destination", "packing",
                    "places to visit", "restaurant"
                ]
            },
            "miscellaneous": {
                "name": "Miscellaneous",
                "keywords": [
                    "wifi", "password", "link", "license", "serial number", 
                    "settings", "warranty", "backup", "utility", "blood type", 
                    "medical info", "allergy", "ID number"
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