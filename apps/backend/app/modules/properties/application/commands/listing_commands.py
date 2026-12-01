"""Use cases that change listings."""

import uuid
from dataclasses import dataclass
from decimal import Decimal

from app.modules.properties.domain.entities.listing import (
    CountryCode,
    Listing,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.exceptions import ListingNotFoundError
from app.modules.properties.domain.repositories.listing_repository import ListingRepository
from app.modules.properties.domain.value_objects.area import Area, AreaUnit
from app.shared.value_objects.money import Currency, Money

COUNTRY_CURRENCY: dict[CountryCode, Currency] = {
    CountryCode.UnitedArabEmirates: Currency.AED,
    CountryCode.SaudiArabia: Currency.SAR,
    CountryCode.Pakistan: Currency.PKR,
    CountryCode.UnitedStates: Currency.USD,
}


@dataclass(frozen=True, slots=True)
class CreateListingCommand:
    country: CountryCode
    city: str
    area_name: str
    purpose: Purpose
    property_type: PropertyType
    title: str
    price: Decimal
    size_value: Decimal
    size_unit: AreaUnit
    bedrooms: int = 0
    bathrooms: int = 0
    latitude: float | None = None
    longitude: float | None = None
    owner_id: uuid.UUID | None = None
    description: str = ""
    reference: str | None = None


class CreateListing:
    """Creates a draft listing priced in the country's own currency."""

    def __init__(self, repository: ListingRepository) -> None:
        self.repository = repository

    async def __call__(self, command: CreateListingCommand) -> Listing:
        listing = Listing(
            country=command.country,
            city=command.city.strip(),
            area_name=command.area_name.strip(),
            purpose=command.purpose,
            property_type=command.property_type,
            title=command.title.strip(),
            price=Money(command.price, COUNTRY_CURRENCY[command.country]),
            size=Area(command.size_value, command.size_unit),
            bedrooms=command.bedrooms,
            bathrooms=command.bathrooms,
            latitude=command.latitude,
            longitude=command.longitude,
            owner_id=command.owner_id,
            description=command.description.strip(),
            reference=(command.reference or "").strip() or None,
        )
        await self.repository.add(listing)
        return listing


class ChangeListingStatus:
    """Moves a listing through its lifecycle (submit, approve, reject, sold...)."""

    def __init__(self, repository: ListingRepository) -> None:
        self.repository = repository

    async def __call__(
        self,
        listing_id: uuid.UUID,
        new_status: ListingStatus,
        *,
        actor_id: uuid.UUID,
        is_admin: bool,
    ) -> Listing:
        listing = await self.repository.get(listing_id)
        if listing is None:
            raise ListingNotFoundError(f"No listing with id {listing_id}.")
        listing.ensure_can_change_status(new_status, actor_id=actor_id, is_admin=is_admin)
        listing.change_status(new_status)
        await self.repository.save(listing)
        return listing
