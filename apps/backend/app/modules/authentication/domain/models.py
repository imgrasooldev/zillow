"""Refresh sessions and OTP challenges. Secrets are stored only as hashes."""

import hashlib
import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Protocol


def utcnow() -> datetime:
    return datetime.now(UTC)


def sha256(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


@dataclass(slots=True)
class RefreshSession:
    """One refresh token. Every rotation creates a new session in the same family."""

    user_id: uuid.UUID
    family_id: uuid.UUID
    token_hash: str
    expires_at: datetime
    user_agent: str | None = None
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    created_at: datetime = field(default_factory=utcnow)
    revoked_at: datetime | None = None
    replaced_by: uuid.UUID | None = None

    @property
    def is_revoked(self) -> bool:
        return self.revoked_at is not None

    def is_expired(self, now: datetime) -> bool:
        return now >= self.expires_at


@dataclass(slots=True)
class OtpChallenge:
    phone: str
    code_hash: str
    expires_at: datetime
    attempts: int = 0
    consumed_at: datetime | None = None
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    created_at: datetime = field(default_factory=utcnow)


class SessionRepository(Protocol):
    async def add(self, session: RefreshSession) -> None: ...

    async def get_by_token_hash(self, token_hash: str) -> RefreshSession | None: ...

    async def save(self, session: RefreshSession) -> None: ...

    async def revoke_family(self, family_id: uuid.UUID, at: datetime) -> None: ...


class OtpRepository(Protocol):
    async def add(self, challenge: OtpChallenge) -> None: ...

    async def latest_open(self, phone: str) -> OtpChallenge | None: ...

    async def save(self, challenge: OtpChallenge) -> None: ...


class PasswordHasher(Protocol):
    def hash(self, password: str) -> str: ...

    def verify(self, password_hash: str, password: str) -> bool: ...


class SmsSender(Protocol):
    async def send(self, phone: str, message: str) -> None: ...
