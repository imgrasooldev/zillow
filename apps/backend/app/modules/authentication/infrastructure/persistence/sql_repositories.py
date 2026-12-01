"""PostgreSQL refresh sessions and OTP challenges."""

import uuid
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.authentication.domain.models import OtpChallenge, RefreshSession
from app.modules.authentication.infrastructure.persistence.models import (
    OtpChallengeModel,
    RefreshSessionModel,
)


def _session(row: RefreshSessionModel) -> RefreshSession:
    return RefreshSession(
        id=row.id,
        user_id=row.user_id,
        family_id=row.family_id,
        token_hash=row.token_hash,
        user_agent=row.user_agent,
        expires_at=row.expires_at,
        created_at=row.created_at,
        revoked_at=row.revoked_at,
        replaced_by=row.replaced_by,
    )


def _session_row(s: RefreshSession) -> RefreshSessionModel:
    return RefreshSessionModel(
        id=s.id,
        user_id=s.user_id,
        family_id=s.family_id,
        token_hash=s.token_hash,
        user_agent=s.user_agent,
        expires_at=s.expires_at,
        created_at=s.created_at,
        revoked_at=s.revoked_at,
        replaced_by=s.replaced_by,
    )


def _otp(row: OtpChallengeModel) -> OtpChallenge:
    return OtpChallenge(
        id=row.id,
        phone=row.phone,
        code_hash=row.code_hash,
        attempts=row.attempts,
        expires_at=row.expires_at,
        created_at=row.created_at,
        consumed_at=row.consumed_at,
    )


def _otp_row(c: OtpChallenge) -> OtpChallengeModel:
    return OtpChallengeModel(
        id=c.id,
        phone=c.phone,
        code_hash=c.code_hash,
        attempts=c.attempts,
        expires_at=c.expires_at,
        created_at=c.created_at,
        consumed_at=c.consumed_at,
    )


class SqlSessionRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.db = session

    async def add(self, session: RefreshSession) -> None:
        self.db.add(_session_row(session))
        await self.db.flush()

    async def get_by_token_hash(self, token_hash: str) -> RefreshSession | None:
        row = await self.db.scalar(
            select(RefreshSessionModel).where(RefreshSessionModel.token_hash == token_hash)
        )
        return _session(row) if row else None

    async def save(self, session: RefreshSession) -> None:
        await self.db.merge(_session_row(session))
        await self.db.flush()

    async def revoke_family(self, family_id: uuid.UUID, at: datetime) -> None:
        await self.db.execute(
            update(RefreshSessionModel)
            .where(
                RefreshSessionModel.family_id == family_id,
                RefreshSessionModel.revoked_at.is_(None),
            )
            .values(revoked_at=at)
        )


class SqlOtpRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.db = session

    async def add(self, challenge: OtpChallenge) -> None:
        self.db.add(_otp_row(challenge))
        await self.db.flush()

    async def latest_open(self, phone: str) -> OtpChallenge | None:
        row = await self.db.scalar(
            select(OtpChallengeModel)
            .where(OtpChallengeModel.phone == phone, OtpChallengeModel.consumed_at.is_(None))
            .order_by(OtpChallengeModel.created_at.desc())
            .limit(1)
        )
        return _otp(row) if row else None

    async def save(self, challenge: OtpChallenge) -> None:
        await self.db.merge(_otp_row(challenge))
        await self.db.flush()
