"""Wires the listing repository for each request (Postgres or in-memory)."""

from collections.abc import AsyncIterator
from typing import Annotated, cast

from fastapi import Depends, Request

from app.core.config.settings import Settings, get_settings
from app.infrastructure.database.session import session_scope
from app.modules.properties.domain.repositories.listing_repository import ListingRepository
from app.modules.properties.infrastructure.persistence.sql_repository import (
    SqlListingRepository,
)


async def get_listing_repository(
    request: Request, settings: Annotated[Settings, Depends(get_settings)]
) -> AsyncIterator[ListingRepository]:
    if settings.storage == "memory":
        yield cast(ListingRepository, request.app.state.memory_listings)
        return
    async for session in session_scope(request.app.state.session_factory):
        yield SqlListingRepository(session)


RepositoryDep = Annotated[ListingRepository, Depends(get_listing_repository)]
SettingsDep = Annotated[Settings, Depends(get_settings)]
