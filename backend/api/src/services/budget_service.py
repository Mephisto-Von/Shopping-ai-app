from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_

from src.models.budget import Budget
from src.models.transaction import Transaction
from src.schemas.budget import BudgetCreate, BudgetUpdate, BudgetResponse, BudgetListResponse


async def create_budget(
    user_id: int,
    data: BudgetCreate,
    db: AsyncSession,
) -> Budget:
    budget = Budget(
        user_id=user_id,
        name=data.name,
        name_ur=data.name_ur,
        currency=data.currency,
        period=data.period,
        categories=[c.model_dump() for c in data.categories],
        total_limit=data.total_limit,
        total_spent=0.0,
        total_remaining=data.total_limit,
        notify_at_percentages=data.notify_at_percentages,
        linked_wallet_provider=data.linked_wallet_provider,
    )
    db.add(budget)
    await db.flush()
    await db.refresh(budget)
    return budget


async def get_budget(budget_id: int, user_id: int, db: AsyncSession) -> Budget:
    result = await db.execute(
        select(Budget).where(and_(Budget.id == budget_id, Budget.user_id == user_id))
    )
    budget = result.scalar_one_or_none()
    if not budget:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found",
        )
    return budget


async def update_budget(
    budget_id: int,
    user_id: int,
    data: BudgetUpdate,
    db: AsyncSession,
) -> Budget:
    budget = await get_budget(budget_id, user_id, db)
    update_data = data.model_dump(exclude_unset=True)
    if "categories" in update_data and update_data["categories"] is not None:
        update_data["categories"] = [c.model_dump() if hasattr(c, "model_dump") else c for c in update_data["categories"]]
    for key, value in update_data.items():
        if value is not None:
            setattr(budget, key, value)
    await db.flush()
    await db.refresh(budget)
    return budget


async def delete_budget(budget_id: int, user_id: int, db: AsyncSession):
    budget = await get_budget(budget_id, user_id, db)
    await db.delete(budget)
    await db.flush()


async def list_budgets(user_id: int, db: AsyncSession) -> BudgetListResponse:
    result = await db.execute(
        select(Budget).where(Budget.user_id == user_id).order_by(Budget.created_at.desc())
    )
    budgets = result.scalars().all()
    items = [BudgetResponse.model_validate(b) for b in budgets]
    return BudgetListResponse(items=items, total=len(items))


async def reconcile_budget(
    budget_id: int,
    user_id: int,
    db: AsyncSession,
) -> Budget:
    budget = await get_budget(budget_id, user_id, db)

    total_spent_result = await db.execute(
        select(func.coalesce(func.sum(Transaction.amount), 0.0)).where(
            and_(
                Transaction.user_id == user_id,
                Transaction.type.in_(["purchase", "receipt_scan"]),
            )
        )
    )
    total_spent = float(total_spent_result.scalar() or 0.0)

    budget.total_spent = total_spent
    budget.total_remaining = max(0.0, budget.total_limit - total_spent)
    await db.flush()
    await db.refresh(budget)
    return budget


async def get_budget_status(
    budget_id: int,
    user_id: int,
    db: AsyncSession,
) -> dict:
    budget = await reconcile_budget(budget_id, user_id, db)
    used_pct = (budget.total_spent / budget.total_limit * 100) if budget.total_limit > 0 else 0

    alerts = []
    for pct in budget.notify_at_percentages:
        if used_pct >= pct and used_pct < pct + 10:
            alerts.append(f"You have used {used_pct:.0f}% of your {budget.name} budget")

    return {
        "budget_id": budget.id,
        "name": budget.name,
        "total_limit": budget.total_limit,
        "total_spent": budget.total_spent,
        "total_remaining": budget.total_remaining,
        "used_percentage": round(used_pct, 2),
        "alerts": alerts,
        "status": budget.status,
    }
