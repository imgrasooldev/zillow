"""Gives each request a user repository (Postgres or in-memory)."""

from typing import Annotated, cast

from fastapi import Depends, Request

from app.core.dependencies.database import DbSession
from app.modules.users.domain.repositories.user_repository import UserRepository
from app.modules.users.infrastructure.persistence.sql_repository import SqlUserRepository


def get_user_repository(request: Request, session: DbSession) -> UserRepository:
    if session is None:
        return cast(UserRepository, request.app.state.memory_users)
    return SqlUserRepository(session)


UserRepositoryDep = Annotated[UserRepository, Depends(get_user_repository)]
