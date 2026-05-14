use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use uuid::Uuid;
use validator::Validate;

use crate::error::AppError;
use crate::middleware::auth::JwtClaims;
use crate::models::budget::*;
use crate::services::budget::BudgetService;
use crate::state::AppState;

pub async fn list_budgets(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<Vec<BudgetResponse>>, AppError> {
    let user_id = claims.sub;
    let budgets = BudgetService::list_user_budgets(&state.db, user_id).await?;
    Ok(Json(budgets))
}

pub async fn get_budget(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<Json<BudgetResponse>, AppError> {
    let user_id = claims.sub;
    let budget = BudgetService::get_budget_with_categories(&state.db, id, user_id).await?;
    Ok(Json(budget))
}

pub async fn create_budget(
    State(state): State<AppState>,
    claims: JwtClaims,
    Json(dto): Json<CreateBudgetDto>,
) -> Result<(StatusCode, Json<BudgetResponse>), AppError> {
    dto.validate()?;

    let user_id = claims.sub;
    let budget = BudgetService::create_budget(&state.db, user_id, dto).await?;
    Ok((StatusCode::CREATED, Json(budget)))
}

pub async fn update_budget(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
    Json(dto): Json<UpdateBudgetDto>,
) -> Result<Json<BudgetResponse>, AppError> {
    let user_id = claims.sub;
    let budget = BudgetService::update_budget(&state.db, id, user_id, dto).await?;
    Ok(Json(budget))
}

pub async fn delete_budget(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let user_id = claims.sub;

    let result = sqlx::query("DELETE FROM budgets WHERE id = $1 AND user_id = $2")
        .bind(id)
        .bind(user_id)
        .execute(&state.db)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound("Budget not found".into()));
    }

    Ok(StatusCode::NO_CONTENT)
}

pub async fn get_budget_alerts(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<Vec<BudgetAlert>>, AppError> {
    let user_id = claims.sub;
    let alerts = BudgetService::check_alerts(&state.db, user_id).await?;
    Ok(Json(alerts))
}

pub async fn get_budget_status(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<Json<BudgetStatus>, AppError> {
    let user_id = claims.sub;

    let budget = sqlx::query_as::<_, Budget>("SELECT * FROM budgets WHERE id = $1 AND user_id = $2")
        .bind(id)
        .bind(user_id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound("Budget not found".into()))?;

    let status = BudgetService::calculate_status(&budget);
    Ok(Json(status))
}
