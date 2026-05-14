use axum::{Json, extract::State};

use crate::error::AppError;
use crate::middleware::auth::JwtClaims;
use crate::models::user::*;
use crate::state::AppState;

pub async fn get_profile(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<UserResponse>, AppError> {
    let user_id = claims.sub;

    let user = sqlx::query_as::<_, User>("SELECT * FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_optional(&state.db)
        .await?
        .ok_or_else(|| AppError::NotFound("User not found".into()))?;

    Ok(Json(UserResponse::from(user)))
}

pub async fn update_profile(
    State(state): State<AppState>,
    claims: JwtClaims,
    Json(dto): Json<UpdateProfileDto>,
) -> Result<Json<UserResponse>, AppError> {
    let user_id = claims.sub;

    let user = sqlx::query_as::<_, User>(
        r#"
        UPDATE users
        SET full_name = COALESCE($1, full_name),
            phone = COALESCE($2, phone),
            avatar_url = COALESCE($3, avatar_url),
            updated_at = NOW()
        WHERE id = $4
        RETURNING *
        "#,
    )
    .bind(&dto.full_name)
    .bind(&dto.phone)
    .bind(&dto.avatar_url)
    .bind(user_id)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(UserResponse::from(user)))
}

#[derive(Debug, serde::Serialize, serde::Deserialize)]
pub struct UpdateProfileDto {
    pub full_name: Option<String>,
    pub phone: Option<String>,
    pub avatar_url: Option<String>,
}
