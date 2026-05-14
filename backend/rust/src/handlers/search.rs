use axum::{Json, extract::State};
use serde::Deserialize;
use uuid::Uuid;

use rust_decimal::Decimal;

use crate::error::AppError;
use crate::models::product::{Product, ProductResponse, PaginatedResponse};
use crate::state::AppState;

#[derive(Debug, Deserialize)]
pub struct SearchQuery {
    pub q: Option<String>,
    pub category: Option<String>,
    pub brand: Option<String>,
    pub min_price: Option<Decimal>,
    pub max_price: Option<Decimal>,
    pub store_id: Option<Uuid>,
    pub in_stock: Option<bool>,
    pub sort_by: Option<String>,
    pub sort_order: Option<String>,
    pub page: Option<u32>,
    pub per_page: Option<u32>,
}

pub async fn search_products(
    State(state): State<AppState>,
    query: axum::extract::Query<SearchQuery>,
) -> Result<Json<PaginatedResponse<ProductResponse>>, AppError> {
    let q = query.q.as_ref();
    let page = query.page.unwrap_or(1).max(1);
    let per_page = query.per_page.unwrap_or(20).min(100);
    let offset = ((page - 1) * per_page) as i64;
    let search_pattern = q.map(|s| format!("%{}%", s.replace('%', "\\%")));

    let sort_column = match query.sort_by.as_deref() {
        Some("price") => "price",
        Some("name") => "name",
        Some("rating") => "created_at",
        _ => "created_at",
    };
    let sort_order = match query.sort_order.as_deref() {
        Some("asc") => "ASC",
        _ => "DESC",
    };
    let order_by = format!("{} {}", sort_column, sort_order);

    let in_stock_filter = query.in_stock.unwrap_or(false);
    let availability_clause = if in_stock_filter {
        "AND stock_quantity > 0"
    } else {
        ""
    };

    let products = sqlx::query_as::<_, Product>(&format!(
        r#"
        SELECT * FROM products
        WHERE ($1::text IS NULL OR category = $1)
          AND ($2::text IS NULL OR brand = $2)
          AND ($3::numeric IS NULL OR price >= $3)
          AND ($4::numeric IS NULL OR price <= $4)
          AND ($5::uuid IS NULL OR store_id = $5)
          AND ($6::text IS NULL OR name ILIKE $6 OR description ILIKE $6 OR brand ILIKE $6)
          {}
        ORDER BY {}
        LIMIT $7 OFFSET $8
        "#,
        availability_clause, order_by
    ))
    .bind(&query.category)
    .bind(&query.brand)
    .bind(query.min_price)
    .bind(query.max_price)
    .bind(query.store_id)
    .bind(search_pattern.as_ref())
    .bind(per_page as i64)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    let total = sqlx::query_scalar::<_, i64>(&format!(
        r#"
        SELECT COUNT(*) FROM products
        WHERE ($1::text IS NULL OR category = $1)
          AND ($2::text IS NULL OR brand = $2)
          AND ($3::numeric IS NULL OR price >= $3)
          AND ($4::numeric IS NULL OR price <= $4)
          AND ($5::uuid IS NULL OR store_id = $5)
          AND ($6::text IS NULL OR name ILIKE $6 OR description ILIKE $6 OR brand ILIKE $6)
          {}
        "#,
        availability_clause
    ))
    .bind(&query.category)
    .bind(&query.brand)
    .bind(query.min_price)
    .bind(query.max_price)
    .bind(query.store_id)
    .bind(search_pattern.as_ref())
    .fetch_one(&state.db)
    .await?;

    let total_pages = (total as f64 / per_page as f64).ceil() as u32;

    Ok(Json(PaginatedResponse {
        data: products.into_iter().map(ProductResponse::from).collect(),
        total,
        page,
        per_page,
        total_pages,
    }))
}
