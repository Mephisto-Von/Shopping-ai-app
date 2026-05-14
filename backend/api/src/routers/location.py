from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from src.core.database import get_db
from src.schemas.location import NearbyStoreRequest, NearbyStoreResponse
from src.services.location_service import find_nearby_stores

router = APIRouter(prefix="/inventory", tags=["location"])


@router.get("/nearby", response_model=NearbyStoreResponse)
async def nearby_stores(
    latitude: float = Query(..., description="User's latitude"),
    longitude: float = Query(..., description="User's longitude"),
    radius_km: float = Query(10.0, description="Search radius in kilometers"),
    category: Optional[str] = Query(None, description="Filter by store category"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    req = NearbyStoreRequest(
        latitude=latitude,
        longitude=longitude,
        radius_km=radius_km,
        category=category,
        page=page,
        page_size=page_size,
    )
    return await find_nearby_stores(req, db)
