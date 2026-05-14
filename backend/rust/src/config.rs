use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct AppConfig {
    pub database_url: String,
    pub jwt_secret: String,
    pub redis_url: String,
    pub anthropic_api_key: Option<String>,
    pub openai_api_key: Option<String>,
    pub easypaisa_client_id: Option<String>,
    pub easypaisa_client_secret: Option<String>,
    pub jazzcash_client_id: Option<String>,
    pub jazzcash_client_secret: Option<String>,
    pub milvus_host: Option<String>,
    pub milvus_port: Option<u16>,

    // Feature flags
    pub enable_ai_recommendations: bool,
    pub enable_price_comparison: bool,
    pub enable_payment_integration: bool,
    pub enable_budget_alerts: bool,
}

impl AppConfig {
    pub fn from_env() -> Result<Self, config::ConfigError> {
        dotenvy::dotenv().ok();

        let cfg = config::Config::builder()
            .add_source(config::Environment::default())
            .build()?;

        cfg.try_deserialize()
    }

    pub fn milvus_address(&self) -> String {
        let host = self.milvus_host.as_deref().unwrap_or("localhost");
        let port = self.milvus_port.unwrap_or(19530);
        format!("{}:{}", host, port)
    }
}
