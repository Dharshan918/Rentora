import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.listing_draft import router as listing_draft_router
from routers.chat_search import router as chat_search_router
from routers.rag import router as rag_router
from routers.recommendations import router as recommendations_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("rentora-ai")

app = FastAPI(
    title="Rentora AI Service",
    description="FastAPI service for Vision, Search Extraction, Policy RAG, and Recommendations with Gemini API & Offline Fallbacks",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(listing_draft_router)
app.include_router(chat_search_router)
app.include_router(rag_router)
app.include_router(recommendations_router)

@app.get("/health")
def health_check():
    gemini_key = os.getenv("GEMINI_API_KEY", "")
    return {
        "status": "UP",
        "service": "rentora-ai",
        "gemini_configured": bool(gemini_key),
        "adapter": "gemini-api" if gemini_key else "mock-gemini-offline"
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    logger.info("Starting Rentora AI Service on port %d...", port)
    uvicorn.run(app, host="0.0.0.0", port=port)
