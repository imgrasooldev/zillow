"""Typed application settings, read from environment variables prefixed with BASERA_."""

import os
import secrets
from enum import StrEnum
from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr, model_validator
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

    jwt_secret: SecretStr = Field(default_factory=lambda: SecretStr(secrets.token_urlsafe(48)))
    """Must be set in staging and production. A random dev value changes on every restart."""
    jwt_issuer: str = "basera"
    access_token_minutes: int = Field(default=15, ge=1, le=60)
    refresh_token_days: int = Field(default=30, ge=1, le=90)
    otp_minutes: int = Field(default=5, ge=1, le=15)
    otp_max_attempts: int = Field(default=5, ge=1, le=10)
    expose_otp_in_response: bool = False
    """Development only: return the OTP in the API response instead of sending an SMS."""

    bootstrap_admin_email: str | None = None
    bootstrap_admin_password: SecretStr | None = None
    """If both are set, this account is created (or promoted) as an admin at startup."""
    bootstrap_admin_name: str = "Basera admin"

    media_storage: Literal["local", "memory"] = "local"
    """Where uploaded photos go. S3 + CDN comes later behind the same interface."""
    media_root: str = ".media"
    media_base_url: str = "http://localhost:8000/media"
    max_photo_mb: int = Field(default=12, ge=1, le=50)

    @model_validator(mode="after")
    def _require_real_secrets(self) -> "Settings":
        if self.environment in {Environment.Staging, Environment.Production}:
            if "BASERA_JWT_SECRET" not in os.environ or len(self.jwt_secret) < 32:
                raise ValueError("BASERA_JWT_SECRET (32+ chars) is required outside development")
            if self.expose_otp_in_response:
                raise ValueError("expose_otp_in_response is not allowed outside development")
        return self

    @property
    def is_production(self) -> bool:
        return self.environment is Environment.Production


@lru_cache
def get_settings() -> Settings:
    """Return the cached settings instance."""
    return Settings()
