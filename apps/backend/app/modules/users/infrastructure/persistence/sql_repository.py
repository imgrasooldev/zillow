"""PostgreSQL user store."""

import uuid

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions.errors import ConflictError
from app.modules.users.domain.entities.user import Role, User, UserStatus
from app.modules.users.infrastructure.persistence.models import UserModel


def to_entity(row: UserModel) -> User:
    return User(
        id=row.id,
        full_name=row.full_name,
        email=row.email,
        phone=row.phone,
        password_hash=row.password_hash,
        roles={Role(r) for r in row.roles},
        status=UserStatus(row.status),
        email_verified=row.email_verified,
        phone_verified=row.phone_verified,
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def to_row(user: User) -> UserModel:
    return UserModel(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        password_hash=user.password_hash,
        roles=sorted(r.value for r in user.roles),
        status=user.status.value,
        email_verified=user.email_verified,
        phone_verified=user.phone_verified,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


class SqlUserRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get(self, user_id: uuid.UUID) -> User | None:
        row = await self.session.get(UserModel, user_id)
        return to_entity(row) if row else None

    async def get_by_email(self, email: str) -> User | None:
        row = await self.session.scalar(select(UserModel).where(UserModel.email == email))
        return to_entity(row) if row else None

    async def get_by_phone(self, phone: str) -> User | None:
        row = await self.session.scalar(select(UserModel).where(UserModel.phone == phone))
        return to_entity(row) if row else None

    async def add(self, user: User) -> None:
        self.session.add(to_row(user))
        try:
            await self.session.flush()
        except IntegrityError as exc:
            raise ConflictError(
                "An account with this email or mobile number already exists."
            ) from exc

    async def save(self, user: User) -> None:
        await self.session.merge(to_row(user))
        await self.session.flush()
