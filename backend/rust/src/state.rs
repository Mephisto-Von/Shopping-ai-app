use redis::aio::ConnectionManager;
use sqlx::PgPool;

use crate::config::AppConfig;

#[derive(Debug, Clone)]
pub struct AppState {
    pub db: PgPool,
    pub redis: ConnectionManager,
    pub config: AppConfig,
}

impl AppState {
    pub fn new(db: PgPool, redis: ConnectionManager, config: AppConfig) -> Self {
        Self { db, redis, config }
    }
}
