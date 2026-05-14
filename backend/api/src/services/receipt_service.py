import uuid
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.models.transaction import Transaction
from src.schemas.receipt import (
    ReceiptUploadResponse,
    ReceiptStatusResponse,
    ReceiptProcessedResponse,
    ReceiptItem,
)

processing_store: dict[str, dict] = {}


async def upload_receipt(
    user_id: int,
    file_bytes: bytes,
    filename: str,
    db: AsyncSession,
) -> ReceiptUploadResponse:
    receipt_id = str(uuid.uuid4())

    processing_store[receipt_id] = {
        "status": "processing",
        "progress": 0.0,
        "user_id": user_id,
        "filename": filename,
    }

    items = await _mock_ocr(file_bytes)

    total = sum(item.total_price for item in items)
    categorization = _categorize_items(items)

    transaction = Transaction(
        user_id=user_id,
        type="receipt_scan",
        source="receipt_upload",
        store_name=items[0].category if items else None,
        amount=total,
        items=[item.model_dump() for item in items],
        categorization=categorization,
        receipt_image_url=f"receipts/{receipt_id}.jpg",
        ocr_confidence=0.85,
    )
    db.add(transaction)
    await db.flush()

    processing_store[receipt_id] = {
        "status": "completed",
        "progress": 1.0,
        "user_id": user_id,
    }

    return ReceiptUploadResponse(
        receipt_id=receipt_id,
        status="processing",
        message="Receipt uploaded and queued for processing",
    )


async def get_receipt_status(receipt_id: str, db: AsyncSession) -> ReceiptStatusResponse:
    record = processing_store.get(receipt_id)
    if not record:
        return ReceiptStatusResponse(
            receipt_id=receipt_id,
            status="not_found",
            progress=0.0,
            error="Receipt not found",
        )
    return ReceiptStatusResponse(
        receipt_id=receipt_id,
        status=record.get("status", "unknown"),
        progress=record.get("progress", 0.0),
    )


async def get_processed_receipt(
    receipt_id: str,
    db: AsyncSession,
) -> Optional[ReceiptProcessedResponse]:
    record = processing_store.get(receipt_id)
    if not record or record.get("status") != "completed":
        return None

    result = await db.execute(
        select(Transaction).where(
            Transaction.receipt_image_url == f"receipts/{receipt_id}.jpg"
        )
    )
    txn = result.scalar_one_or_none()
    if not txn:
        return None

    items = [ReceiptItem(**item) for item in (txn.items or [])]
    return ReceiptProcessedResponse(
        receipt_id=receipt_id,
        store_name=txn.store_name,
        store_id=txn.store_id,
        total_amount=txn.amount,
        currency=txn.currency,
        date=txn.date,
        items=items,
        categorization=txn.categorization or {},
        ocr_confidence=txn.ocr_confidence or 0.0,
    )


async def _mock_ocr(file_bytes: bytes) -> list[ReceiptItem]:
    return [
        ReceiptItem(name="Milk 1L", quantity=2, unit_price=220.0, total_price=440.0, category="Dairy"),
        ReceiptItem(name="Bread Whole Wheat", quantity=1, unit_price=150.0, total_price=150.0, category="Bakery"),
        ReceiptItem(name="Eggs (dozen)", quantity=1, unit_price=320.0, total_price=320.0, category="Dairy"),
        ReceiptItem(name="Cooking Oil 5L", quantity=1, unit_price=850.0, total_price=850.0, category="Cooking Essentials"),
        ReceiptItem(name="Sugar 1kg", quantity=1, unit_price=180.0, total_price=180.0, category="Cooking Essentials"),
    ]


def _categorize_items(items: list[ReceiptItem]) -> dict:
    categories: dict[str, float] = {}
    for item in items:
        cat = item.category or "Uncategorized"
        categories[cat] = categories.get(cat, 0.0) + item.total_price
    total = sum(categories.values())
    return {
        "categories": categories,
        "total": total,
        "breakdown": {k: {"amount": v, "percentage": round(v / total * 100, 1) if total > 0 else 0} for k, v in categories.items()},
    }
