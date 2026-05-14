from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class ProductSearchParams(BaseModel):
    query: Optional[str] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    min_rating: Optional[float] = None
    sort_by: Optional[str] = None
    sort_order: Optional[str] = "asc"
    page: int = 1
    page_size: int = 20
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    radius_km: Optional[float] = None


class ProductResponse(BaseModel):
    id: int
    sku: Optional[str]
    barcode: Optional[str]
    title: str
    title_ur: Optional[str]
    description: Optional[str]
    description_ur: Optional[str]
    category: Optional[str]
    brand: Optional[str]
    images: list
    attributes: dict
    price: float
    currency: str
    rating: float
    review_count: int
    tags: list
    eco_score: int
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    items: list[ProductResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ProductDetailResponse(ProductResponse):
    nearby_stores: list[dict] = []
    price_history: list[dict] = []


class PriceComparison(BaseModel):
    product_id: int
    product_title: str
    stores: list[dict]
    best_price: float
    best_store: str
    savings: float
