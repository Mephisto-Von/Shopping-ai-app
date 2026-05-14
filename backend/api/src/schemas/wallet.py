from pydantic import BaseModel
from typing import Optional, Any


class WalletSyncRequest(BaseModel):
    provider: str
    code: str
    redirect_uri: str


class WalletSyncResponse(BaseModel):
    status: str
    provider: str
    account_name: Optional[str]
    balance: float
    currency: str = "PKR"


class WalletBalanceResponse(BaseModel):
    provider: str
    account_name: Optional[str]
    balance: float
    currency: str = "PKR"
    last_synced_at: Optional[str]
