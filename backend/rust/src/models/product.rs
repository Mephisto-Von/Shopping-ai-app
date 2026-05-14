use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Product {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub price: Decimal,
    pub compare_price: Option<Decimal>,
    pub category: Option<String>,
    pub subcategory: Option<String>,
    pub brand: Option<String>,
    pub image_url: Option<String>,
    pub store_id: Option<Uuid>,
    pub stock_quantity: i32,
    pub is_available: bool,
    pub attributes: Option<serde_json::Value>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Validate)]
pub struct CreateProductDto {
    #[validate(length(min = 1, message = "Product name is required"))]
    pub name: String,

    pub description: Option<String>,

    pub price: Decimal,

    pub compare_price: Option<Decimal>,

    pub category: Option<String>,
    pub subcategory: Option<String>,
    pub brand: Option<String>,
    pub image_url: Option<String>,
    pub store_id: Option<Uuid>,
    pub stock_quantity: i32,
    pub attributes: Option<serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateProductDto {
    pub name: Option<String>,
    pub description: Option<String>,
    pub price: Option<Decimal>,
    pub compare_price: Option<Decimal>,
    pub category: Option<String>,
    pub subcategory: Option<String>,
    pub brand: Option<String>,
    pub image_url: Option<String>,
    pub store_id: Option<Uuid>,
    pub stock_quantity: Option<i32>,
    pub is_available: Option<bool>,
    pub attributes: Option<serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProductResponse {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub price: Decimal,
    pub compare_price: Option<Decimal>,
    pub category: Option<String>,
    pub subcategory: Option<String>,
    pub brand: Option<String>,
    pub image_url: Option<String>,
    pub store_id: Option<Uuid>,
    pub stock_quantity: i32,
    pub is_available: bool,
    pub attributes: Option<serde_json::Value>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

impl From<Product> for ProductResponse {
    fn from(p: Product) -> Self {
        Self {
            id: p.id,
            name: p.name,
            description: p.description,
            price: p.price,
            compare_price: p.compare_price,
            category: p.category,
            subcategory: p.subcategory,
            brand: p.brand,
            image_url: p.image_url,
            store_id: p.store_id,
            stock_quantity: p.stock_quantity,
            is_available: p.is_available,
            attributes: p.attributes,
            created_at: p.created_at,
            updated_at: p.updated_at,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProductFilter {
    pub category: Option<String>,
    pub brand: Option<String>,
    pub min_price: Option<Decimal>,
    pub max_price: Option<Decimal>,
    pub store_id: Option<Uuid>,
    pub search: Option<String>,
    pub sort_by: Option<String>,
    pub sort_order: Option<String>,
    pub page: Option<u32>,
    pub per_page: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaginatedResponse<T> {
    pub data: Vec<T>,
    pub total: i64,
    pub page: u32,
    pub per_page: u32,
    pub total_pages: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PriceComparison {
    pub product_name: String,
    pub prices: Vec<StorePrice>,
    pub savings_tip: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StorePrice {
    pub store_name: String,
    pub store_id: Uuid,
    pub price: Decimal,
    pub is_available: bool,
    pub url: Option<String>,
}
