from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Text
from sqlalchemy.sql import func

from src.core.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    sku = Column(String(100), unique=True, index=True, nullable=True)
    barcode = Column(String(100), unique=True, index=True, nullable=True)
    title = Column(String(500), nullable=False)
    title_ur = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    description_ur = Column(Text, nullable=True)
    category = Column(String(255), index=True, nullable=True)
    brand = Column(String(255), nullable=True)
    images = Column(JSON, default=list)
    attributes = Column(JSON, default=dict)
    rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    price = Column(Float, default=0.0)
    currency = Column(String(10), default="PKR")
    embedding = Column(JSON, nullable=True)
    tags = Column(JSON, default=list)
    eco_score = Column(Integer, default=0)
    status = Column(String(50), default="active")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
