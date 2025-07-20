from models.huggingface_model import HuggingFaceModel
from models.openai import OpenAIModel
from typing import List

class LLMService:
    def __init__(self):
        self.model = HuggingFaceModel()
    
    def prepare_text(self, text: str) -> str:
        """
        Prepare text to store it in the vector database.
        """
        system_prompt = """
        You are a storage assistant. Your task is to take raw user input and rephrase it clearly and concisely for better search in a vector database.

        Do not summarize or omit information. Just rewrite it in a clean, structured format that captures the intent.

        Examples:


        1. User says: "There's a restaurant called X I really like"
        → Store as: Liked Restaurant: User likes X

        2. User says: "Dentist appointment at 3pm on Friday"
        → Store as: Dentist Appointment: Dentist at 3pm on Friday

        3. User says: "Link to book dinner at The Grille is thegrille.com/reserve"
        → Store as: Food Booking Link: Book dinner at The Grille — thegrille.com/reserve

        4. User says: "A good restaurant for Italian food is trattoria"
        → Store as: Liked Italian Restaurant: trattoria

        Always return a single and descriptive line for storage.
        """

        #enhanced = self.model.generate(system_prompt, text, max_length=100)

        #return enhanced if enhanced else text
        return text
        
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding using Hugging Face model.
        """
        return self.model.get_embedding(text)
    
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