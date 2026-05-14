use serde_json::json;
use uuid::Uuid;

use crate::error::AppError;
use crate::models::ai::*;
use crate::models::product::Product;
use crate::state::AppState;

pub struct AiService;

impl AiService {
    pub async fn chat(state: &AppState, req: ChatRequest) -> Result<ChatResponse, AppError> {
        if let Some(ref api_key) = state.config.anthropic_api_key {
            return Self::chat_with_claude(api_key, &req).await;
        }

        if let Some(ref api_key) = state.config.openai_api_key {
            return Self::chat_with_gpt(api_key, &req).await;
        }

        Err(AppError::BadRequest("No AI provider configured".into()))
    }

    async fn chat_with_claude(api_key: &str, req: &ChatRequest) -> Result<ChatResponse, AppError> {
        let client = reqwest::Client::new();

        let system_prompt = "You are ShopAI, an intelligent shopping assistant. \
            Help users find products, compare prices, manage budgets, \
            and make informed purchasing decisions. Be concise and helpful.";

        let body = json!({
            "model": "claude-3-sonnet-20241022",
            "max_tokens": 1024,
            "system": system_prompt,
            "messages": [
                {"role": "user", "content": req.message}
            ]
        });

        let response = client
            .post("https://api.anthropic.com/v1/messages")
            .header("x-api-key", api_key)
            .header("anthropic-version", "2023-06-01")
            .header("Content-Type", "application/json")
            .json(&body)
            .send()
            .await
            .map_err(|e| AppError::InternalError(format!("Claude API error: {}", e)))?;

        let data: serde_json::Value = response
            .json()
            .await
            .map_err(|e| AppError::InternalError(format!("Failed to parse Claude response: {}", e)))?;

        let reply = data["content"][0]["text"]
            .as_str()
            .unwrap_or("I'm sorry, I couldn't process that request.")
            .to_string();

        Ok(ChatResponse {
            reply,
            conversation_id: req.conversation_id.clone().unwrap_or_else(|| Uuid::new_v4().to_string()),
            suggested_products: None,
            actions: None,
        })
    }

    async fn chat_with_gpt(api_key: &str, req: &ChatRequest) -> Result<ChatResponse, AppError> {
        let client = reqwest::Client::new();

        let body = json!({
            "model": "gpt-4o",
            "max_tokens": 1024,
            "messages": [
                {
                    "role": "system",
                    "content": "You are ShopAI, an intelligent shopping assistant. \
                        Help users find products, compare prices, manage budgets, \
                        and make informed purchasing decisions. Be concise and helpful."
                },
                {"role": "user", "content": req.message}
            ]
        });

        let response = client
            .post("https://api.openai.com/v1/chat/completions")
            .header("Authorization", format!("Bearer {}", api_key))
            .header("Content-Type", "application/json")
            .json(&body)
            .send()
            .await
            .map_err(|e| AppError::InternalError(format!("OpenAI API error: {}", e)))?;

        let data: serde_json::Value = response
            .json()
            .await
            .map_err(|e| AppError::InternalError(format!("Failed to parse OpenAI response: {}", e)))?;

        let reply = data["choices"][0]["message"]["content"]
            .as_str()
            .unwrap_or("I'm sorry, I couldn't process that request.")
            .to_string();

        Ok(ChatResponse {
            reply,
            conversation_id: req.conversation_id.clone().unwrap_or_else(|| Uuid::new_v4().to_string()),
            suggested_products: None,
            actions: None,
        })
    }

    pub async fn recommend(
        state: &AppState,
        req: RecommendationRequest,
    ) -> Result<RecommendationResponse, AppError> {
        let limit = req.limit.unwrap_or(10).min(50) as i64;

        let search_pattern = req
            .query
            .as_ref()
            .map(|q| format!("%{}%", q.replace('%', "\\%")));

        let products = sqlx::query_as::<_, Product>(
            r#"
            SELECT * FROM products
            WHERE is_available = true
              AND stock_quantity > 0
              AND ($1::text IS NULL OR category = $1)
              AND ($2::numeric IS NULL OR price <= $2)
              AND ($3::text IS NULL OR name ILIKE $3 OR description ILIKE $3)
            ORDER BY
                CASE WHEN $3 IS NOT NULL AND name ILIKE $3 THEN 0 ELSE 1 END,
                created_at DESC
            LIMIT $4
            "#,
        )
        .bind(&req.category)
        .bind(req.budget.and_then(|b| rust_decimal::Decimal::try_from(b).ok()))
        .bind(search_pattern.as_ref())
        .bind(limit)
        .fetch_all(&state.db)
        .await?;

        let recommendations: Vec<RecommendedProduct> = products
            .into_iter()
            .enumerate()
            .map(|(i, p)| {
                let score = if i == 0 { 0.95 } else { 0.95 - (i as f64 * 0.05) };
                RecommendedProduct {
                    product_id: p.id,
                    product_name: p.name,
                    price: p.price.to_string().parse().unwrap_or(0.0),
                    image_url: p.image_url,
                    store_name: None,
                    reason: Some(match i {
                        0 => "Top match for your search".into(),
                        1 => "Great alternative option".into(),
                        _ => "Also recommended for you".into(),
                    }),
                    score: Some(score.max(0.1)),
                }
            })
            .collect();

        let personalized_message = if recommendations.is_empty() {
            Some("No products found matching your criteria. Try adjusting your filters.".into())
        } else {
            Some(format!(
                "Found {} products that match your preferences",
                recommendations.len()
            ))
        };

        Ok(RecommendationResponse {
            recommendations,
            reasoning: Some("Based on your preferences, budget, and product availability".into()),
            personalized_message,
        })
    }

