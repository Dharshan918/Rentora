import os
from pydantic import BaseModel

class Settings(BaseModel):
    app_name: str = "Rentora AI Service"
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    host: str = os.getenv("HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", 8000))

settings = Settings()
