from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class BudgetCategory(BaseModel):
    name: str
    limit: float
    spent: float = 0.0


class BudgetCreate(BaseModel):
    name: str
    name_ur: Optional[str] = None
    currency: str = "PKR"
    period: dict = {"type": "monthly"}
    categories: list[BudgetCategory] = []
    total_limit: float
    notify_at_percentages: list[float] = [50, 75, 90, 100]
    linked_wallet_provider: Optional[str] = None


class BudgetUpdate(BaseModel):
    name: Optional[str] = None
    name_ur: Optional[str] = None
    period: Optional[dict] = None
    categories: Optional[list[BudgetCategory]] = None
    total_limit: Optional[float] = None
    notify_at_percentages: Optional[list[float]] = None
    status: Optional[str] = None


class BudgetResponse(BaseModel):
    id: int
    user_id: int
    name: str
    name_ur: Optional[str]
    currency: str
    period: dict
    categories: list
    total_limit: float
    total_spent: float
    total_remaining: float
    notify_at_percentages: list
    status: str
    linked_wallet_provider: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BudgetListResponse(BaseModel):
    items: list[BudgetResponse]
    total: int
