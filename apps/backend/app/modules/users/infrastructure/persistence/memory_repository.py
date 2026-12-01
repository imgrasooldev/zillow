"""In-memory user store for tests and database-free demos."""

import uuid

from app.core.exceptions.errors import ConflictError
from app.modules.users.domain.entities.user import User


class InMemoryUserRepository:
    def __init__(self) -> None:
        self._items: dict[uuid.UUID, User] = {}

    async def get(self, user_id: uuid.UUID) -> User | None:
        return self._items.get(user_id)

    async def get_by_email(self, email: str) -> User | None:
        return next((u for u in self._items.values() if u.email == email), None)

    async def get_by_phone(self, phone: str) -> User | None:
        return next((u for u in self._items.values() if u.phone == phone), None)

    async def add(self, user: User) -> None:
        if (user.email and await self.get_by_email(user.email)) or (
            user.phone and await self.get_by_phone(user.phone)
        ):
            raise ConflictError("An account with this email or mobile number already exists.")
        self._items[user.id] = user

    async def save(self, user: User) -> None:
        self._items[user.id] = user
