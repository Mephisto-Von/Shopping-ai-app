from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from src.core.database import get_db
from src.core.config import settings
from src.core.dependencies import get_redis, get_elastic
from src.core.dependencies import redis_client, es_client

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check(
    db: AsyncSession = Depends(get_db),
):
    db_status = "disconnected"
    try:
        await db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "error"

    redis_status = "disconnected"
    try:
        if redis_client:
            await redis_client.ping()
            redis_status = "connected"
    except Exception:
        redis_status = "error"

    es_status = "disconnected"
    try:
        if es_client:
            await es_client.ping()
            es_status = "connected"
    except Exception:
        es_status = "error"

    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "status": "ok",
        "database": db_status,
        "redis": redis_status,
        "elasticsearch": es_status,
    }
