"""In-memory listing store, for tests and for running without a database."""

import uuid

from app.modules.properties.domain.entities.listing import CountryCode, Listing, ListingStatus
from app.modules.properties.domain.repositories.listing_repository import (
    ListingFilters,
    ListingSort,
)
from app.shared.pagination.cursor import Cursor, Page


def matches(listing: Listing, f: ListingFilters) -> bool:
    checks = [
        listing.country is f.country,
        not f.only_public or listing.is_public,
        f.purpose is None or listing.purpose is f.purpose,
        f.property_type is None or listing.property_type is f.property_type,
        f.city is None or listing.city.lower() == f.city.lower(),
        f.min_bedrooms is None or listing.bedrooms >= f.min_bedrooms,
        f.max_price is None or listing.price.amount <= f.max_price,
        f.text is None
        or f.text.lower() in f"{listing.title} {listing.area_name} {listing.city}".lower(),
    ]
    return all(checks)


class InMemoryListingRepository:
    def __init__(self, listings: list[Listing] | None = None) -> None:
        self._items: dict[uuid.UUID, Listing] = {x.id: x for x in listings or []}

    async def get(self, listing_id: uuid.UUID) -> Listing | None:
        return self._items.get(listing_id)

    async def add(self, listing: Listing) -> None:
        self._items[listing.id] = listing

    async def save(self, listing: Listing) -> None:
        self._items[listing.id] = listing
        listing.events.clear()

    async def search(
        self, filters: ListingFilters, cursor: Cursor | None, limit: int
    ) -> Page[Listing]:
        rows = [x for x in self._items.values() if matches(x, filters)]
        if filters.sort is ListingSort.Newest:
            rows.sort(key=lambda x: (x.created_at, x.id), reverse=True)
            if cursor:
                rows = [x for x in rows if (x.created_at, x.id) < (cursor.created_at, cursor.id)]
        else:
            high = filters.sort is ListingSort.PriceHigh
            rows.sort(key=lambda x: (x.price.amount, x.id), reverse=high)
            if cursor and cursor.price is not None:
                mark = (cursor.price, cursor.id)
                rows = [x for x in rows if ((x.price.amount, x.id) < mark) == high]
                rows = [x for x in rows if (x.price.amount, x.id) != mark]
        page, more = rows[:limit], len(rows) > limit
        next_cursor = to_cursor(page[-1], filters.sort) if more and page else None
        return Page(page, next_cursor)

    async def by_owner(self, owner_id: uuid.UUID, limit: int) -> list[Listing]:
        rows = [x for x in self._items.values() if x.owner_id == owner_id]
        return sorted(rows, key=lambda x: (x.created_at, x.id), reverse=True)[:limit]

    async def by_status(
        self, status: ListingStatus, country: CountryCode | None, limit: int
    ) -> list[Listing]:
        rows = [
            x
            for x in self._items.values()
            if x.status is status and (country is None or x.country is country)
        ]
        return sorted(rows, key=lambda x: (x.updated_at, x.id))[:limit]


def to_cursor(last: Listing, sort: ListingSort) -> str:
    price = None if sort is ListingSort.Newest else last.price.amount
    return Cursor(last.created_at, last.id, price).encode()
