"""In-memory listing store, for tests and for running without a database."""

import uuid

from app.modules.properties.domain.entities.listing import Listing
from app.modules.properties.domain.repositories.listing_repository import ListingFilters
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
        rows = sorted(
            (x for x in self._items.values() if matches(x, filters)),
            key=lambda x: (x.created_at, x.id),
            reverse=True,
        )
        if cursor:
            rows = [x for x in rows if (x.created_at, x.id) < (cursor.created_at, cursor.id)]
        page, more = rows[:limit], len(rows) > limit
        next_cursor = Cursor(page[-1].created_at, page[-1].id).encode() if more and page else None
        return Page(page, next_cursor)
