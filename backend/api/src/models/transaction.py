from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey
from sqlalchemy.sql import func

from src.core.database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    type = Column(String(50), default="purchase")
    source = Column(String(100), nullable=True)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=True)
    store_name = Column(String(500), nullable=True)
    amount = Column(Float, default=0.0)
    currency = Column(String(10), default="PKR")

    items = Column(JSON, default=list)
    categorization = Column(JSON, default=dict)

    receipt_image_url = Column(String(1000), nullable=True)
    ocr_confidence = Column(Float, nullable=True)
    date = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
