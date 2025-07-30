import os

from openai import OpenAI

from .base import BaseTextModel


class OpenRouterModel(BaseTextModel):
    """Concrete implementation using OpenRouter API."""

    def __init__(self, model: str = "meta-llama/llama-3.2-3b-instruct:free"):
        self.client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.getenv("OPENROUTER_API_KEY"),
        )
        self.model = model

    def generate(
        self, system_prompt: str, user_prompt: str, max_length: int = 200
    ) -> str:
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=max_length,
            extra_body={},  # Optional additional parameters
        )
        return response.choices[0].message.content.strip()
