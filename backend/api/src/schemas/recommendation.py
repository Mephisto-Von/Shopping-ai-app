from pydantic import BaseModel
from typing import Optional, Any


class RecommendedProduct(BaseModel):
    id: int
    title: str
    title_ur: Optional[str]
    price: float
    currency: str
    rating: float
    review_count: int
    category: Optional[str]
    brand: Optional[str]
    images: list
    tags: list
    eco_score: int
    reason: str
    score: float


class RecommendationRequest(BaseModel):
    user_id: Optional[int] = None
    product_id: Optional[int] = None
    category: Optional[str] = None
    count: int = 10
    include_eco: bool = True
    context: Optional[dict] = None


class RecommendationResponse(BaseModel):
    items: list[RecommendedProduct]
    total: int
    recommendation_id: str
    strategy: str
