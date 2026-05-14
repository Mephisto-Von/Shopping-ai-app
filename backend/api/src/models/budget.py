from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey
from sqlalchemy.sql import func

from src.core.database import Base


class Budget(Base):
    __tablename__ = "budgets"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    name_ur = Column(String(255), nullable=True)
    currency = Column(String(10), default="PKR")

    period = Column(JSON, default=dict)
    categories = Column(JSON, default=list)

    total_limit = Column(Float, default=0.0)
    total_spent = Column(Float, default=0.0)
    total_remaining = Column(Float, default=0.0)

    notify_at_percentages = Column(JSON, default=list)
    status = Column(String(50), default="active")
    linked_wallet_provider = Column(String(100), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
