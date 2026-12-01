"""Typed application settings, read from environment variables prefixed with BASERA_."""

from enum import StrEnum
from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Environment(StrEnum):
    Development = "development"
    Testing = "testing"
    Staging = "staging"
    Production = "production"


class Settings(BaseSettings):
    """All runtime configuration. Validated once at startup; secrets never live in code."""

    model_config = SettingsConfigDict(env_prefix="BASERA_", env_file=".env", extra="ignore")

    app_name: str = "Basera API"
    environment: Environment = Environment.Development
    api_prefix: str = "/api/v1"

    storage: Literal["postgres", "memory"] = "postgres"
    """'memory' runs without a database (local demos and tests)."""
    seed_demo_data: bool = False

    database_url: str = "postgresql+asyncpg://basera:basera@localhost:5432/basera"
    database_pool_size: int = Field(default=10, ge=1, le=100)
    database_statement_timeout_ms: int = Field(default=5_000, ge=100)

    redis_url: str = "redis://localhost:6379/0"

    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:3000"])
    request_timeout_seconds: float = Field(default=15.0, gt=0)
    max_page_size: int = Field(default=50, ge=1, le=200)

    @property
    def is_production(self) -> bool:
        return self.environment is Environment.Production


@lru_cache
def get_settings() -> Settings:
    """Return the cached settings instance."""
    return Settings()
