"""Database tables for the properties module."""

import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.infrastructure.database.session import Base


class ListingModel(Base):
    __tablename__ = "listings"
    __table_args__ = (
        CheckConstraint("price_amount >= 0", name="price_not_negative"),
        CheckConstraint("size_value > 0", name="size_positive"),
        Index("ix_listings_search", "country", "status", "purpose", "property_type"),
        Index("ix_listings_order", "created_at", "id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True)
    country: Mapped[str] = mapped_column(String(2))
    city: Mapped[str] = mapped_column(String(80))
    area_name: Mapped[str] = mapped_column(String(120))
    purpose: Mapped[str] = mapped_column(String(10))
    property_type: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(20))
    title: Mapped[str] = mapped_column(String(160))
    price_amount: Mapped[Decimal] = mapped_column(Numeric(16, 2))
    price_currency: Mapped[str] = mapped_column(String(3))
    size_value: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    size_unit: Mapped[str] = mapped_column(String(8))
    bedrooms: Mapped[int]
    bathrooms: Mapped[int]
    latitude: Mapped[float | None]
    longitude: Mapped[float | None]
    owner_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    description: Mapped[str] = mapped_column(Text, default="", server_default="")
    reference: Mapped[str | None] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    photos: Mapped[list["ListingPhotoModel"]] = relationship(
        cascade="all, delete-orphan",
        lazy="selectin",
        order_by="ListingPhotoModel.position",
    )


class ListingPhotoModel(Base):
    __tablename__ = "listing_photos"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True)
    listing_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("listings.id", ondelete="CASCADE"), index=True
    )
    position: Mapped[int]
    key: Mapped[str] = mapped_column(String(220))
    thumb_key: Mapped[str] = mapped_column(String(220))
    width: Mapped[int]
    height: Mapped[int]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
