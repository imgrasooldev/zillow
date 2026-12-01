"""Test setup: run the API with in-memory storage and demo listings."""

import os
from collections.abc import AsyncIterator, Awaitable, Callable
from typing import Any

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

os.environ["BASERA_STORAGE"] = "memory"
os.environ["BASERA_SEED_DEMO_DATA"] = "true"
os.environ["BASERA_ENVIRONMENT"] = "testing"
os.environ["BASERA_EXPOSE_OTP_IN_RESPONSE"] = "true"
os.environ["BASERA_MEDIA_STORAGE"] = "memory"

from app.core.config.settings import get_settings
from app.main import create_app
from app.modules.users.public import Role

PASSWORD = "Gulberg-Lahore-2026"


@pytest.fixture
async def app() -> AsyncIterator[FastAPI]:
    get_settings.cache_clear()
    application = create_app()
    async with application.router.lifespan_context(application):
        yield application


@pytest.fixture
async def client(app: FastAPI) -> AsyncIterator[AsyncClient]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as http:
        yield http


SignUp = Callable[..., Awaitable[dict[str, Any]]]


@pytest.fixture
def sign_up(client: AsyncClient, app: FastAPI) -> SignUp:
    """Register a user and return the token response. `admin=True` also grants Admin."""

    async def _sign_up(
        email: str = "owner@example.com", role: str = "owner", admin: bool = False
    ) -> dict[str, Any]:
        body = {"full_name": "Test User", "email": email, "password": PASSWORD, "role": role}
        response = await client.post("/api/v1/auth/register", json=body)
        assert response.status_code == 201, response.text
        data: dict[str, Any] = response.json()
        if admin:
            user = await app.state.memory_users.get_by_email(email)
            user.roles.add(Role.Admin)
        return data

    return _sign_up


def bearer(tokens: dict[str, Any]) -> dict[str, str]:
    return {"Authorization": f"Bearer {tokens['access_token']}"}
