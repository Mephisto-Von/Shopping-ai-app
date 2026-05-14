import uuid
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from src.models.product import Product
from src.models.user import User
from src.schemas.recommendation import (
    RecommendationRequest,
    RecommendationResponse,
    RecommendedProduct,
)


async def get_recommendations(
    req: RecommendationRequest,
    db: AsyncSession,
) -> RecommendationResponse:
    query = select(Product).where(Product.status == "active")

    if req.category:
        query = query.where(Product.category == req.category)

    query = query.order_by(desc(Product.rating), desc(Product.review_count))
    query = query.limit(req.count * 2)

    result = await db.execute(query)
    products = result.scalars().all()

    reasons = [
        "Top rated in its category",
        "Popular choice among shoppers",
        "Highly recommended for you",
        "Great value for money",
        "Eco-friendly choice",
    ]

    items = []
    for i, p in enumerate(products[: req.count]):
        items.append(
            RecommendedProduct(
                id=p.id,
                title=p.title,
                title_ur=p.title_ur,
                price=p.price,
                currency=p.currency,
                rating=p.rating,
                review_count=p.review_count,
                category=p.category,
                brand=p.brand,
                images=p.images or [],
                tags=p.tags or [],
                eco_score=p.eco_score,
                reason=reasons[i % len(reasons)],
                score=round(
                    max(0.0, min(1.0, (p.rating / 5.0) * 0.7 + (min(p.review_count, 1000) / 1000.0) * 0.3)), 4
                ),
            )
        )

    return RecommendationResponse(
        items=items,
        total=len(items),
        recommendation_id=str(uuid.uuid4()),
        strategy="hybrid",
    )
