from typing import Dict, List
from sentence_transformers import SentenceTransformer
import numpy as np

class CategoryClassifier:
    def __init__(self, embedding_model: SentenceTransformer):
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
    
    def _compute_category_embeddings(self):
        """Pre-compute embeddings for category keywords"""
        self.category_embeddings = {}
        
        for category_id, category_info in self.categories.items():
            # Combine all keywords for this category
            combined_text = " ".join(category_info["keywords"])
            # Get embedding for this category
            embedding = self.embedding_model.encode(combined_text)
            self.category_embeddings[category_id] = embedding
    
    def classify_text(self, text: str) -> str:
        """
        Classify text into one of the predefined categories using semantic similarity
        """
        # Get embedding for input text
        text_embedding = self.embedding_model.encode(text.lower())
        
        # Calculate similarity with each category
        similarities = {}
        for category_id, category_embedding in self.category_embeddings.items():
            # Calculate cosine similarity
            similarity = np.dot(text_embedding, category_embedding) / (
                np.linalg.norm(text_embedding) * np.linalg.norm(category_embedding)
            )
            similarities[category_id] = similarity
        
        # Return category with highest similarity
        best_category = max(similarities, key=similarities.get)
        
        # If similarity is too low, default to miscellaneous
        if similarities[best_category] < 0.3:
            return "miscellaneous"
        
        return best_category
    
    def get_category_name(self, category_id: str) -> str:
        """Get human-readable category name"""
        return self.categories.get(category_id, {}).get("name", "Miscellaneous")
    
    def get_all_categories(self) -> Dict[str, str]:
        """Get all categories as id -> name mapping"""
        return {cat_id: cat_info["name"] for cat_id, cat_info in self.categories.items()}