"""Startup and shutdown: create shared resources once, close them cleanly."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import timedelta
from pathlib import Path

from fastapi import FastAPI

from app.core.config.settings import Environment, get_settings
from app.core.security.rate_limit import InMemoryRateLimiter
from app.infrastructure.database.session import create_engine, create_session_factory
from app.infrastructure.storage.object_storage import InMemoryStorage, LocalDiskStorage
from app.modules.authentication.infrastructure.adapters.argon2_hasher import Argon2PasswordHasher
from app.modules.authentication.infrastructure.adapters.jwt_tokens import JwtTokenService
from app.modules.authentication.infrastructure.adapters.log_sms_sender import LogSmsSender
from app.modules.authentication.infrastructure.persistence.memory_repositories import (
    InMemoryOtpRepository,
    InMemorySessionRepository,
)
from app.modules.properties.infrastructure.persistence.memory_repository import (
    InMemoryListingRepository,
)
from app.modules.properties.infrastructure.seed import demo_listings
from app.modules.users.public import InMemoryUserRepository, SqlUserRepository, ensure_admin


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    settings = get_settings()
    state = app.state
    fast_hash = settings.environment is Environment.Testing
    state.password_hasher = (
        Argon2PasswordHasher(time_cost=1, memory_cost=8_192)
        if fast_hash
        else Argon2PasswordHasher()
    )
    state.token_service = JwtTokenService(
        settings.jwt_secret.get_secret_value(),
        settings.jwt_issuer,
        timedelta(minutes=settings.access_token_minutes),
    )
    state.sms_sender = LogSmsSender()
    state.rate_limiter = InMemoryRateLimiter()
    state.object_storage = (
        InMemoryStorage(settings.media_base_url)
        if settings.media_storage == "memory"
        else LocalDiskStorage(Path(settings.media_root), settings.media_base_url)
    )

    admin: tuple[str, str, str] | None = None
    if settings.bootstrap_admin_email and settings.bootstrap_admin_password:
        admin = (
            settings.bootstrap_admin_email,
            state.password_hasher.hash(settings.bootstrap_admin_password.get_secret_value()),
            settings.bootstrap_admin_name,
        )

    if settings.storage == "memory":
        state.memory_listings = InMemoryListingRepository(
            demo_listings() if settings.seed_demo_data else []
        )
        state.memory_users = InMemoryUserRepository()
        state.memory_sessions = InMemorySessionRepository()
        state.memory_otps = InMemoryOtpRepository()
        if admin:
            await ensure_admin(state.memory_users, *admin)
        yield
        return
    engine = create_engine(settings)
    state.engine = engine
    state.session_factory = create_session_factory(engine)
    if admin:
        async with state.session_factory() as session, session.begin():
            await ensure_admin(SqlUserRepository(session), *admin)
    try:
        yield
    finally:
        await engine.dispose()
