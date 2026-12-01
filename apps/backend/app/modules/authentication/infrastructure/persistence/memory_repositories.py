"""In-memory refresh sessions and OTP challenges."""

import uuid
from datetime import datetime

from app.modules.authentication.domain.models import OtpChallenge, RefreshSession


class InMemorySessionRepository:
    def __init__(self) -> None:
        self._items: dict[uuid.UUID, RefreshSession] = {}

    async def add(self, session: RefreshSession) -> None:
        self._items[session.id] = session

    async def get_by_token_hash(self, token_hash: str) -> RefreshSession | None:
        return next((s for s in self._items.values() if s.token_hash == token_hash), None)

    async def save(self, session: RefreshSession) -> None:
        self._items[session.id] = session

    async def revoke_family(self, family_id: uuid.UUID, at: datetime) -> None:
        for s in self._items.values():
            if s.family_id == family_id and s.revoked_at is None:
                s.revoked_at = at


class InMemoryOtpRepository:
    def __init__(self) -> None:
        self._items: list[OtpChallenge] = []

    async def add(self, challenge: OtpChallenge) -> None:
        self._items.append(challenge)

    async def latest_open(self, phone: str) -> OtpChallenge | None:
        open_ = [c for c in self._items if c.phone == phone and c.consumed_at is None]
        return max(open_, key=lambda c: c.created_at, default=None)

    async def save(self, challenge: OtpChallenge) -> None:
        return None
