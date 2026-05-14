from fastapi import APIRouter, Depends, status

from src.core.security import get_current_user
from src.models.user import User
from src.schemas.wallet import WalletSyncRequest, WalletSyncResponse, WalletBalanceResponse
from src.services.wallet_service import sync_wallet, get_balance, remove_wallet

router = APIRouter(prefix="/wallet", tags=["wallet"])


@router.post("/sync", response_model=WalletSyncResponse)
async def sync_wallet_endpoint(
    req: WalletSyncRequest,
    current_user: User = Depends(get_current_user),
):
    return await sync_wallet(current_user.id, req)


@router.get("/balance/{provider}", response_model=WalletBalanceResponse)
async def wallet_balance_endpoint(
    provider: str,
    current_user: User = Depends(get_current_user),
):
    return await get_balance(current_user.id, provider)


@router.delete("/{provider}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_wallet_endpoint(
    provider: str,
    current_user: User = Depends(get_current_user),
):
    await remove_wallet(current_user.id, provider)
