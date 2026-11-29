"""Centralized Groq LLM client. All generative AI calls in this backend use Groq."""
import json
import os
import urllib.error
import urllib.request

class GroqConfigurationError(RuntimeError):
    pass

class GroqRequestError(RuntimeError):
    pass

def groq_chat(prompt: str, *, model: str | None = None, temperature: float = 0.2, max_tokens: int = 4096) -> str:
    key = os.environ.get("GROQ_API_KEY")
    if not key:
        raise GroqConfigurationError("GROQ_API_KEY is not configured.")
    model_name = model or os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")
    payload = json.dumps({"model": model_name, "messages": [{"role": "user", "content": prompt}], "temperature": temperature, "max_tokens": max_tokens}).encode("utf-8")
    req = urllib.request.Request("https://api.groq.com/openai/v1/chat/completions", data=payload, headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            data = json.loads(response.read().decode("utf-8"))
        content = data["choices"][0]["message"]["content"]
        if not content or not content.strip():
            raise GroqRequestError("Groq returned an empty completion.")
        return content.strip()
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, KeyError, IndexError, json.JSONDecodeError) as exc:
        raise GroqRequestError(f"Groq completion failed: {exc}") from exc
