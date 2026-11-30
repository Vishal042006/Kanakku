import os
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from app.config import settings

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=(settings.ENVIRONMENT == "development_debug"),
    future=True
)

async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with async_session_maker() as session:
        try:
            yield session
        finally:
            await session.close()

async def init_db():
    # Ensure directory exists if using SQLite local file path
    if "sqlite" in settings.DATABASE_URL:
        db_path = settings.DATABASE_URL.split(":///")[-1]
        if db_path and not db_path.startswith(":memory:"):
            db_dir = os.path.dirname(os.path.abspath(db_path))
            if db_dir:
                os.makedirs(db_dir, exist_ok=True)

    # Import all models to ensure they are registered with Base.metadata
    from app.models.conversation import Conversation, Message
    from app.models.pricing import PriceBenchmark, ServiceAnalysis
    from app.models.agreement import ServiceAgreement, BillComparison
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
