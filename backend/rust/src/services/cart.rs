use rust_decimal::Decimal;
use sqlx::PgPool;
use uuid::Uuid;

use crate::error::AppError;
use crate::models::cart::*;
use crate::models::product::Product;

pub struct CartService;

impl CartService {
    pub async fn get_cart_with_details(
        db: &PgPool,
        user_id: Uuid,
    ) -> Result<CartResponse, AppError> {
        let items = sqlx::query_as::<_, CartItem>(
            "SELECT * FROM cart_items WHERE user_id = $1 ORDER BY created_at DESC",
        )
        .bind(user_id)
        .fetch_all(db)
        .await?;

        let mut cart_items = Vec::new();
        let mut total_items = 0;
        let mut total_price = Decimal::ZERO;

        for item in &items {
            let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
                .bind(item.product_id)
                .fetch_optional(db)
                .await?
                .ok_or_else(|| AppError::NotFound("Product not found in cart".into()))?;

            let subtotal = product.price * Decimal::from(item.quantity);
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

        Ok(CartResponse {
            items: cart_items,
            total_items,
            total_price,
        })
    }

    pub async fn merge_guest_cart(
        db: &PgPool,
        user_id: Uuid,
        guest_items: &[AddToCartDto],
    ) -> Result<CartResponse, AppError> {
        for item in guest_items {
            let existing = sqlx::query_as::<_, CartItem>(
                "SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2",
            )
            .bind(user_id)
            .bind(item.product_id)
            .fetch_optional(db)
            .await?;

            if let Some(existing_item) = existing {
                sqlx::query(
                    "UPDATE cart_items SET quantity = quantity + $1, updated_at = NOW() WHERE id = $2",
                )
                .bind(item.quantity)
                .bind(existing_item.id)
                .execute(db)
                .await?;
            } else {
                sqlx::query(
                    "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)",
                )
                .bind(user_id)
                .bind(item.product_id)
                .bind(item.quantity)
                .execute(db)
                .await?;
            }
        }

        Self::get_cart_with_details(db, user_id).await
    }

    pub async fn add_item(
        db: &PgPool,
        user_id: Uuid,
        dto: AddToCartDto,
    ) -> Result<CartItem, AppError> {
        let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
            .bind(dto.product_id)
            .fetch_optional(db)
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
        .fetch_optional(db)
        .await?;

        if let Some(item) = existing {
            let new_qty = item.quantity + dto.quantity;
            if new_qty > product.stock_quantity {
                return Err(AppError::BadRequest("Not enough stock available".into()));
            }

            let updated = sqlx::query_as::<_, CartItem>(
                "UPDATE cart_items SET quantity = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
            )
            .bind(new_qty)
            .bind(item.id)
            .fetch_one(db)
            .await?;

            Ok(updated)
        } else {
            if dto.quantity > product.stock_quantity {
                return Err(AppError::BadRequest("Not enough stock available".into()));
            }

            let created = sqlx::query_as::<_, CartItem>(
                "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *",
            )
            .bind(user_id)
            .bind(dto.product_id)
            .bind(dto.quantity)
            .fetch_one(db)
            .await?;

            Ok(created)
        }
    }

    pub async fn clear_user_cart(db: &PgPool, user_id: Uuid) -> Result<(), AppError> {
        sqlx::query("DELETE FROM cart_items WHERE user_id = $1")
            .bind(user_id)
            .execute(db)
            .await?;

        Ok(())
    }
}
