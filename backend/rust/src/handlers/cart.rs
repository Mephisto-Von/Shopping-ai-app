use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use uuid::Uuid;
use validator::Validate;

use crate::error::AppError;
use crate::middleware::auth::JwtClaims;
use crate::models::cart::*;
use crate::state::AppState;

pub async fn get_cart(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<CartResponse>, AppError> {
    let user_id = claims.sub;

    let items = sqlx::query_as::<_, CartItem>(
        "SELECT * FROM cart_items WHERE user_id = $1 ORDER BY created_at DESC",
    )
    .bind(user_id)
    .fetch_all(&state.db)
    .await?;

    let mut cart_items = Vec::new();
    let mut total_items = 0;
    let mut total_price = rust_decimal::Decimal::ZERO;

    for item in &items {
        let product = sqlx::query_as::<_, crate::models::product::Product>(
            "SELECT * FROM products WHERE id = $1",
        )
        .bind(item.product_id)
        .fetch_optional(&state.db)
        .await?;

        if let Some(product) = product {
            let subtotal = product.price * rust_decimal::Decimal::from(item.quantity);
            total_price += subtotal;
            total_items += item.quantity;

            cart_items.push(CartItemResponse {
                id: item.id,
                product_id: item.product_id,
                product_name: product.name,
                product_image: product.image_url,
                price: product.price,
                quantity: item.quantity,
                subtotal,
            });
        }
    }

    Ok(Json(CartResponse {
        items: cart_items,
        total_items,
        total_price,
    }))
}

pub async fn add_to_cart(
    State(state): State<AppState>,
    claims: JwtClaims,
    Json(dto): Json<AddToCartDto>,
) -> Result<(StatusCode, Json<CartItem>), AppError> {
    dto.validate()?;

    let user_id = claims.sub;

    let product = sqlx::query_as::<_, crate::models::product::Product>(
        "SELECT * FROM products WHERE id = $1",
    )
    .bind(dto.product_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Product not found".into()))?;

    if !product.is_available || product.stock_quantity <= 0 {
        return Err(AppError::BadRequest("Product is not available".into()));
    }

    let existing = sqlx::query_as::<_, CartItem>(
        "SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2",
    )
    .bind(user_id)
    .bind(dto.product_id)
    .fetch_optional(&state.db)
    .await?;

    let cart_item = if let Some(item) = existing {
        let new_qty = item.quantity + dto.quantity;
        if new_qty > product.stock_quantity {
            return Err(AppError::BadRequest("Not enough stock available".into()));
        }

        sqlx::query_as::<_, CartItem>(
            r#"
            UPDATE cart_items SET quantity = $1, updated_at = NOW()
            WHERE id = $2
            RETURNING *
            "#,
        )
        .bind(new_qty)
        .bind(item.id)
        .fetch_one(&state.db)
        .await?
    } else {
        if dto.quantity > product.stock_quantity {
            return Err(AppError::BadRequest("Not enough stock available".into()));
        }

        sqlx::query_as::<_, CartItem>(
            r#"
            INSERT INTO cart_items (user_id, product_id, quantity)
            VALUES ($1, $2, $3)
            RETURNING *
            "#,
        )
        .bind(user_id)
        .bind(dto.product_id)
        .bind(dto.quantity)
        .fetch_one(&state.db)
        .await?
    };

    Ok((StatusCode::CREATED, Json(cart_item)))
}

pub async fn update_cart_item(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(item_id): Path<Uuid>,
    Json(dto): Json<UpdateCartItemDto>,
) -> Result<Json<CartItem>, AppError> {
    let user_id = claims.sub;

    let item = sqlx::query_as::<_, CartItem>(
        "SELECT * FROM cart_items WHERE id = $1 AND user_id = $2",
    )
    .bind(item_id)
    .bind(user_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Cart item not found".into()))?;

    if dto.quantity <= 0 {
        sqlx::query("DELETE FROM cart_items WHERE id = $1")
            .bind(item.id)
            .execute(&state.db)
            .await?;

        return Err(AppError::BadRequest("Item removed from cart".into()));
    }

    let updated = sqlx::query_as::<_, CartItem>(
        r#"
        UPDATE cart_items SET quantity = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
        "#,
    )
    .bind(dto.quantity)
    .bind(item.id)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(updated))
}

pub async fn remove_cart_item(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(item_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let user_id = claims.sub;

    let result = sqlx::query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2")
        .bind(item_id)
        .bind(user_id)
        .execute(&state.db)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound("Cart item not found".into()));
    }

    Ok(StatusCode::NO_CONTENT)
}

pub async fn clear_cart(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<StatusCode, AppError> {
    let user_id = claims.sub;

    sqlx::query("DELETE FROM cart_items WHERE user_id = $1")
        .bind(user_id)
        .execute(&state.db)
        .await?;

    Ok(StatusCode::NO_CONTENT)
}
