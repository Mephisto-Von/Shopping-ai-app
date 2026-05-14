from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.core.security import get_current_user
from src.models.user import User
from src.schemas.budget import BudgetCreate, BudgetUpdate, BudgetResponse, BudgetListResponse
from src.services.budget_service import (
    create_budget,
    get_budget,
    update_budget,
    delete_budget,
    list_budgets,
    get_budget_status,
)

router = APIRouter(prefix="/budget", tags=["budget"])


@router.post("", response_model=BudgetResponse, status_code=status.HTTP_201_CREATED)
async def create_budget_endpoint(
    data: BudgetCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = await create_budget(current_user.id, data, db)
    return BudgetResponse.model_validate(budget)


@router.get("", response_model=BudgetListResponse)
async def list_budgets_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await list_budgets(current_user.id, db)


@router.get("/{budget_id}", response_model=BudgetResponse)
async def get_budget_endpoint(
    budget_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = await get_budget(budget_id, current_user.id, db)
    return BudgetResponse.model_validate(budget)


@router.put("/{budget_id}", response_model=BudgetResponse)
async def update_budget_endpoint(
    budget_id: int,
    data: BudgetUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = await update_budget(budget_id, current_user.id, data, db)
    return BudgetResponse.model_validate(budget)


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_budget_endpoint(
    budget_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await delete_budget(budget_id, current_user.id, db)


@router.get("/{budget_id}/status")
async def budget_status_endpoint(
    budget_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_budget_status(budget_id, current_user.id, db)
