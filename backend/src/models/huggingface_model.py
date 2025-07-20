from transformers import pipeline
from typing import Optional
from .base import BaseTextModel

class HuggingFaceModel(BaseTextModel):
    """Hugging Face text generation model implementation."""
    
    def __init__(self, model_name: str = "google/flan-t5-small"):
        """
        Initialize Hugging Face text generation model.
        
        Args:
            model_name: Name of the Hugging Face model
        """
        print(f"Loading Hugging Face text generation model: {model_name}...")
        
        # Load text generation model (small, CPU-friendly)
        self.text_generator = pipeline(
            "text2text-generation",
            model=model_name,
            device=-1  # Use CPU
        )
        
        self._model_name = model_name
        print(f"✅ Text generation model loaded successfully!")
    
    def generate(self, system_prompt: str, user_prompt: str, max_length: int = 200) -> str:
        """
        Generate text using FLAN-T5.
        
        Args:
            system_prompt: System instructions
            user_prompt: User input
            max_length: Maximum length of response
        """
        try:
            # Combine system and user prompts for T5
            combined_prompt = f"{system_prompt}\n\n{user_prompt}"
            
            result = self.text_generator(
                combined_prompt,
                max_length=max_length,
                num_return_sequences=1,
                do_sample=True,
                temperature=0.7
            )
            return result[0]['generated_text']
        except Exception as e:
            print(f"Text generation failed: {e}")
            return ""
    
    @property
    def model_name(self) -> str:
        return self._model_name