from abc import ABC, abstractmethod

class BaseTextModel(ABC):
    """Abstract base class for text generation models."""
    
    @abstractmethod
    def generate(self, system_prompt: str, user_prompt: str, max_length: int = 200) -> str:
        """
        Generate text based on system and user prompts.
        
        Args:
            system_prompt: System/instruction prompt
            user_prompt: User input prompt
            max_length: Maximum length of generated text
            
        Returns:
            Generated text response
        """
        pass
    
    @property
    @abstractmethod
    def model_name(self) -> str:
        """Return the model name/identifier."""
        pass