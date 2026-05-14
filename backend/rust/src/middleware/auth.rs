use axum::{
    extract::{FromRef, FromRequestParts},
    http::{StatusCode, header, request::Parts},
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;

pub use crate::services::auth::JwtClaims;
use crate::state::AppState;

impl<S> FromRequestParts<S> for JwtClaims
where
    AppState: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = Response;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let app_state = AppState::from_ref(state);

        let auth_header = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|value| value.to_str().ok())
            .ok_or_else(|| {
                (
                    StatusCode::UNAUTHORIZED,
                    Json(json!({
                        "error": {
                            "code": 401,
                            "message": "Missing authorization header"
                        }
                    })),
                )
                    .into_response()
            })?;

        let token = auth_header
            .strip_prefix("Bearer ")
            .ok_or_else(|| {
                (
                    StatusCode::UNAUTHORIZED,
                    Json(json!({
                        "error": {
                            "code": 401,
                            "message": "Invalid authorization header format"
                        }
                    })),
                )
                    .into_response()
            })?;

        let token_data = crate::services::auth::AuthService::verify_token(token, &app_state.config)
            .map_err(|_| {
                (
                    StatusCode::UNAUTHORIZED,
                    Json(json!({
                        "error": {
                            "code": 401,
                            "message": "Invalid or expired token"
                        }
                    })),
                )
                    .into_response()
            })?;

        Ok(token_data.claims)
    }
}
