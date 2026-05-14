use axum::{
    Json,
    extract::State,
    http::StatusCode,
};
use serde_json::json;
use uuid::Uuid;
use validator::Validate;

use crate::error::AppError;
use crate::middleware::auth::JwtClaims;
use crate::models::user::*;
use crate::services::auth::AuthService;
use crate::state::AppState;

pub async fn signup(
    State(state): State<AppState>,
    Json(dto): Json<CreateUserDto>,
) -> Result<(StatusCode, Json<serde_json::Value>), AppError> {
    dto.validate()?;

    let existing = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM users WHERE email = $1")
        .bind(&dto.email)
        .fetch_one(&state.db)
        .await?;

    if existing > 0 {
        return Err(AppError::BadRequest("Email already registered".into()));
    }

    let password_hash = AuthService::hash_password(&dto.password).await?;

    let user = sqlx::query_as::<_, User>(
        r#"
        INSERT INTO users (email, password_hash, full_name, phone)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        "#,
    )
    .bind(&dto.email)
    .bind(&password_hash)
    .bind(&dto.full_name)
    .bind(&dto.phone)
    .fetch_one(&state.db)
    .await?;

    let tokens = AuthService::generate_tokens(&user, &state.config)?;

    Ok((
        StatusCode::CREATED,
        Json(json!({
            "user": UserResponse::from(user),
            "tokens": tokens
        })),
    ))
}

pub async fn login(
    State(state): State<AppState>,
    Json(dto): Json<LoginDto>,
) -> Result<Json<serde_json::Value>, AppError> {
    dto.validate()?;

    let user = sqlx::query_as::<_, User>("SELECT * FROM users WHERE email = $1")
        .bind(&dto.email)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::Unauthorized("Invalid email or password".into()))?;

    if !user.is_active {
        return Err(AppError::Forbidden("Account is deactivated".into()));
    }

    let valid = AuthService::verify_password(&dto.password, &user.password_hash).await?;
    if !valid {
        return Err(AppError::Unauthorized("Invalid email or password".into()));
    }

    let tokens = AuthService::generate_tokens(&user, &state.config)?;

    Ok(Json(json!({
        "user": UserResponse::from(user),
        "tokens": tokens
    })))
}

pub async fn refresh(
    State(state): State<AppState>,
    Json(dto): Json<RefreshTokenDto>,
) -> Result<Json<serde_json::Value>, AppError> {
    let tokens = AuthService::refresh_tokens(&dto.refresh_token, &state.db, &state.config).await?;

    Ok(Json(json!({ "tokens": tokens })))
}

pub async fn logout(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<serde_json::Value>, AppError> {
    sqlx::query("DELETE FROM refresh_tokens WHERE user_id = $1")
        .bind(claims.sub)
        .execute(&state.db)
        .await?;

    Ok(Json(json!({ "message": "Logged out successfully" })))
}
