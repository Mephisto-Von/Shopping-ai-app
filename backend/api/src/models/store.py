from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, JSON, Text
from sqlalchemy.sql import func

from src.core.database import Base


class Store(Base):
    __tablename__ = "stores"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(500), nullable=False)
    name_ur = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    store_type = Column(String(100), default="retail")

    location = Column(JSON, default=dict)
    contact = Column(JSON, default=dict)
    opening_hours = Column(JSON, default=dict)

    trust_score = Column(Float, default=0.0)
    trust_score_breakdown = Column(JSON, default=dict)

    is_verified = Column(Boolean, default=False)
    categories = Column(JSON, default=list)
    image_url = Column(String(1000), nullable=True)
    status = Column(String(50), default="active")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
