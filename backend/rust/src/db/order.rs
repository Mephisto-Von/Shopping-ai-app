use rust_decimal::Decimal;
use sqlx::PgPool;
use uuid::Uuid;

use super::{Order, OrderItem};

pub async fn create_order(
    db: &PgPool,
    user_id: Uuid,
    total_amount: Decimal,
    shipping_address: Option<&str>,
    payment_method: Option<&str>,
    notes: Option<&str>,
) -> Result<Order, sqlx::Error> {
    sqlx::query_as::<_, Order>(
        r#"
        INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, notes)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        "#,
    )
    .bind(user_id)
    .bind(total_amount)
    .bind(shipping_address)
    .bind(payment_method)
    .bind(notes)
    .fetch_one(db)
    .await
}

pub async fn create_order_items(
    db: &PgPool,
    order_id: Uuid,
    items: &[(Uuid, i32, Decimal)],
) -> Result<(), sqlx::Error> {
    for (product_id, quantity, unit_price) in items {
        sqlx::query(
            r#"
            INSERT INTO order_items (order_id, product_id, quantity, unit_price)
            VALUES ($1, $2, $3, $4)
            "#,
        )
        .bind(order_id)
        .bind(product_id)
        .bind(quantity)
        .bind(unit_price)
        .execute(db)
        .await?;
    }
    Ok(())
}

pub async fn get_order_by_id(db: &PgPool, order_id: Uuid) -> Result<Option<Order>, sqlx::Error> {
    sqlx::query_as::<_, Order>("SELECT * FROM orders WHERE id = $1")
        .bind(order_id)
        .fetch_optional(db)
        .await
}

pub async fn get_order_items(
    db: &PgPool,
    order_id: Uuid,
) -> Result<Vec<OrderItem>, sqlx::Error> {
    sqlx::query_as::<_, OrderItem>(
        "SELECT * FROM order_items WHERE order_id = $1",
    )
    .bind(order_id)
    .fetch_all(db)
    .await
}

pub async fn list_user_orders(
    db: &PgPool,
    user_id: Uuid,
    limit: i64,
    offset: i64,
) -> Result<Vec<Order>, sqlx::Error> {
    sqlx::query_as::<_, Order>(
        r#"
        SELECT * FROM orders
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
        "#,
    )
    .bind(user_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(db)
    .await
}

pub async fn update_order_status(
    db: &PgPool,
    order_id: Uuid,
    status: &str,
) -> Result<Order, sqlx::Error> {
    sqlx::query_as::<_, Order>(
        r#"
        UPDATE orders SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
        "#,
    )
    .bind(status)
    .bind(order_id)
    .fetch_one(db)
    .await
}

pub async fn count_user_orders(db: &PgPool, user_id: Uuid) -> Result<i64, sqlx::Error> {
    sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM orders WHERE user_id = $1")
        .bind(user_id)
        .fetch_one(db)
        .await
}
