import math
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_

from src.models.store import Store
from src.schemas.location import (
    NearbyStoreRequest,
    NearbyStoreResponse,
    StoreListItem,
)


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


async def find_nearby_stores(
    req: NearbyStoreRequest,
    db: AsyncSession,
) -> NearbyStoreResponse:
    query = select(Store).where(Store.status == "active")

    if req.category:
        query = query.where(Store.categories.as_string().contains(req.category))

    result = await db.execute(query)
    stores = result.scalars().all()

    nearby = []
    for store in stores:
        loc = store.location or {}
        coords = loc.get("coordinates", {})
        store_lat = coords.get("lat") or coords.get("latitude")
        store_lon = coords.get("lng") or coords.get("longitude")

        if store_lat is not None and store_lon is not None:
            distance = haversine_distance(req.latitude, req.longitude, float(store_lat), float(store_lon))
            if distance <= req.radius_km:
                nearby.append(
                    StoreListItem(
                        id=store.id,
                        name=store.name,
                        name_ur=store.name_ur,
                        store_type=store.store_type,
                        distance_km=round(distance, 2),
                        location=loc,
                        contact=store.contact or {},
                        opening_hours=store.opening_hours or {},
                        trust_score=store.trust_score,
                        is_verified=store.is_verified,
                        categories=store.categories or [],
                        image_url=store.image_url,
                    )
                )

    nearby.sort(key=lambda s: s.distance_km)
    total = len(nearby)
    start = (req.page - 1) * req.page_size
    end = start + req.page_size
    page_items = nearby[start:end]

    return NearbyStoreResponse(
        items=page_items,
        total=total,
        page=req.page,
        page_size=req.page_size,
    )
