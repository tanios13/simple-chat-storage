import openai
import os
from .base import BaseTextModel


class OpenAIModel(BaseTextModel):
    """OpenAI text generation model implementation."""
    
    def __init__(self, model_name: str = "gpt-3.5-turbo"):
        """
        Initialize OpenAI text generation model.
        
        Args:
            model_name: OpenAI model name
        """
        print(f"Loading OpenAI text generation model: {model_name}...")
        
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self._model_name = model_name
        
        print(f"✅ OpenAI model initialized successfully!")
    
    def generate(self, system_prompt: str, user_prompt: str, max_length: int = 100) -> str:
        """
        Generate text using OpenAI's chat completion.
        
        Args:
            system_prompt: System instructions
            user_prompt: User input
            max_length: Maximum tokens in response
        """
        try:
            response = self.client.chat.completions.create(
                model=self._model_name,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                max_tokens=max_length,
                temperature=0.7
            )
            
            return response.choices[0].message.content
        except Exception as e:
            print(f"OpenAI text generation failed: {e}")
            return ""
    
    @property
    def model_name(self) -> str:
        return self._model_name