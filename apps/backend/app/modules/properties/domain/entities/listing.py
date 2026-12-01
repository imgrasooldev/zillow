"""Listing aggregate: one property ad and its lifecycle."""

import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum

from app.modules.properties.domain.exceptions import InvalidStatusTransitionError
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
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    status: ListingStatus = ListingStatus.Draft
    created_at: datetime = field(default_factory=_now)
    updated_at: datetime = field(default_factory=_now)
    events: list[ListingStatusChanged] = field(default_factory=list[ListingStatusChanged])

    def __post_init__(self) -> None:
        if self.bedrooms < 0 or self.bathrooms < 0:
            raise ValueError("Bedrooms and bathrooms cannot be negative")
        if self.property_type is PropertyType.Plot and (self.bedrooms or self.bathrooms):
            raise ValueError("A plot cannot have bedrooms or bathrooms")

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
