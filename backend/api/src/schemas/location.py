from pydantic import BaseModel
from typing import Optional, Any


class NearbyStoreRequest(BaseModel):
    latitude: float
    longitude: float
    radius_km: float = 10.0
    category: Optional[str] = None
    page: int = 1
    page_size: int = 20


class StoreListItem(BaseModel):
    id: int
    name: str
    name_ur: Optional[str]
    store_type: str
    distance_km: float
    location: dict
    contact: dict
    opening_hours: dict
    trust_score: float
    is_verified: bool
    categories: list
    image_url: Optional[str]


class NearbyStoreResponse(BaseModel):
    items: list[StoreListItem]
    total: int
    page: int
    page_size: int
