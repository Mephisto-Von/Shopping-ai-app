from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class ReceiptItem(BaseModel):
    name: str
    quantity: float = 1.0
    unit_price: float = 0.0
    total_price: float = 0.0
    category: Optional[str] = None


class ReceiptUploadResponse(BaseModel):
    receipt_id: str
    status: str = "processing"
    message: str = "Receipt uploaded and queued for processing"


class ReceiptStatusResponse(BaseModel):
    receipt_id: str
    status: str
    progress: float = 0.0
    error: Optional[str] = None


class ReceiptProcessedResponse(BaseModel):
    receipt_id: str
    status: str = "completed"
    store_name: Optional[str]
    store_id: Optional[int]
    total_amount: float
    currency: str
    date: Optional[datetime]
    items: list[ReceiptItem]
    categorization: dict
    ocr_confidence: float
