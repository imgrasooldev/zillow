"""Use cases that change listings."""

import uuid
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from decimal import Decimal

from app.core.exceptions.errors import ValidationFailedError
from app.infrastructure.storage.object_storage import ObjectStorage
from app.modules.properties.domain.entities.listing import (
    MAX_PHOTOS,
    CountryCode,
    Listing,
    ListingPhoto,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.exceptions import ListingNotFoundError
from app.modules.properties.domain.repositories.listing_repository import ListingRepository
from app.modules.properties.domain.value_objects.area import Area, AreaUnit
from app.modules.properties.domain.value_objects.photo import ProcessedPhoto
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


@dataclass(frozen=True, slots=True)
class PhotoUpload:
    data: bytes


class AddListingPhotos:
    """Cleans each upload (WebP + thumbnail, no metadata), stores it, and adds it to the listing."""

    def __init__(
        self,
        repository: ListingRepository,
        storage: ObjectStorage,
        process: Callable[[bytes], Awaitable[ProcessedPhoto]],
    ) -> None:
        self.repository = repository
        self.storage = storage
        self.process = process

    async def __call__(
        self,
        listing_id: uuid.UUID,
        uploads: list[PhotoUpload],
        *,
        actor_id: uuid.UUID,
        is_admin: bool,
    ) -> Listing:
        listing = await self.repository.get(listing_id)
        if listing is None:
            raise ListingNotFoundError(f"No listing with id {listing_id}.")
        listing.ensure_can_edit(actor_id=actor_id, is_admin=is_admin)
        if not uploads:
            raise ValidationFailedError("Choose at least one photo.", field="photos")
        if len(listing.photos) + len(uploads) > MAX_PHOTOS:
            raise ValidationFailedError(
                f"A listing can have up to {MAX_PHOTOS} photos.", field="photos"
            )
        processed = [await self.process(u.data) for u in uploads]
        photos: list[ListingPhoto] = []
        stored: list[str] = []
        try:
            for item in processed:
                photo_id = uuid.uuid4()
                base = f"listings/{listing.id}/{photo_id}"
                await self.storage.put(f"{base}.webp", item.full, "image/webp")
                stored.append(f"{base}.webp")
                await self.storage.put(f"{base}_t.webp", item.thumb, "image/webp")
                stored.append(f"{base}_t.webp")
                photos.append(
                    ListingPhoto(
                        id=photo_id,
                        key=f"{base}.webp",
                        thumb_key=f"{base}_t.webp",
                        width=item.width,
                        height=item.height,
                    )
                )
            listing.add_photos(photos)
            await self.repository.save(listing)
        except Exception:
            for key in stored:
                await self.storage.delete(key)
            raise
        return listing


class RemoveListingPhoto:
    def __init__(self, repository: ListingRepository, storage: ObjectStorage) -> None:
        self.repository = repository
        self.storage = storage

    async def __call__(
        self, listing_id: uuid.UUID, photo_id: uuid.UUID, *, actor_id: uuid.UUID, is_admin: bool
    ) -> Listing:
        listing = await self.repository.get(listing_id)
        if listing is None:
            raise ListingNotFoundError(f"No listing with id {listing_id}.")
        listing.ensure_can_edit(actor_id=actor_id, is_admin=is_admin)
        photo = listing.remove_photo(photo_id)
        await self.repository.save(listing)
        await self.storage.delete(photo.key)
        await self.storage.delete(photo.thumb_key)
        return listing


class MakeCoverPhoto:
    def __init__(self, repository: ListingRepository) -> None:
        self.repository = repository

    async def __call__(
        self, listing_id: uuid.UUID, photo_id: uuid.UUID, *, actor_id: uuid.UUID, is_admin: bool
    ) -> Listing:
        listing = await self.repository.get(listing_id)
        if listing is None:
            raise ListingNotFoundError(f"No listing with id {listing_id}.")
        listing.ensure_can_edit(actor_id=actor_id, is_admin=is_admin)
        listing.make_cover(photo_id)
        await self.repository.save(listing)
        return listing
