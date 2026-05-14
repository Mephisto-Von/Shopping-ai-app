import math
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_

from src.models.product import Product
from src.schemas.product import ProductSearchParams, ProductResponse, ProductListResponse


async def list_products(
    params: ProductSearchParams,
    db: AsyncSession,
) -> ProductListResponse:
    query = select(Product)

    conditions = []
    if params.query:
        like_pattern = f"%{params.query}%"
        conditions.append(
            or_(
                Product.title.ilike(like_pattern),
                Product.description.ilike(like_pattern),
                Product.tags.as_string().ilike(like_pattern),
            )
        )
    if params.category:
        conditions.append(Product.category == params.category)
    if params.brand:
        conditions.append(Product.brand == params.brand)
    if params.min_price is not None:
        conditions.append(Product.price >= params.min_price)
    if params.max_price is not None:
        conditions.append(Product.price <= params.max_price)
    if params.min_rating is not None:
        conditions.append(Product.rating >= params.min_rating)

    conditions.append(Product.status == "active")
    if conditions:
        query = query.where(and_(*conditions))

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    sort_column = {
        "price": Product.price,
        "rating": Product.rating,
        "created_at": Product.created_at,
        "title": Product.title,
    }.get(params.sort_by, Product.created_at)

    if params.sort_order == "desc":
        sort_column = sort_column.desc()
    else:
        sort_column = sort_column.asc()

    query = query.order_by(sort_column)
    query = query.offset((params.page - 1) * params.page_size).limit(params.page_size)

    result = await db.execute(query)
    products = result.scalars().all()

    items = [ProductResponse.model_validate(p) for p in products]
    total_pages = math.ceil(total / params.page_size) if total > 0 else 0

    return ProductListResponse(
        items=items,
        total=total,
        page=params.page,
        page_size=params.page_size,
        total_pages=total_pages,
    )


async def get_product(product_id: int, db: AsyncSession) -> Product:
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )
    return product


async def create_product(data: dict, db: AsyncSession) -> Product:
    product = Product(**data)
    db.add(product)
    await db.flush()
    await db.refresh(product)
    return product


async def update_product(product_id: int, data: dict, db: AsyncSession) -> Product:
    product = await get_product(product_id, db)
    for key, value in data.items():
        if hasattr(product, key) and value is not None:
            setattr(product, key, value)
    await db.flush()
    await db.refresh(product)
    return product


async def delete_product(product_id: int, db: AsyncSession):
    product = await get_product(product_id, db)
    await db.delete(product)
    await db.flush()
