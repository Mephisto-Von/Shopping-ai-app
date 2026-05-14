import uuid
from typing import AsyncGenerator, Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text

from src.core.config import settings
from src.schemas.chat import ChatRequest, ChatResponse


async def process_chat(
    req: ChatRequest,
    db: AsyncSession,
) -> AsyncGenerator[str, None]:
    conversation_id = req.conversation_id or str(uuid.uuid4())
    message_lower = req.message.lower()

    system_prompt = (
        "You are ShopAI, a helpful shopping assistant for Pakistan's e-commerce platform. "
        "You help users find products, compare prices, manage budgets, and track expenses. "
        "Respond in a friendly, concise manner. You can search for products, provide recommendations, "
        "and help with shopping-related questions."
    )

    if settings.anthropic_api_key:
        async for chunk in _stream_anthropic(req.message, conversation_id, system_prompt):
            yield chunk
    elif settings.openai_api_key:
        async for chunk in _stream_openai(req.message, conversation_id, system_prompt):
            yield chunk
    else:
        async for chunk in _stream_fallback(req.message, conversation_id):
            yield chunk


async def _stream_anthropic(message: str, conversation_id: str, system_prompt: str) -> AsyncGenerator[str, None]:
    try:
        import anthropic

        client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
        async with client.messages.stream(
            model="claude-3-haiku-20240307",
            max_tokens=1024,
            system=system_prompt,
            messages=[{"role": "user", "content": message}],
        ) as stream:
            async for text in stream.text_stream:
                yield f"data: {{\"event\": \"chunk\", \"data\": \"{text.replace(chr(10), '\\\\n').replace(chr(34), '\\\\\"')}\"}}\n\n"
    except Exception as e:
        yield f"data: {{\"event\": \"error\", \"data\": \"{str(e)}\"}}\n\n"


async def _stream_openai(message: str, conversation_id: str, system_prompt: str) -> AsyncGenerator[str, None]:
    try:
        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=settings.openai_api_key)
        stream = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message},
            ],
            stream=True,
            max_tokens=1024,
        )
        async for chunk in stream:
            if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                text = chunk.choices[0].delta.content
                yield f"data: {{\"event\": \"chunk\", \"data\": \"{text.replace(chr(10), '\\\\n').replace(chr(34), '\\\\\"')}\"}}\n\n"
    except Exception as e:
        yield f"data: {{\"event\": \"error\", \"data\": \"{str(e)}\"}}\n\n"


async def _stream_fallback(message: str, conversation_id: str) -> AsyncGenerator[str, None]:
    responses = {
        "hello": "Hi there! Welcome to ShopAI. How can I help you with your shopping today?",
        "help": "I can help you find products, compare prices, track your budget, and manage your shopping list. Just ask me anything!",
        "budget": "I can help you set up and track your monthly budget. Try saying 'show my budget' or 'set a budget for groceries'.",
    }

    reply = "I'm a ShopAI assistant running in offline mode. I can help with basic shopping queries. For advanced features, please configure an AI provider (Anthropic or OpenAI)."

    for keyword, response in responses.items():
        if keyword in message.lower():
            reply = response
            break

    yield f"data: {{\"event\": \"chunk\", \"data\": \"{reply.replace(chr(34), '\\\\\"')}\"}}\n\n"
    yield f"data: {{\"event\": \"done\", \"data\": \"{conversation_id}\"}}\n\n"
    yield "data: [DONE]\n\n"
