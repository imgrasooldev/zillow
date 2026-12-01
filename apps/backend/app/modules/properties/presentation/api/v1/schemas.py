"""Request and response models for the listings API (the public contract)."""

import uuid
from collections.abc import Callable
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.core.config.settings import get_settings
from app.modules.properties.domain.entities.listing import (
    CountryCode,
    Listing,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.value_objects.area import AreaUnit


class CreateListingRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    country: CountryCode
    city: str = Field(min_length=2, max_length=80)
    area_name: str = Field(min_length=2, max_length=120)
    purpose: Purpose
    property_type: PropertyType
    title: str = Field(min_length=5, max_length=160)
    price: Decimal = Field(gt=0, max_digits=16, decimal_places=2)
    size_value: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    size_unit: AreaUnit
    bedrooms: int = Field(default=0, ge=0, le=50)
    bathrooms: int = Field(default=0, ge=0, le=50)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    description: str = Field(default="", max_length=4000)
    reference: str | None = Field(default=None, max_length=40)


class ChangeStatusRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: ListingStatus


class MoneyOut(BaseModel):
    amount: str
    currency: str


class SizeOut(BaseModel):
    value: str
    unit: AreaUnit
    sqft: str
    sqm: str
    marla: str


class PhotoOut(BaseModel):
    id: uuid.UUID
    url: str
    thumb_url: str
    width: int
    height: int


class ListingResponse(BaseModel):
    id: uuid.UUID
    country: CountryCode
    city: str
    area_name: str
    purpose: Purpose
    property_type: PropertyType
    status: ListingStatus
    title: str
    price: MoneyOut
    size: SizeOut
    bedrooms: int
    bathrooms: int
    latitude: float | None
    longitude: float | None
    description: str
    reference: str | None
    photos: list[PhotoOut]
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_entity(
        cls, listing: Listing, media_url: Callable[[str], str] | None = None
    ) -> "ListingResponse":
        """`media_url` turns a storage key into a public URL (defaults to settings)."""
        to_url = media_url or _settings_media_url
        size = listing.size
        return cls(
            id=listing.id,
            country=listing.country,
            city=listing.city,
            area_name=listing.area_name,
            purpose=listing.purpose,
            property_type=listing.property_type,
            status=listing.status,
            title=listing.title,
            price=MoneyOut(amount=str(listing.price.amount), currency=listing.price.currency),
            size=SizeOut(
                value=str(size.value),
                unit=size.unit,
                sqft=str(size.to(AreaUnit.SquareFeet).value),
                sqm=str(size.to(AreaUnit.SquareMetres).value),
                marla=str(size.to(AreaUnit.Marla).value),
            ),
            bedrooms=listing.bedrooms,
            bathrooms=listing.bathrooms,
            latitude=listing.latitude,
            longitude=listing.longitude,
            description=listing.description,
            reference=listing.reference,
            photos=[
                PhotoOut(
                    id=p.id,
                    url=to_url(p.key),
                    thumb_url=to_url(p.thumb_key),
                    width=p.width,
                    height=p.height,
                )
                for p in listing.photos
            ],
            created_at=listing.created_at,
            updated_at=listing.updated_at,
        )


def _settings_media_url(key: str) -> str:
    return f"{get_settings().media_base_url.rstrip('/')}/{key}"


class ListingPageResponse(BaseModel):
    items: list[ListingResponse]
    next_cursor: str | None
