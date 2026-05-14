use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatRequest {
    pub message: String,
    pub conversation_id: Option<String>,
    pub context: Option<ChatContext>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatContext {
    pub user_id: Option<Uuid>,
    pub budget_id: Option<Uuid>,
    pub cart_id: Option<Uuid>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatResponse {
    pub reply: String,
    pub conversation_id: String,
    pub suggested_products: Option<Vec<Uuid>>,
    pub actions: Option<Vec<SuggestedAction>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SuggestedAction {
    pub action_type: String,
    pub label: String,
    pub payload: serde_json::Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecommendationRequest {
    pub user_id: Option<Uuid>,
    pub query: Option<String>,
    pub category: Option<String>,
    pub budget: Option<f64>,
    pub preferences: Option<Vec<String>>,
    pub limit: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecommendationResponse {
    pub recommendations: Vec<RecommendedProduct>,
    pub reasoning: Option<String>,
    pub personalized_message: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecommendedProduct {
    pub product_id: Uuid,
    pub product_name: String,
    pub price: f64,
    pub image_url: Option<String>,
    pub store_name: Option<String>,
    pub reason: Option<String>,
    pub score: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PriceCompareRequest {
    pub product_name: String,
    pub product_id: Option<Uuid>,
    pub stores: Option<Vec<String>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PriceCompareResponse {
    pub product_name: String,
    pub results: Vec<PriceCompareResult>,
    pub best_option: Option<String>,
    pub estimated_savings: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PriceCompareResult {
    pub store_name: String,
    pub price: f64,
    pub in_stock: bool,
    pub delivery_estimate: Option<String>,
    pub url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AIAnalysisRequest {
    pub product_id: Uuid,
    pub analysis_type: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AIAnalysisResponse {
    pub product_id: Uuid,
    pub summary: String,
    pub pros: Vec<String>,
    pub cons: Vec<String>,
    pub rating_estimate: Option<f64>,
    pub alternative_products: Option<Vec<Uuid>>,
}
