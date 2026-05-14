use axum::{Json, extract::State};
use serde_json::{json, Value};

use crate::state::AppState;

pub async fn health_check(State(_state): State<AppState>) -> Json<Value> {
    Json(json!({
        "status": "ok",
        "service": "shopai-backend",
        "version": env!("CARGO_PKG_VERSION"),
        "timestamp": chrono::Utc::now().to_rfc3339()
    }))
}

pub async fn readiness_check(State(state): State<AppState>) -> Json<Value> {
    let db_ok = sqlx::query("SELECT 1")
        .execute(&state.db)
        .await
        .is_ok();

    let redis_ok = {
        let mut conn = state.redis.clone();
        redis::cmd("PING")
            .query_async::<_, String>(&mut conn)
            .await
            .is_ok()
    };

    Json(json!({
        "status": if db_ok && redis_ok { "ready" } else { "not_ready" },
        "checks": {
            "database": db_ok,
            "redis": redis_ok
        }
    }))
}
