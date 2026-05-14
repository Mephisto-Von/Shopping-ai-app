use rust_decimal::Decimal;
use sqlx::PgPool;
use uuid::Uuid;

use crate::error::AppError;
use crate::models::product::{
    PriceComparison, Product, ProductFilter, ProductResponse, StorePrice,
};

pub struct ProductService;

impl ProductService {
    pub async fn get_product_by_id(db: &PgPool, id: Uuid) -> Result<Product, AppError> {
        let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
            .bind(id)
            .fetch_optional(db)
            .await?
            .ok_or_else(|| AppError::NotFound("Product not found".into()))?;

        Ok(product)
    }

    pub async fn compare_prices(
        db: &PgPool,
        product_name: &str,
        product_id: Option<Uuid>,
    ) -> Result<PriceComparison, AppError> {
        let search_pattern = format!("%{}%", product_name.replace('%', "\\%"));

        let products = sqlx::query_as::<_, Product>(
            r#"
            SELECT p.* FROM products p
            WHERE ($1::uuid IS NULL OR p.id = $1)
               OR p.name ILIKE $2
            ORDER BY p.price ASC
            "#,
        )
        .bind(product_id)
        .bind(&search_pattern)
        .fetch_all(db)
        .await?;

        if products.is_empty() {
            return Err(AppError::NotFound("No products found".into()));
        }

        let mut prices = Vec::new();

        for product in &products {
            if let Some(store_id) = product.store_id {
                let store = sqlx::query_as::<_, crate::models::store::Store>(
                    "SELECT * FROM stores WHERE id = $1",
                )
                .bind(store_id)
                .fetch_optional(db)
                .await?;

                if let Some(store) = store {
                    prices.push(StorePrice {
                        store_name: store.name,
                        store_id,
                        price: product.price,
                        is_available: product.is_available && product.stock_quantity > 0,
                        url: store.website,
                    });
                }
            }
        }

        let min_price = prices.iter().map(|p| p.price).min();
        let savings_tip = min_price.map(|min| {
            let max = prices.iter().map(|p| p.price).max().unwrap_or(min);
            let savings = max - min;
            format!(
                "You can save up to {} by choosing the cheapest option",
                savings
            )
        });

        Ok(PriceComparison {
            product_name: products[0].name.clone(),
            prices,
            savings_tip,
        })
    }

    pub async fn search_suggestions(
        db: &PgPool,
        query: &str,
        limit: u32,
    ) -> Result<Vec<String>, AppError> {
        let pattern = format!("%{}%", query.replace('%', "\\%"));
        let limit = limit.min(10) as i64;

        let suggestions = sqlx::query_scalar::<_, String>(
            r#"
            SELECT DISTINCT name FROM products
            WHERE name ILIKE $1
            LIMIT $2
            "#,
        )
        .bind(&pattern)
        .bind(limit)
        .fetch_all(db)
        .await?;

        Ok(suggestions)
    }
}
