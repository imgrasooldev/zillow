"""Listing aggregate: one property ad and its lifecycle."""

import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum

from app.core.exceptions.errors import PermissionDeniedError, ValidationFailedError
from app.modules.properties.domain.exceptions import (
    InvalidStatusTransitionError,
    PhotoNotFoundError,
)
from app.modules.properties.domain.value_objects.area import Area
from app.shared.value_objects.money import Money


class CountryCode(StrEnum):
    UnitedArabEmirates = "ae"
    SaudiArabia = "sa"
    Pakistan = "pk"
    UnitedStates = "us"


class Purpose(StrEnum):
    Sale = "sale"
    Rent = "rent"


class PropertyType(StrEnum):
    Apartment = "apartment"
    Villa = "villa"
    House = "house"
    Plot = "plot"
    Commercial = "commercial"


class ListingStatus(StrEnum):
    Draft = "draft"
    InReview = "in_review"
    Live = "live"
    Rejected = "rejected"
    Expired = "expired"
    Sold = "sold"
    Rented = "rented"


ALLOWED_TRANSITIONS: dict[ListingStatus, frozenset[ListingStatus]] = {
    ListingStatus.Draft: frozenset({ListingStatus.InReview}),
    ListingStatus.InReview: frozenset({ListingStatus.Live, ListingStatus.Rejected}),
    ListingStatus.Rejected: frozenset({ListingStatus.InReview}),
    ListingStatus.Live: frozenset(
        {ListingStatus.Expired, ListingStatus.Sold, ListingStatus.Rented}
    ),
    ListingStatus.Expired: frozenset({ListingStatus.InReview}),
    ListingStatus.Sold: frozenset(),
    ListingStatus.Rented: frozenset({ListingStatus.InReview}),
}


MODERATOR_ONLY = frozenset({ListingStatus.Live, ListingStatus.Rejected})
MAX_PHOTOS = 30


@dataclass(frozen=True, slots=True)
class ListingStatusChanged:
    """Domain event, published through the outbox once the change is saved."""

    listing_id: uuid.UUID
    old_status: ListingStatus
    new_status: ListingStatus
    occurred_at: datetime


def _now() -> datetime:
    return datetime.now(UTC)


@dataclass(slots=True)
class ListingPhoto:
    """One processed photo. `key` / `thumb_key` point into object storage."""

    key: str
    thumb_key: str
    width: int
    height: int
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    created_at: datetime = field(default_factory=_now)


@dataclass(slots=True)
class Listing:
    country: CountryCode
    city: str
    area_name: str
    purpose: Purpose
    property_type: PropertyType
    title: str
    price: Money
    size: Area
    bedrooms: int = 0
    bathrooms: int = 0
    latitude: float | None = None
    longitude: float | None = None
    owner_id: uuid.UUID | None = None
    """The user who posted it (owner or agent). None only for imported or demo data."""
    description: str = ""
    reference: str | None = None
    """Permit / licence / plot number the poster gives (DLD, REGA, society plot no.)."""
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    status: ListingStatus = ListingStatus.Draft
    created_at: datetime = field(default_factory=_now)
    updated_at: datetime = field(default_factory=_now)
    photos: list[ListingPhoto] = field(default_factory=list[ListingPhoto])
    """In display order; the first one is the cover."""
    events: list[ListingStatusChanged] = field(default_factory=list[ListingStatusChanged])

    def __post_init__(self) -> None:
        if self.bedrooms < 0 or self.bathrooms < 0:
            raise ValueError("Bedrooms and bathrooms cannot be negative")
        if self.property_type is PropertyType.Plot and (self.bedrooms or self.bathrooms):
            raise ValueError("A plot cannot have bedrooms or bathrooms")

    def ensure_can_edit(self, *, actor_id: uuid.UUID, is_admin: bool) -> None:
        if not is_admin and self.owner_id != actor_id:
            raise PermissionDeniedError("You can only change your own listings.")

    def add_photos(self, photos: list[ListingPhoto]) -> None:
        if len(self.photos) + len(photos) > MAX_PHOTOS:
            raise ValidationFailedError(
                f"A listing can have up to {MAX_PHOTOS} photos.", field="photos"
            )
        self.photos.extend(photos)
        self.updated_at = _now()

    def remove_photo(self, photo_id: uuid.UUID) -> ListingPhoto:
        for i, photo in enumerate(self.photos):
            if photo.id == photo_id:
                self.updated_at = _now()
                return self.photos.pop(i)
        raise PhotoNotFoundError(f"No photo with id {photo_id}.")

    def make_cover(self, photo_id: uuid.UUID) -> None:
        photo = self.remove_photo(photo_id)
        self.photos.insert(0, photo)

    def ensure_can_change_status(
        self, new_status: ListingStatus, *, actor_id: uuid.UUID, is_admin: bool
    ) -> None:
        """Only admins approve or reject. Everything else: the poster or an admin."""
        if new_status in MODERATOR_ONLY and not is_admin:
            raise PermissionDeniedError("Only the Basera team can approve or reject listings.")
        if not is_admin and self.owner_id != actor_id:
            raise PermissionDeniedError("You can only change your own listings.")

    def change_status(self, new_status: ListingStatus) -> None:
        """Move to a new status if the lifecycle allows it, and record a domain event."""
        if new_status not in ALLOWED_TRANSITIONS[self.status]:
            raise InvalidStatusTransitionError(
                f"A listing cannot go from {self.status.value} to {new_status.value}.",
                current_status=self.status.value,
                requested_status=new_status.value,
            )
        old = self.status
        self.status = new_status
        self.updated_at = _now()
        self.events.append(ListingStatusChanged(self.id, old, new_status, self.updated_at))

    def submit_for_review(self) -> None:
        self.change_status(ListingStatus.InReview)

    def approve(self) -> None:
        self.change_status(ListingStatus.Live)

    def reject(self) -> None:
        self.change_status(ListingStatus.Rejected)

    @property
    def is_public(self) -> bool:
        return self.status is ListingStatus.Live
