from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    app_name: str = "ShopAI API"
    app_version: str = "0.1.0"
    debug: bool = False

    database_url: str = "sqlite+aiosqlite:///./shopai.db"
    redis_url: str = "redis://localhost:6379/0"
    elasticsearch_url: str = "http://localhost:9200"

    jwt_secret: str = "super-secret-jwt-key-change-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    anthropic_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None

    s3_endpoint: Optional[str] = None
    s3_access_key: Optional[str] = None
    s3_secret_key: Optional[str] = None
    s3_bucket: Optional[str] = "shopai-uploads"

    easypaisa_client_id: Optional[str] = None
    easypaisa_client_secret: Optional[str] = None
    jazzcash_client_id: Optional[str] = None
    jazzcash_client_secret: Optional[str] = None

    milvus_host: Optional[str] = "localhost"
    milvus_port: int = 19530

    enable_voice_search: bool = True
    enable_recommendations: bool = True
    enable_ocr: bool = True
    enable_wallet_sync: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
