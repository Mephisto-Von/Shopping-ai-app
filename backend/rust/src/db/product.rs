use rust_decimal::Decimal;
use sqlx::PgPool;
use uuid::Uuid;

use super::Product;

pub async fn get_product_by_id(db: &PgPool, product_id: Uuid) -> Result<Option<Product>, sqlx::Error> {
    sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(product_id)
        .fetch_optional(db)
        .await
}

pub async fn list_products(
    db: &PgPool,
    category: Option<&str>,
    brand: Option<&str>,
    min_price: Option<Decimal>,
    max_price: Option<Decimal>,
    store_id: Option<Uuid>,
    search: Option<&str>,
    sort_column: &str,
    sort_order: &str,
    limit: i64,
    offset: i64,
) -> Result<Vec<Product>, sqlx::Error> {
    let search_pattern = search.map(|s| format!("%{}%", s.replace('%', "\\%")));
    let query = format!(
        r#"
        SELECT * FROM products
        WHERE ($1::text IS NULL OR category = $1)
          AND ($2::text IS NULL OR brand = $2)
          AND ($3::numeric IS NULL OR price >= $3)
          AND ($4::numeric IS NULL OR price <= $4)
          AND ($5::uuid IS NULL OR store_id = $5)
          AND ($6::text IS NULL OR name ILIKE $6 OR description ILIKE $6 OR brand ILIKE $6)
        ORDER BY {} {}
        LIMIT $7 OFFSET $8
        "#,
        sort_column, sort_order
    );
    sqlx::query_as::<_, Product>(&query)
        .bind(category)
        .bind(brand)
        .bind(min_price)
        .bind(max_price)
        .bind(store_id)
        .bind(search_pattern.as_deref())
        .bind(limit)
        .bind(offset)
        .fetch_all(db)
        .await
}

pub async fn count_products(
    db: &PgPool,
    category: Option<&str>,
    brand: Option<&str>,
    min_price: Option<Decimal>,
    max_price: Option<Decimal>,
    store_id: Option<Uuid>,
    search: Option<&str>,
) -> Result<i64, sqlx::Error> {
    let search_pattern = search.map(|s| format!("%{}%", s.replace('%', "\\%")));
    sqlx::query_scalar::<_, i64>(
        r#"
        SELECT COUNT(*) FROM products
        WHERE ($1::text IS NULL OR category = $1)
          AND ($2::text IS NULL OR brand = $2)
          AND ($3::numeric IS NULL OR price >= $3)
          AND ($4::numeric IS NULL OR price <= $4)
          AND ($5::uuid IS NULL OR store_id = $5)
          AND ($6::text IS NULL OR name ILIKE $6 OR description ILIKE $6 OR brand ILIKE $6)
        "#,
    )
    .bind(category)
    .bind(brand)
    .bind(min_price)
    .bind(max_price)
    .bind(store_id)
    .bind(search_pattern.as_deref())
    .fetch_one(db)
    .await
}

pub async fn update_product_stock(
    db: &PgPool,
    product_id: Uuid,
    quantity_delta: i32,
) -> Result<Product, sqlx::Error> {
    sqlx::query_as::<_, Product>(
        r#"
        UPDATE products
        SET stock_quantity = stock_quantity + $1,
            is_available = CASE WHEN stock_quantity + $1 > 0 THEN true ELSE false END,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
        "#,
    )
    .bind(quantity_delta)
    .bind(product_id)
    .fetch_one(db)
    .await
}

pub async fn get_products_by_ids(
    db: &PgPool,
    ids: &[Uuid],
) -> Result<Vec<Product>, sqlx::Error> {
    sqlx::query_as::<_, Product>(
        r#"
        SELECT * FROM products
        WHERE id = ANY($1)
        "#,
    )
    .bind(ids)
    .fetch_all(db)
    .await
}

pub async fn get_products_by_category(
    db: &PgPool,
    category: &str,
    exclude_id: Uuid,
    limit: i64,
) -> Result<Vec<Product>, sqlx::Error> {
    sqlx::query_as::<_, Product>(
        r#"
        SELECT * FROM products
        WHERE category = $1 AND id != $2 AND is_available = true AND stock_quantity > 0
        ORDER BY price ASC
        LIMIT $3
        "#,
    )
    .bind(category)
    .bind(exclude_id)
    .bind(limit)
    .fetch_all(db)
    .await
}