    pub async fn compare_prices(
        state: &AppState,
        req: PriceCompareRequest,
    ) -> Result<PriceCompareResponse, AppError> {
        let search_pattern = format!("%{}%", req.product_name.replace('%', "\\%"));

        let products = sqlx::query_as::<_, Product>(
            r#"
            SELECT p.* FROM products p
            WHERE ($1::uuid IS NULL OR p.id = $1)
               OR p.name ILIKE $2
            ORDER BY p.price ASC
            "#,
        )
        .bind(req.product_id)
        .bind(&search_pattern)
        .fetch_all(&state.db)
        .await?;

        if products.is_empty() {
            return Err(AppError::NotFound("No products found for comparison".into()));
        }

        let mut results = Vec::new();

        for product in &products {
            if let Some(store_id) = product.store_id {
                let store = sqlx::query_as::<_, crate::models::store::Store>(
                    "SELECT * FROM stores WHERE id = $1",
                )
                .bind(store_id)
                .fetch_optional(&state.db)
                .await?;

                if let Some(ref store) = store {
                    if let Some(ref stores_filter) = req.stores {
                        if !stores_filter.iter().any(|s| s.eq_ignore_ascii_case(&store.name)) {
                            continue;
                        }
                    }

                    results.push(PriceCompareResult {
                        store_name: store.name.clone(),
                        price: product.price.to_string().parse().unwrap_or(0.0),
                        in_stock: product.is_available && product.stock_quantity > 0,
                        delivery_estimate: None,
                        url: store.website.clone(),
                    });
                }
            }
        }

        let best_option = results
            .iter()
            .filter(|r| r.in_stock)
            .min_by(|a, b| a.price.partial_cmp(&b.price).unwrap_or(std::cmp::Ordering::Equal))
            .map(|r| r.store_name.clone());

        let estimated_savings = if results.len() >= 2 {
            let prices: Vec<f64> = results.iter().map(|r| r.price).collect();
            let max = prices.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
            let min = prices.iter().cloned().fold(f64::INFINITY, f64::min);
            Some(max - min)
        } else {
            None
        };

        Ok(PriceCompareResponse {
            product_name: req.product_name,
            results,
            best_option,
            estimated_savings,
        })
    }

    pub async fn analyze_product(
        state: &AppState,
        req: AIAnalysisRequest,
    ) -> Result<AIAnalysisResponse, AppError> {
        let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
            .bind(req.product_id)
            .fetch_optional(&state.db)
            .await?
            .ok_or_else(|| AppError::NotFound("Product not found".into()))?;

        let similar = sqlx::query_as::<_, Product>(
            r#"
            SELECT * FROM products
            WHERE category = $1 AND id != $2 AND is_available = true
            ORDER BY price ASC
            LIMIT 5
            "#,
        )
        .bind(&product.category)
        .bind(product.id)
        .fetch_all(&state.db)
        .await?;

        let alternative_ids: Vec<Uuid> = similar.iter().map(|p| p.id).collect();

        let summary = format!(
            "{} is {} at {}. It is {} and has {} units in stock.",
            product.name,
            product
                .description
                .as_deref()
                .unwrap_or("a product"),
            product.price,
            if product.is_available {
                "available"
            } else {
                "currently unavailable"
            },
            product.stock_quantity
        );

        Ok(AIAnalysisResponse {
            product_id: product.id,
            summary,
            pros: vec![
                format!("Competitive pricing at {}", product.price),
                format!("Brand: {}", product.brand.as_deref().unwrap_or("Various")),
            ],
            cons: vec![],
            rating_estimate: Some(4.0),
            alternative_products: Some(alternative_ids),
        })
    }
}
