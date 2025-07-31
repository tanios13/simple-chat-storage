import logging

from llama_cpp import Llama

from .base import BaseTextModel

# Get a logger instance
logger = logging.getLogger(__name__)


class GGUFModel(BaseTextModel):
    """GGUF model implementation using llama-cpp-python."""

    def __init__(self, model_path: str = "./data/qwen2.5-3b-instruct-q4_k_m.gguf"):
        """
        Initialize GGUF model.

        Args:
            model_path: Path to the GGUF model file
        """
        logger.info(f"Loading GGUF model: {model_path}...")

        try:
            self.llm = Llama(
                model_path=model_path,
                n_ctx=4096,  # Context length
                n_threads=8,  # CPU threads to use
                n_gpu_layers=0,  # Use CPU only
                verbose=False,  # Reduce output noise
            )

            self._model_path = model_path
            logger.info("✅ GGUF model loaded successfully!")

        except Exception:
            logger.exception(f"❌ Failed to load GGUF model from path: {model_path}")
            # Re-raise the exception to be caught by the service layer
            raise

    def generate(
        self, system_prompt: str, user_prompt: str, max_length: int = 200
    ) -> str:
        """
        Generate text using GGUF model.

        Args:
            system_prompt: System instructions
            user_prompt: User input
            max_length: Maximum length of response
        """
        try:
            # Format prompt for Qwen (adjust format as needed)
            formatted_prompt = f"<|im_start|>system\n{system_prompt}<|im_end|>\n<|im_start|>user\n{user_prompt}<|im_end|>\n<|im_start|>assistant\n"

            # Generate response
            response = self.llm(
                formatted_prompt,
                max_tokens=max_length,
                temperature=0.7,
                top_p=0.9,
                stop=["<|im_end|>", "<|endoftext|>"],  # Stop tokens
                echo=False,  # Don't include prompt in output
            )

            # Extract generated text
            if response and "choices" in response and len(response["choices"]) > 0:
                generated_text = response["choices"][0]["text"].strip()
                return generated_text
            else:
                # This case happens if the model returns a valid but empty response
                logger.warning("GGUF model returned a response with no choices.")
                return ""

        except Exception as e:
            logger.exception(f"GGUF generation failed: {e}")
            # Re-raise the exception to be handled by the calling service (LLMService)
            raise
