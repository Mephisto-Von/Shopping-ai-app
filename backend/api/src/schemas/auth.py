from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class SignupRequest(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str = Field(..., min_length=6)
    name: str
    preferred_language: str = "en"


class LoginRequest(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class RefreshRequest(BaseModel):
    refresh_token: str


class SignupResponse(BaseModel):
    id: int
    email: Optional[str]
    phone: Optional[str]
    name: str
    preferred_language: str
    role: str
    is_verified: bool
    is_active: bool
    created_at: datetime


class UserResponse(BaseModel):
    id: int
    email: Optional[str]
    phone: Optional[str]
    name: str
    preferred_language: str
    role: str
    trust_score: float
    is_verified: bool
    is_active: bool
    created_at: datetime
    last_login_at: Optional[datetime]

    class Config:
        from_attributes = True
