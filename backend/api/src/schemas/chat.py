from pydantic import BaseModel
from typing import Optional, Any


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    user_id: Optional[int] = None
    context: Optional[dict] = None


class ChatResponse(BaseModel):
    reply: str
    conversation_id: str
    sources: list[dict] = []
    suggestions: list[str] = []


class ChatStreamEvent(BaseModel):
    event: str
    data: Any
