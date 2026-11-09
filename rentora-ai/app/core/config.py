import os
from pydantic import BaseModel, Field

class Settings(BaseModel):
    app_name: str = "Rentora AI Microservice"
    app_version: str = "2.0.0"
    environment: str = os.getenv("ENVIRONMENT", "development")
    
    # Gemini LLM Provider
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    ai_provider: str = os.getenv("AI_PROVIDER", "gemini" if os.getenv("GEMINI_API_KEY") else "fake")
    
    # Embeddings
    embedding_model: str = os.getenv("EMBEDDING_MODEL", "text-embedding-004")
    embedding_dim: int = int(os.getenv("EMBEDDING_DIM", "768"))
    
    # Authoritative Spring Boot Backend
    spring_backend_url: str = os.getenv("SPRING_BACKEND_URL", "http://localhost:8080")
    rentora_internal_secret: str = os.getenv(
        "RENTORA_AI_SERVICE_SECRET", 
        "rentora_internal_ai_secret_key_change_in_prod"
    )
    
    # Database & Storage
    database_url: str = os.getenv("DATABASE_URL", "")
    redis_url: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Network
    host: str = os.getenv("HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", "8000"))
    
    # Rate Limits & Quotas
    max_daily_requests_per_user: int = int(os.getenv("MAX_DAILY_REQUESTS_PER_USER", "100"))
    max_daily_tokens_per_user: int = int(os.getenv("MAX_DAILY_TOKENS_PER_USER", "50000"))

settings = Settings()
