"""What other modules may use from the users module."""

from app.modules.users.application.bootstrap import ensure_admin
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
from app.modules.users.infrastructure.persistence.sql_repository import SqlUserRepository
from app.modules.users.presentation.dependencies import UserRepositoryDep, get_user_repository

__all__ = [
    "SELF_SERVICE_ROLES",
    "InMemoryUserRepository",
    "Role",
    "SqlUserRepository",
    "User",
    "UserRepository",
    "UserRepositoryDep",
    "UserStatus",
    "ensure_admin",
    "get_user_repository",
    "normalize_email",
    "normalize_phone",
]
