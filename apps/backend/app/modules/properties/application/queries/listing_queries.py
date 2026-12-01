"""Read-side use cases for listings."""

import uuid

from app.modules.properties.domain.entities.listing import Listing
from app.modules.properties.domain.exceptions import ListingNotFoundError
from app.modules.properties.domain.repositories.listing_repository import (
    ListingFilters,
    ListingRepository,
)
from app.shared.pagination.cursor import Cursor, Page


class SearchListings:
    def __init__(self, repository: ListingRepository, max_page_size: int) -> None:
        self.repository = repository
        self.max_page_size = max_page_size

    async def __call__(
        self, filters: ListingFilters, cursor: str | None, limit: int
    ) -> Page[Listing]:
        decoded = Cursor.decode(cursor) if cursor else None
        return await self.repository.search(filters, decoded, min(limit, self.max_page_size))


class GetListing:
    def __init__(self, repository: ListingRepository) -> None:
        self.repository = repository

    async def __call__(self, listing_id: uuid.UUID, *, include_private: bool = False) -> Listing:
        listing = await self.repository.get(listing_id)
        if listing is None or (not listing.is_public and not include_private):
            raise ListingNotFoundError(f"No listing with id {listing_id}.")
        return listing
