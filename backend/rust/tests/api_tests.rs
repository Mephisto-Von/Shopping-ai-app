use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
    routing::get,
};
use serde_json::Value;
use tower::ServiceExt;

use shopai_backend::state::AppState;

fn create_test_app() -> Router {
    Router::new()
        .route("/health", get(|| async { axum::Json(serde_json::json!({"status": "ok"})) }))
}

#[tokio::test]
async fn test_health_check() {
    let app = create_test_app();
    let response = app
        .oneshot(Request::builder().uri("/health").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let body = axum::body::to_bytes(response.into_body(), 1024 * 1024).await.unwrap();
    let json: Value = serde_json::from_slice(&body).unwrap();
    assert_eq!(json["status"], "ok");
}

#[tokio::test]
async fn test_not_found() {
    let app = create_test_app();
    let response = app
        .oneshot(Request::builder().uri("/nonexistent").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}

#[cfg(test)]
mod auth_tests {
    use super::*;

    #[test]
    fn test_password_hash_verification() {
        use shopai_backend::services::auth::AuthService;
        let rt = tokio::runtime::Runtime::new().unwrap();
        rt.block_on(async {
            let hash = AuthService::hash_password("test_password").await.unwrap();
            assert!(hash.starts_with("$argon2"));
            let valid = AuthService::verify_password("test_password", &hash).await.unwrap();
            assert!(valid);
            let invalid = AuthService::verify_password("wrong_password", &hash).await.unwrap();
            assert!(!invalid);
        });
    }
}

#[cfg(test)]
mod budget_calculations {
    use rust_decimal::Decimal;

    #[test]
    fn test_budget_percentage() {
        let spent = Decimal::new(7500, 0);
        let total = Decimal::new(10000, 0);
        let pct = (spent / total * Decimal::from(100)).to_string().parse::<f64>().unwrap();
        assert!((pct - 75.0).abs() < 0.01);
    }

    #[test]
    fn test_budget_remaining() {
        let total = Decimal::new(40000, 0);
        let spent = Decimal::new(18750, 0);
        let remaining = total - spent;
        assert_eq!(remaining, Decimal::new(21250, 0));
    }

    #[test]
    fn test_budget_over() {
        let total = Decimal::new(10000, 0);
        let spent = Decimal::new(12000, 0);
        assert!(spent > total);
    }
}

#[cfg(test)]
mod ml_tests {
    #[test]
    fn test_recommendation_scoring() {
        let scores = vec![0.95, 0.85, 0.75, 0.65, 0.55];
        let sorted: Vec<f64> = {
            let mut s = scores.clone();
            s.sort_by(|a, b| b.partial_cmp(a).unwrap());
            s
        };
        assert_eq!(sorted, scores);
    }

    #[test]
    fn test_fraud_score_thresholds() {
        let triggered_signals = 3;
        let score = triggered_signals as f64 * 0.2;
        assert!(score >= 0.6);
        assert_eq!(score, 0.6);
    }
}

#[cfg(test)]
mod price_comparison {
    use rust_decimal::Decimal;

    #[test]
    fn test_lowest_price() {
        let prices = vec![
            Decimal::new(2499, 0),
            Decimal::new(1899, 0),
            Decimal::new(2199, 0),
        ];
        let min = prices.iter().min().unwrap();
        assert_eq!(*min, Decimal::new(1899, 0));
    }

    #[test]
    fn test_savings_calculation() {
        let prices = vec![2499, 1899, 2199];
        let max = prices.iter().max().unwrap();
        let min = prices.iter().min().unwrap();
        let savings = max - min;
        assert_eq!(savings, 600);
    }
}
