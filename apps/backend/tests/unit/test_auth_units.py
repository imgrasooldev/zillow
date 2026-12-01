"""Unit tests for phone / email rules, JWT tokens and the rate limiter."""

import uuid
from datetime import timedelta

import pytest

from app.core.exceptions.errors import (
    AuthenticationError,
    RateLimitedError,
    ValidationFailedError,
)
from app.core.security.rate_limit import InMemoryRateLimiter
from app.modules.authentication.infrastructure.adapters.jwt_tokens import JwtTokenService
from app.modules.users.public import normalize_email, normalize_phone


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("0300 1234567", "+923001234567"),
        ("+971 50 123 4567", "+971501234567"),
        ("00966551234567", "+966551234567"),
        ("+1 (512) 555-0134", "+15125550134"),
    ],
)
def test_phone_numbers_become_e164(raw: str, expected: str) -> None:
    assert normalize_phone(raw) == expected


@pytest.mark.parametrize("raw", ["12345", "+0123456789", "phone"])
def test_bad_phone_numbers_are_rejected(raw: str) -> None:
    with pytest.raises(ValidationFailedError):
        normalize_phone(raw)


def test_email_is_trimmed_and_lowercased() -> None:
    assert normalize_email("  Sara@Example.COM ") == "sara@example.com"
    with pytest.raises(ValidationFailedError):
        normalize_email("not-an-email")


def test_token_round_trip_and_tamper_detection() -> None:
    tokens = JwtTokenService("s" * 40, "basera", timedelta(minutes=5))
    user_id = uuid.uuid4()
    token = tokens.issue(user_id, {"owner"})
    claims = tokens.verify(token)
    assert claims.user_id == user_id
    assert claims.roles == frozenset({"owner"})
    with pytest.raises(AuthenticationError):
        JwtTokenService("x" * 40, "basera", timedelta(minutes=5)).verify(token)


def test_expired_token_is_rejected() -> None:
    tokens = JwtTokenService("s" * 40, "basera", timedelta(seconds=-1))
    with pytest.raises(AuthenticationError):
        tokens.verify(tokens.issue(uuid.uuid4(), set()))


async def test_rate_limiter_blocks_after_limit() -> None:
    limiter = InMemoryRateLimiter()
    for _ in range(3):
        await limiter.hit("k", limit=3, window_seconds=60)
    with pytest.raises(RateLimitedError) as error:
        await limiter.hit("k", limit=3, window_seconds=60)
    assert error.value.retry_after >= 1
