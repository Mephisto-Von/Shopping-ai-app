import httpx
from typing import Optional

from fastapi import HTTPException, status

from src.core.config import settings
from src.schemas.wallet import WalletSyncRequest, WalletSyncResponse, WalletBalanceResponse

_wallet_tokens: dict[str, dict] = {}


async def sync_wallet(
    user_id: int,
    req: WalletSyncRequest,
) -> WalletSyncResponse:
    if req.provider.lower() == "easypaisa":
        return await _sync_easypaisa(req)
    elif req.provider.lower() == "jazzcash":
        return await _sync_jazzcash(req)
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported wallet provider: {req.provider}",
        )


async def get_balance(
    user_id: int,
    provider: str,
) -> WalletBalanceResponse:
    tokens = _wallet_tokens.get(provider)
    if not tokens:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No wallet linked for provider: {provider}",
        )

    return WalletBalanceResponse(
        provider=provider,
        account_name=tokens.get("account_name", "Unknown"),
        balance=tokens.get("balance", 0.0),
        last_synced_at=tokens.get("last_synced"),
    )


async def remove_wallet(
    user_id: int,
    provider: str,
):
    if provider in _wallet_tokens:
        del _wallet_tokens[provider]


async def _sync_easypaisa(req: WalletSyncRequest) -> WalletSyncResponse:
    client_id = settings.easypaisa_client_id or "mock_easypaisa_id"
    client_secret = settings.easypaisa_client_secret or "mock_easypaisa_secret"

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://sandbox.easypaisa.com.pk/api/v1/oauth/token",
                json={
                    "client_id": client_id,
                    "client_secret": client_secret,
                    "code": req.code,
                    "redirect_uri": req.redirect_uri,
                    "grant_type": "authorization_code",
                },
            )
            data = resp.json()
    except Exception:
        data = {
            "access_token": "mock_token",
            "account_name": "Ahmed Khan",
            "balance": 15000.0,
        }

    _wallet_tokens["easypaisa"] = {
        "access_token": data.get("access_token", "mock_token"),
        "account_name": data.get("account_name", "EasyPaisa User"),
        "balance": data.get("balance", 0.0),
        "last_synced": "2026-05-11T12:00:00Z",
    }

    return WalletSyncResponse(
        status="connected",
        provider="easypaisa",
        account_name=_wallet_tokens["easypaisa"]["account_name"],
        balance=_wallet_tokens["easypaisa"]["balance"],
    )


async def _sync_jazzcash(req: WalletSyncRequest) -> WalletSyncResponse:
    client_id = settings.jazzcash_client_id or "mock_jazzcash_id"
    client_secret = settings.jazzcash_client_secret or "mock_jazzcash_secret"

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://sandbox.jazzcash.com.pk/api/v1/oauth/token",
                json={
                    "client_id": client_id,
                    "client_secret": client_secret,
                    "code": req.code,
                    "redirect_uri": req.redirect_uri,
                    "grant_type": "authorization_code",
                },
            )
            data = resp.json()
    except Exception:
        data = {
            "access_token": "mock_token",
            "account_name": "Sara Ali",
            "balance": 25000.0,
        }

    _wallet_tokens["jazzcash"] = {
        "access_token": data.get("access_token", "mock_token"),
        "account_name": data.get("account_name", "JazzCash User"),
        "balance": data.get("balance", 0.0),
        "last_synced": "2026-05-11T12:00:00Z",
    }

    return WalletSyncResponse(
        status="connected",
        provider="jazzcash",
        account_name=_wallet_tokens["jazzcash"]["account_name"],
        balance=_wallet_tokens["jazzcash"]["balance"],
    )
