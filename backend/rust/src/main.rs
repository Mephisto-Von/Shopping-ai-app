use std::net::SocketAddr;
use std::time::Duration;

use axum::{
    Router,
    extract::FromRef,
    routing::{delete, get, post, put},
};
use redis::aio::ConnectionManager;
use tower_http::cors::{Any, CorsLayer};
use tower_http::trace::TraceLayer;
use tracing::info;

use shopai_backend::config::AppConfig;
use shopai_backend::db::init_db;
use shopai_backend::state::AppState;

#[derive(Clone)]
struct RouterState {
    app_state: AppState,
}

impl FromRef<RouterState> for AppState {
    fn from_ref(state: &RouterState) -> Self {
        state.app_state.clone()
    }
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "shopai_backend=debug,tower_http=debug".into()),
        )
        .init();

    info!("Loading configuration...");
    let config = AppConfig::from_env().expect("Failed to load configuration");

    info!("Connecting to database...");
    let db = init_db(&config.database_url).await?;

    info!("Connecting to Redis...");
    let redis_client = redis::Client::open(config.redis_url.clone()).expect("Invalid Redis URL");
    let redis = ConnectionManager::new(redis_client)
        .await
        .expect("Failed to connect to Redis");

    let app_state = AppState::new(db, redis, config);

    let router_state = RouterState {
        app_state: app_state.clone(),
    };

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = Router::new()
        // Health
        .route("/health", get(shopai_backend::handlers::health::health_check))
        .route("/health/readiness", get(shopai_backend::handlers::health::readiness_check))
        // Auth
        .route("/api/v1/auth/signup", post(shopai_backend::handlers::auth::signup))
        .route("/api/v1/auth/login", post(shopai_backend::handlers::auth::login))
        .route("/api/v1/auth/refresh", post(shopai_backend::handlers::auth::refresh))
        .route("/api/v1/auth/logout", post(shopai_backend::handlers::auth::logout))
        // Products
        .route("/api/v1/products", get(shopai_backend::handlers::products::list_products))
        .route("/api/v1/products", post(shopai_backend::handlers::products::create_product))
        .route("/api/v1/products/{id}", get(shopai_backend::handlers::products::get_product))
        .route("/api/v1/products/{id}", put(shopai_backend::handlers::products::update_product))
        .route("/api/v1/products/{id}", delete(shopai_backend::handlers::products::delete_product))
        // Cart
        .route("/api/v1/cart", get(shopai_backend::handlers::cart::get_cart))
        .route("/api/v1/cart/items", post(shopai_backend::handlers::cart::add_to_cart))
        .route("/api/v1/cart/items/{item_id}", put(shopai_backend::handlers::cart::update_cart_item))
        .route("/api/v1/cart/items/{item_id}", delete(shopai_backend::handlers::cart::remove_cart_item))
        .route("/api/v1/cart", delete(shopai_backend::handlers::cart::clear_cart))
        // Search
        .route("/api/v1/search", get(shopai_backend::handlers::search::search_products))
        // AI
        .route("/api/v1/ai/chat", post(shopai_backend::handlers::ai::chat))
        .route("/api/v1/ai/recommend", post(shopai_backend::handlers::ai::recommend))
        .route("/api/v1/ai/compare-prices", post(shopai_backend::handlers::ai::compare_prices))
        .route("/api/v1/ai/analyze", post(shopai_backend::handlers::ai::analyze_product))
        // Budgets
        .route("/api/v1/budgets", get(shopai_backend::handlers::budget::list_budgets))
        .route("/api/v1/budgets", post(shopai_backend::handlers::budget::create_budget))
        .route("/api/v1/budgets/{id}", get(shopai_backend::handlers::budget::get_budget))
        .route("/api/v1/budgets/{id}", put(shopai_backend::handlers::budget::update_budget))
        .route("/api/v1/budgets/{id}", delete(shopai_backend::handlers::budget::delete_budget))
        .route("/api/v1/budgets/{id}/status", get(shopai_backend::handlers::budget::get_budget_status))
        .route("/api/v1/budgets/alerts", get(shopai_backend::handlers::budget::get_budget_alerts))
        // Users
        .route("/api/v1/users/profile", get(shopai_backend::handlers::users::get_profile))
        .route("/api/v1/users/profile", put(shopai_backend::handlers::users::update_profile))
        // Middleware
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .with_state(router_state);

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    info!("Starting server on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await?;

    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await?;

    Ok(())
}

async fn shutdown_signal() {
    let ctrl_c = async {
        tokio::signal::ctrl_c()
            .await
            .expect("Failed to install Ctrl+C handler");
    };

    #[cfg(unix)]
    let terminate = async {
        tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
            .expect("Failed to install SIGTERM handler")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }

    info!("Shutdown signal received, starting graceful shutdown...");
}
