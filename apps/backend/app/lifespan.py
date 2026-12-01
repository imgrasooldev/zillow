"""Startup and shutdown: create shared resources once, close them cleanly."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.config.settings import get_settings
from app.infrastructure.database.session import create_engine, create_session_factory
from app.modules.properties.infrastructure.persistence.memory_repository import (
    InMemoryListingRepository,
)
from app.modules.properties.infrastructure.seed import demo_listings


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None]:
    settings = get_settings()
    if settings.storage == "memory":
        seed = demo_listings() if settings.seed_demo_data else []
        app.state.memory_listings = InMemoryListingRepository(seed)
        yield
        return
    engine = create_engine(settings)
    app.state.engine = engine
    app.state.session_factory = create_session_factory(engine)
    try:
        yield
    finally:
        await engine.dispose()
