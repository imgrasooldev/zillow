"""Gives each request a listing repository (Postgres or in-memory)."""

from typing import Annotated, cast

from fastapi import Depends, Request

from app.core.dependencies.database import DbSession, SettingsDep
from app.infrastructure.storage.object_storage import ObjectStorage
from app.modules.properties.domain.repositories.listing_repository import ListingRepository
from app.modules.properties.infrastructure.persistence.sql_repository import (
    SqlListingRepository,
)


def get_listing_repository(request: Request, session: DbSession) -> ListingRepository:
    if session is None:
        return cast(ListingRepository, request.app.state.memory_listings)
    return SqlListingRepository(session)


RepositoryDep = Annotated[ListingRepository, Depends(get_listing_repository)]


def get_object_storage(request: Request) -> ObjectStorage:
    return cast(ObjectStorage, request.app.state.object_storage)


StorageDep = Annotated[ObjectStorage, Depends(get_object_storage)]

__all__ = ["RepositoryDep", "SettingsDep", "StorageDep", "get_listing_repository"]
