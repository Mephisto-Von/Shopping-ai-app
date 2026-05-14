from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional

from src.core.dependencies import get_redis
import redis.asyncio as aioredis
import json

router = APIRouter(prefix="/cart", tags=["cart"])


class CartItem(BaseModel):
    product_id: int
    quantity: int = 1
    title: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None


class CartUpdateItem(BaseModel):
    quantity: int


def _cart_key(user_id: int) -> str:
    return f"cart:{user_id}"


@router.get("/{user_id}")
async def get_cart(user_id: int, redis: aioredis.Redis = Depends(get_redis)):
    cart_data = await redis.get(_cart_key(user_id))
    if not cart_data:
        return {"user_id": user_id, "items": [], "total": 0.0}
    items = json.loads(cart_data)
    total = sum(item.get("price", 0) * item.get("quantity", 0) for item in items)
    return {"user_id": user_id, "items": items, "total": round(total, 2)}


@router.post("/{user_id}/items")
async def add_cart_item(
    user_id: int,
    item: CartItem,
    redis: aioredis.Redis = Depends(get_redis),
):
    cart_data = await redis.get(_cart_key(user_id))
    items = json.loads(cart_data) if cart_data else []

    existing = None
    for i in items:
        if i["product_id"] == item.product_id:
            existing = i
            break

    if existing:
        existing["quantity"] += item.quantity
    else:
        items.append(item.model_dump())

    await redis.set(_cart_key(user_id), json.dumps(items))
    total = sum(i.get("price", 0) * i.get("quantity", 0) for i in items)
    return {"user_id": user_id, "items": items, "total": round(total, 2)}


@router.put("/{user_id}/items/{item_id}")
async def update_cart_item(
    user_id: int,
    item_id: int,
    update: CartUpdateItem,
    redis: aioredis.Redis = Depends(get_redis),
):
    cart_data = await redis.get(_cart_key(user_id))
    if not cart_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found")

    items = json.loads(cart_data)
    for i in items:
        if i["product_id"] == item_id:
            i["quantity"] = update.quantity
            break
    else:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found in cart")

    await redis.set(_cart_key(user_id), json.dumps(items))
    total = sum(i.get("price", 0) * i.get("quantity", 0) for i in items)
    return {"user_id": user_id, "items": items, "total": round(total, 2)}


@router.delete("/{user_id}/items/{item_id}")
async def remove_cart_item(
    user_id: int,
    item_id: int,
    redis: aioredis.Redis = Depends(get_redis),
):
    cart_data = await redis.get(_cart_key(user_id))
    if not cart_data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart not found")

    items = json.loads(cart_data)
    items = [i for i in items if i["product_id"] != item_id]
    await redis.set(_cart_key(user_id), json.dumps(items))
    total = sum(i.get("price", 0) * i.get("quantity", 0) for i in items)
    return {"user_id": user_id, "items": items, "total": round(total, 2)}


@router.delete("/{user_id}")
async def clear_cart(user_id: int, redis: aioredis.Redis = Depends(get_redis)):
    await redis.delete(_cart_key(user_id))
    return {"user_id": user_id, "items": [], "total": 0.0}
