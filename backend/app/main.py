from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db, async_session_maker
from app.data.seed_benchmarks import seed_benchmarks
from app.routers import chat, pricing, agreements, categories, voice

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables and seed benchmarks on startup
    await init_db()
    async with async_session_maker() as session:
        await seed_benchmarks(session)
    yield

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Voice-first AI consumer protection & service-price intelligence platform for India",
    lifespan=lifespan
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(chat.router)
app.include_router(pricing.router)
app.include_router(agreements.router)
app.include_router(categories.router)
app.include_router(voice.router)

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
