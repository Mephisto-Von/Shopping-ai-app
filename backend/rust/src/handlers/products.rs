use axum::{
    Json,
    extract::{Path, Query, State},
    http::StatusCode,
};
use uuid::Uuid;
use validator::Validate;

use crate::error::AppError;
use crate::models::product::*;
use crate::state::AppState;

pub async fn list_products(
    State(state): State<AppState>,
    Query(filter): Query<ProductFilter>,
) -> Result<Json<PaginatedResponse<ProductResponse>>, AppError> {
    let page = filter.page.unwrap_or(1).max(1);
    let per_page = filter.per_page.unwrap_or(20).min(100);
    let offset = ((page - 1) * per_page) as i64;

    let search_pattern = filter
        .search
        .as_ref()
        .map(|s| format!("%{}%", s.replace('%', "\\%")))
        .unwrap_or_default();

    let sort_column = match filter.sort_by.as_deref() {
        Some("price") => "price",
        Some("name") => "name",
        Some("created_at") => "created_at",
        _ => "created_at",
    };
    let sort_order = match filter.sort_order.as_deref() {
        Some("asc") => "ASC",
        _ => "DESC",
    };

    let order_by = format!("{} {}", sort_column, sort_order);

    let products = sqlx::query_as::<_, Product>(&format!(
        r#"
        SELECT * FROM products
        WHERE ($1::text IS NULL OR category = $1)
          AND ($2::text IS NULL OR brand = $2)
          AND ($3::numeric IS NULL OR price >= $3)
          AND ($4::numeric IS NULL OR price <= $4)
          AND ($5::uuid IS NULL OR store_id = $5)
          AND ($6::text IS NULL OR name ILIKE $6 OR description ILIKE $6 OR brand ILIKE $6)
        ORDER BY {}
        LIMIT $7 OFFSET $8
        "#,
        order_by
    ))
    .bind(&filter.category)
    .bind(&filter.brand)
    .bind(filter.min_price)
    .bind(filter.max_price)
    .bind(filter.store_id)
    .bind(if filter.search.is_some() {
        Some(&search_pattern)
    } else {
        None
    })
    .bind(per_page as i64)
    .bind(offset)
    .fetch_all(&state.db)
    .await?;

    let total = sqlx::query_scalar::<_, i64>(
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
    .bind(&filter.category)
    .bind(&filter.brand)
    .bind(filter.min_price)
    .bind(filter.max_price)
    .bind(filter.store_id)
    .bind(if filter.search.is_some() {
        Some(&search_pattern)
    } else {
        None
    })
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

pub async fn get_product(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<ProductResponse>, AppError> {
    let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?;

    Ok(Json(ProductResponse::from(product)))
}

pub async fn create_product(
    State(state): State<AppState>,
    Json(dto): Json<CreateProductDto>,
) -> Result<(StatusCode, Json<ProductResponse>), AppError> {
    dto.validate()?;

    let product = sqlx::query_as::<_, Product>(
        r#"
        INSERT INTO products (name, description, price, compare_price, category, subcategory, brand, image_url, store_id, stock_quantity, attributes)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
        "#,
    )
    .bind(&dto.name)
    .bind(&dto.description)
    .bind(dto.price)
    .bind(dto.compare_price)
    .bind(&dto.category)
    .bind(&dto.subcategory)
    .bind(&dto.brand)
    .bind(&dto.image_url)
    .bind(dto.store_id)
    .bind(dto.stock_quantity)
    .bind(&dto.attributes)
    .fetch_one(&state.db)
    .await?;

    Ok((StatusCode::CREATED, Json(ProductResponse::from(product))))
}

pub async fn update_product(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(dto): Json<UpdateProductDto>,
) -> Result<Json<ProductResponse>, AppError> {
    let existing = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound("Product not found".into()))?;

    let name = dto.name.unwrap_or(existing.name);
    let description = dto.description.or(existing.description);
    let price = dto.price.unwrap_or(existing.price);
    let compare_price = dto.compare_price.or(existing.compare_price);
    let category = dto.category.or(existing.category);
    let subcategory = dto.subcategory.or(existing.subcategory);
    let brand = dto.brand.or(existing.brand);
    let image_url = dto.image_url.or(existing.image_url);
    let store_id = dto.store_id.or(existing.store_id);
    let stock_quantity = dto.stock_quantity.unwrap_or(existing.stock_quantity);
    let is_available = dto.is_available.unwrap_or(existing.is_available);
    let attributes = dto.attributes.or(existing.attributes);

    let product = sqlx::query_as::<_, Product>(
        r#"
        UPDATE products SET
            name = $1, description = $2, price = $3, compare_price = $4,
            category = $5, subcategory = $6, brand = $7, image_url = $8,
            store_id = $9, stock_quantity = $10, is_available = $11,
            attributes = $12, updated_at = NOW()
        WHERE id = $13
        RETURNING *
        "#,
    )
    .bind(name)
    .bind(description)
    .bind(price)
    .bind(compare_price)
    .bind(category)
    .bind(subcategory)
    .bind(brand)
    .bind(image_url)
    .bind(store_id)
    .bind(stock_quantity)
    .bind(is_available)
    .bind(attributes)
    .bind(id)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(ProductResponse::from(product)))
}

pub async fn delete_product(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let result = sqlx::query("DELETE FROM products WHERE id = $1")
        .bind(id)
        .execute(&state.db)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound("Product not found".into()));
    }

    Ok(StatusCode::NO_CONTENT)
}
