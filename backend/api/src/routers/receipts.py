from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.core.security import get_current_user
from src.models.user import User
from src.schemas.receipt import (
    ReceiptUploadResponse,
    ReceiptStatusResponse,
    ReceiptProcessedResponse,
)
from src.services.receipt_service import (
    upload_receipt,
    get_receipt_status,
    get_processed_receipt,
)

router = APIRouter(prefix="/receipt", tags=["receipts"])


@router.post("/upload", response_model=ReceiptUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_receipt_endpoint(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    file_bytes = await file.read()
    return await upload_receipt(current_user.id, file_bytes, file.filename or "receipt.jpg", db)


@router.get("/{receipt_id}/status", response_model=ReceiptStatusResponse)
async def receipt_status_endpoint(
    receipt_id: str,
    db: AsyncSession = Depends(get_db),
):
    return await get_receipt_status(receipt_id, db)


@router.get("/{receipt_id}", response_model=ReceiptProcessedResponse)
async def get_receipt_endpoint(
    receipt_id: str,
    db: AsyncSession = Depends(get_db),
):
    receipt = await get_processed_receipt(receipt_id, db)
    if not receipt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Receipt not found or still processing",
        )
    return receipt
