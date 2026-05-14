from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.schemas.recommendation import RecommendationRequest, RecommendationResponse
from src.services.recommendation_service import get_recommendations

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.post("", response_model=RecommendationResponse)
async def create_recommendations(
    req: RecommendationRequest,
    db: AsyncSession = Depends(get_db),
):
    return await get_recommendations(req, db)
