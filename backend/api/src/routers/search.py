from fastapi import APIRouter, Depends, UploadFile, File, Form, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
import io
import json

from src.core.database import get_db
from src.schemas.product import ProductSearchParams, ProductListResponse
from src.services.product_service import list_products

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=ProductListResponse)
async def search_products(
    query: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    brand: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    min_rating: Optional[float] = Query(None),
    sort_by: Optional[str] = Query(None),
    sort_order: Optional[str] = Query("asc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    latitude: Optional[float] = Query(None),
    longitude: Optional[float] = Query(None),
    radius_km: Optional[float] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    params = ProductSearchParams(
        query=query,
        category=category,
        brand=brand,
        min_price=min_price,
        max_price=max_price,
        min_rating=min_rating,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
        latitude=latitude,
        longitude=longitude,
        radius_km=radius_km,
    )
    return await list_products(params, db)


@router.post("/voice")
async def voice_search(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    audio_bytes = await file.read()

    try:
        from openai import AsyncOpenAI
        from src.core.config import settings

        if settings.openai_api_key:
            client = AsyncOpenAI(api_key=settings.openai_api_key)
            transcript = await client.audio.transcriptions.create(
                model="whisper-1",
                file=("audio.wav", io.BytesIO(audio_bytes)),
            )
            query = transcript.text
        else:
            query = "voice search query"
    except Exception:
        query = "voice search query (mock)"

    params = ProductSearchParams(query=query)
    results = await list_products(params, db)

    return {
        "transcribed_query": query,
        "results": results.model_dump(),
    }
