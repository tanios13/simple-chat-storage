from src.models.huggingface_model import HuggingFaceModel
from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
from src.embeddings.openai_embedding import OpenAIEmbedding
from src.models.openai_model import OpenAIModel

from src.categories import CategoryClassifier
from typing import List

class LLMService:
    def __init__(self):
        self.model = HuggingFaceModel()
        self.embedding_model = SentenceTransformersEmbedding()
        self.category_classifier = CategoryClassifier(self.embedding_model)

    
    def prepare_text(self, text: str) -> tuple:
        """
        Prepare text to store it in the vector database.
        """
        category_id = self.category_classifier.classify_text(text)
        prepared_text = text.strip()
        return prepared_text, category_id
        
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
        
        # Combine results
        all_results = "\n".join(results)
        
        # Create prompt for answering
        system_prompt = """
        You are a helpful memory assistant. The user has previously stored personal information.

        Given a query and a list of stored data, find and return ALL relevant entries that relate to the query. Undersand what the user need and what makes sense to return.

        Rules:
        1. Return relevant entries exactly as they appear in the data
        2. Include entries that are conceptually related to the query
        3. If multiple entries exist on the same topic, return all of them
        4. Only return "None" if absolutely nothing in the data relates to the query
        5. Do not modify, summarize, or combine the entries - return them as-is

        Examples:

        1. User query: "what is my favorite website"
        Data:
        - Favorite website: Google (google.com)
        - Link for booking dinner: thefork
        - website book plane
        - dinner Tuesday 7pm
        → Output: "Favorite website: Google (google.com)"

        2. User query: "What is my password for the bank?"
        Data:
        - Bank password: my_secure_password
        - Email password: my_email_password
        - Fav restaurant: The password
        → Output: "Bank password: my_secure_password"

        3. User query: "How do I cook my lasagna?"
        Data:
        - Lasagna recipe: 1. Layer noodles 2. Sauce 3. cheese, and bake at 350F for 45 minutes
        - Favorite italian restaurant: The Grille
        → Output: "Lasagna recipe: 1. Layer noodles 2. Sauce 3. cheese, and bake at 350F for 45 minutes"

        Be generous but not too much in what you consider "relevant" - err on the side of including rather than excluding.
        """

        prompt = (
            f"User query: {query}\n\n"
            f"Data:\n{all_results}\n\n"
            f"Return relevant entries from the data above, or 'None' if nothing relates to the query."
        )

        print(prompt)

        response = self.model.generate(system_prompt, prompt, max_length=150)


        return response if response else results[0]