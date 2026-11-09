from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import setup_logging, logger
from app.api.health import router as health_router
from app.api.v1.chat import router as chat_v2_router
from app.api.v1.rag import router as rag_v2_router
from app.api.v1.agent import router as agent_v2_router
from app.api.v1.listing import router as listing_v2_router
from app.api.v1.knowledge import router as knowledge_v2_router
from app.api.v1.vision import router as vision_v2_router
from app.api.v1.safety import router as safety_v2_router
from app.api.v1.eval import router as eval_v2_router
from app.core.metrics import PrometheusMetricsMiddleware, get_prometheus_metrics

# Import existing routers for backward compatibility
from routers.listing_draft import router as listing_draft_router
from routers.chat_search import router as chat_search_router
from routers.recommendations import router as recommendations_router

setup_logging()

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(
        "rentora_ai_started",
        version=settings.app_version,
        provider=settings.ai_provider,
        gemini_model=settings.gemini_model
    )
    yield

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Enterprise FastAPI AI Microservice for Rentora: Gemini LLM, Hybrid RAG, Tools & Safety Proposals.",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(PrometheusMetricsMiddleware)

@app.get("/metrics")
def metrics():
    return get_prometheus_metrics()

# Core & Health routers
app.include_router(health_router)
app.include_router(chat_v2_router)
app.include_router(chat_v2_router, prefix="/api/v1")
app.include_router(rag_v2_router)
app.include_router(rag_v2_router, prefix="/api/v1")
app.include_router(agent_v2_router)
app.include_router(agent_v2_router, prefix="/api/v1")
app.include_router(listing_v2_router)
app.include_router(listing_v2_router, prefix="/api/v1")
app.include_router(knowledge_v2_router)
app.include_router(knowledge_v2_router, prefix="/api/v1")
app.include_router(vision_v2_router)
app.include_router(vision_v2_router, prefix="/api/v1")
app.include_router(safety_v2_router)
app.include_router(safety_v2_router, prefix="/api/v1")
app.include_router(eval_v2_router)
app.include_router(eval_v2_router, prefix="/api/v1")

# Feature routers
app.include_router(listing_draft_router)
app.include_router(chat_search_router)
app.include_router(recommendations_router)
