from typing import AsyncGenerator, Optional

import redis.asyncio as aioredis
from elasticsearch import AsyncElasticsearch
from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from .config import settings
from .database import get_db
from .security import get_current_user
from src.models.user import User

redis_client: Optional[aioredis.Redis] = None
es_client: Optional[AsyncElasticsearch] = None


async def get_redis() -> AsyncGenerator[aioredis.Redis, None]:
    global redis_client
    if redis_client is None:
        redis_client = aioredis.from_url(settings.redis_url, decode_responses=True)
    try:
        yield redis_client
    finally:
        pass


async def get_elastic() -> AsyncGenerator[AsyncElasticsearch, None]:
    global es_client
    if es_client is None:
        es_client = AsyncElasticsearch(settings.elasticsearch_url)
    try:
        yield es_client
    finally:
        pass


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user account",
        )
    return current_user


async def init_redis():
    global redis_client
    if redis_client is None:
        redis_client = aioredis.from_url(settings.redis_url, decode_responses=True)
    await redis_client.ping()


async def init_elastic():
    global es_client
    if es_client is None:
        es_client = AsyncElasticsearch(settings.elasticsearch_url)
    await es_client.ping()


async def close_redis():
    global redis_client
    if redis_client:
        await redis_client.close()
        redis_client = None


async def close_elastic():
    global es_client
    if es_client:
        await es_client.close()
        es_client = None
