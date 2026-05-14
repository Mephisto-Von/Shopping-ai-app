use axum::{Json, extract::State};
use uuid::Uuid;

use crate::error::AppError;
use crate::models::ai::*;
use crate::services::ai::AiService;
use crate::state::AppState;

pub async fn chat(
    State(state): State<AppState>,
    Json(req): Json<ChatRequest>,
) -> Result<Json<ChatResponse>, AppError> {
    if state.config.anthropic_api_key.is_none() && state.config.openai_api_key.is_none() {
        return Err(AppError::BadRequest(
            "AI service is not configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY.".into(),
        ));
    }

    let response = AiService::chat(&state, req).await?;
    Ok(Json(response))
}

pub async fn recommend(
    State(state): State<AppState>,
    Json(req): Json<RecommendationRequest>,
) -> Result<Json<RecommendationResponse>, AppError> {
    if !state.config.enable_ai_recommendations {
        return Err(AppError::Forbidden("AI recommendations are disabled".into()));
    }

    let response = AiService::recommend(&state, req).await?;
    Ok(Json(response))
}

pub async fn compare_prices(
    State(state): State<AppState>,
    Json(req): Json<PriceCompareRequest>,
) -> Result<Json<PriceCompareResponse>, AppError> {
    if !state.config.enable_price_comparison {
        return Err(AppError::Forbidden("Price comparison is disabled".into()));
    }

    let response = AiService::compare_prices(&state, req).await?;
    Ok(Json(response))
}

pub async fn analyze_product(
    State(state): State<AppState>,
    Json(req): Json<AIAnalysisRequest>,
) -> Result<Json<AIAnalysisResponse>, AppError> {
    let response = AiService::analyze_product(&state, req).await?;
    Ok(Json(response))
}
