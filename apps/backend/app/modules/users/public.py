"""What other modules may use from the users module."""

from app.modules.users.domain.entities.user import (
    SELF_SERVICE_ROLES,
    Role,
    User,
    UserStatus,
    normalize_email,
    normalize_phone,
)
from app.modules.users.domain.repositories.user_repository import UserRepository
from app.modules.users.infrastructure.persistence.memory_repository import InMemoryUserRepository
from app.modules.users.presentation.dependencies import UserRepositoryDep, get_user_repository

__all__ = [
    "SELF_SERVICE_ROLES",
    "InMemoryUserRepository",
    "Role",
    "User",
    "UserRepository",
    "UserRepositoryDep",
    "UserStatus",
    "get_user_repository",
    "normalize_email",
    "normalize_phone",
]
