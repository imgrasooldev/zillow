"""Port for listing storage. Adapters live in the infrastructure layer."""

import uuid
from dataclasses import dataclass
from decimal import Decimal
from enum import StrEnum
from typing import Protocol

from app.modules.properties.domain.entities.listing import (
    CountryCode,
    Listing,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.shared.pagination.cursor import Cursor, Page


class ListingSort(StrEnum):
    Newest = "newest"
    PriceLow = "price_asc"
    PriceHigh = "price_desc"


@dataclass(frozen=True, slots=True)
class ListingFilters:
    country: CountryCode
    purpose: Purpose | None = None
    property_type: PropertyType | None = None
    city: str | None = None
    min_bedrooms: int | None = None
    max_price: Decimal | None = None
    text: str | None = None
    only_public: bool = True
    sort: ListingSort = ListingSort.Newest


class ListingRepository(Protocol):
    async def get(self, listing_id: uuid.UUID) -> Listing | None: ...

    async def add(self, listing: Listing) -> None: ...

    async def save(self, listing: Listing) -> None: ...

    async def search(
        self, filters: ListingFilters, cursor: Cursor | None, limit: int
    ) -> Page[Listing]: ...

    async def by_owner(self, owner_id: uuid.UUID, limit: int) -> list[Listing]:
        """Every listing a user posted, newest first, whatever its status."""
        ...

    async def by_status(
        self, status: ListingStatus, country: CountryCode | None, limit: int
    ) -> list[Listing]:
        """Listings in one status, oldest first (the review queue)."""
        ...
