from transformers import pipeline
from sentence_transformers import SentenceTransformer
from typing import List

class HuggingFaceModel:
    def __init__(self):
        """
        Initialize Hugging Face models for text embedding and generation.
        """
        print("Loading Hugging Face models...")
        
        # Load embedding model (lightweight, good for CPU)
        self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Load text generation model (small, CPU-friendly)
        self.text_generator = pipeline(
            "text2text-generation",
            model="google/flan-t5-small",
            device=-1  # Use CPU
        )
        
        print("✅ Models loaded successfully!")
    
    def get_embedding(self, text: str) -> List[float]:
        """
        Get text embedding using sentence-transformers.
        """
        try:
            embedding = self.embedding_model.encode(text)
            return embedding.tolist()
        except Exception as e:
            print(f"Embedding failed: {e}")
            return []
    
    def generate(self, prompt: str, max_length: int = 200) -> str:
        """
        Generate text using FLAN-T5.
        """
        try:
            result = self.text_generator(
                prompt,
                max_length=max_length,
                num_return_sequences=1
            )
            return result[0]['generated_text']
        except Exception as e:
            print(f"Text generation failed: {e}")
            return ""
    
