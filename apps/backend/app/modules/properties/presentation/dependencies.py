"""Gives each request a listing repository (Postgres or in-memory)."""

from typing import Annotated, cast

from fastapi import Depends, Request

from app.core.dependencies.database import DbSession, SettingsDep
from app.modules.properties.domain.repositories.listing_repository import ListingRepository
from app.modules.properties.infrastructure.persistence.sql_repository import (
    SqlListingRepository,
)


def get_listing_repository(request: Request, session: DbSession) -> ListingRepository:
    if session is None:
        return cast(ListingRepository, request.app.state.memory_listings)
    return SqlListingRepository(session)


RepositoryDep = Annotated[ListingRepository, Depends(get_listing_repository)]

__all__ = ["RepositoryDep", "SettingsDep", "get_listing_repository"]
