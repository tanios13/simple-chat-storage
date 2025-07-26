from transformers import pipeline
from typing import Optional
from .base import BaseTextModel

class HuggingFaceModel(BaseTextModel):
    """Hugging Face text generation model implementation."""
    
    def __init__(self, model_name: str = "meta-llama/Llama-3.2-1B-Instruct"):
        """
        Initialize Hugging Face text generation model.
        
        Args:
            model_name: Name of the Hugging Face model
        """
        print(f"Loading Hugging Face text generation model: {model_name}...")
        
        # Load text generation model (use "text-generation" for Llama models)
        self.text_generator = pipeline(
            "text-generation",  # Changed from "text2text-generation"
            model=model_name,
            device=-1,  # Use CPU
            trust_remote_code=True,
            torch_dtype="auto"
        )
        
        self._model_name = model_name
        print(f"✅ Text generation model loaded successfully!")
    
    def generate(self, system_prompt: str, user_prompt: str, max_length: int = 200) -> str:
        """
        Generate text using Llama instruction format.
        
        Args:
            system_prompt: System instructions
            user_prompt: User input
            max_length: Maximum length of response
        """
        try:
            # Format for Llama instruction following
            if "llama" in self._model_name.lower():
                # Llama 3.2 chat format
                formatted_prompt = f"<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n\n{system_prompt}<|eot_id|><|start_header_id|>user<|end_header_id|>\n\n{user_prompt}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n\n"
            else:
                # Generic format for other models
                formatted_prompt = f"System: {system_prompt}\n\nUser: {user_prompt}\n\nAssistant:"
            
            result = self.text_generator(
                formatted_prompt,
                max_new_tokens=max_length,  # Changed from max_length
                num_return_sequences=1,
                do_sample=True,
                temperature=0.7,
                top_p=0.9,
                return_full_text=False,  # Only return generated part
                pad_token_id=self.text_generator.tokenizer.eos_token_id
            )
            
            if result and len(result) > 0:
                generated_text = result[0]['generated_text'].strip()
                return generated_text
            else:
                return ""
                
        except Exception as e:
            print(f"Text generation failed: {e}")
            return ""