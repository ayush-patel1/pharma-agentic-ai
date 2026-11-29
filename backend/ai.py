"""Shared Groq-powered LLM client. Groq is the required provider for AI features."""
import os
from groq import Groq

class AIConfigurationError(RuntimeError):
    pass

def groq_complete(prompt: str, *, system: str = "You are a careful biomedical research assistant.", temperature: float = 0.1) -> str:
    key = os.getenv("GROQ_API_KEY")
    if not key:
        raise AIConfigurationError("GROQ_API_KEY is required. Configure it in the backend deployment environment.")
    client = Groq(api_key=key)
    model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    response = client.chat.completions.create(
        model=model,
        messages=[{"role":"system","content":system},{"role":"user","content":prompt}],
        temperature=temperature,
    )
    return (response.choices[0].message.content or "").strip()
