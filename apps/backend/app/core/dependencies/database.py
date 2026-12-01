"""One database session per request, shared by every repository in that request."""

from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config.settings import Settings, get_settings
from app.infrastructure.database.session import session_scope


async def get_db_session(
    request: Request, settings: Annotated[Settings, Depends(get_settings)]
) -> AsyncIterator[AsyncSession | None]:
    """Yields None in memory mode. Commits once at the end of the request (unit of work)."""
    if settings.storage == "memory":
        yield None
        return
    async for session in session_scope(request.app.state.session_factory):
        yield session


DbSession = Annotated[AsyncSession | None, Depends(get_db_session)]
SettingsDep = Annotated[Settings, Depends(get_settings)]
