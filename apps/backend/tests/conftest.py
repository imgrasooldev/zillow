"""Test setup: run the API with in-memory storage and demo listings."""

import os
from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient

os.environ["BASERA_STORAGE"] = "memory"
os.environ["BASERA_SEED_DEMO_DATA"] = "true"
os.environ["BASERA_ENVIRONMENT"] = "testing"

from app.core.config.settings import get_settings
from app.main import create_app


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    get_settings.cache_clear()
    app = create_app()
    async with app.router.lifespan_context(app):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as http:
            yield http
