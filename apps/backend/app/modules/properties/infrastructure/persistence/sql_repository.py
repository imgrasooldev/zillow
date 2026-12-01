"""PostgreSQL listing store (SQLAlchemy 2, async)."""

import uuid

from sqlalchemy import Select, or_, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.properties.domain.entities.listing import (
    CountryCode,
    Listing,
    ListingPhoto,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.repositories.listing_repository import (
    ListingFilters,
    ListingSort,
)
from app.modules.properties.domain.value_objects.area import Area, AreaUnit
from app.modules.properties.infrastructure.persistence.memory_repository import to_cursor
from app.modules.properties.infrastructure.persistence.models import (
    ListingModel,
    ListingPhotoModel,
)
from app.shared.pagination.cursor import Cursor, Page
from app.shared.value_objects.money import Currency, Money


def to_entity(row: ListingModel) -> Listing:
    return Listing(
        id=row.id,
        country=CountryCode(row.country),
        city=row.city,
        area_name=row.area_name,
        purpose=Purpose(row.purpose),
        property_type=PropertyType(row.property_type),
        status=ListingStatus(row.status),
        title=row.title,
        price=Money(row.price_amount, Currency(row.price_currency)),
        size=Area(row.size_value, AreaUnit(row.size_unit)),
        bedrooms=row.bedrooms,
        bathrooms=row.bathrooms,
        latitude=row.latitude,
        longitude=row.longitude,
        owner_id=row.owner_id,
        description=row.description or "",
        reference=row.reference,
        photos=[
            ListingPhoto(
                id=p.id,
                key=p.key,
                thumb_key=p.thumb_key,
                width=p.width,
                height=p.height,
                created_at=p.created_at,
            )
            for p in row.photos
        ],
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def to_row(listing: Listing) -> ListingModel:
    return ListingModel(
        id=listing.id,
        country=listing.country.value,
        city=listing.city,
        area_name=listing.area_name,
        purpose=listing.purpose.value,
        property_type=listing.property_type.value,
        status=listing.status.value,
        title=listing.title,
        price_amount=listing.price.amount,
        price_currency=listing.price.currency.value,
        size_value=listing.size.value,
        size_unit=listing.size.unit.value,
        bedrooms=listing.bedrooms,
        bathrooms=listing.bathrooms,
        latitude=listing.latitude,
        longitude=listing.longitude,
        owner_id=listing.owner_id,
        description=listing.description,
        reference=listing.reference,
        photos=[
            ListingPhotoModel(
                id=p.id,
                listing_id=listing.id,
                position=i,
                key=p.key,
                thumb_key=p.thumb_key,
                width=p.width,
                height=p.height,
                created_at=p.created_at,
            )
            for i, p in enumerate(listing.photos)
        ],
        created_at=listing.created_at,
        updated_at=listing.updated_at,
    )


def apply_filters(query: Select[ListingModel], f: ListingFilters) -> Select[ListingModel]:
    query = query.where(ListingModel.country == f.country.value)
    if f.only_public:
        query = query.where(ListingModel.status == ListingStatus.Live.value)
    if f.purpose:
        query = query.where(ListingModel.purpose == f.purpose.value)
    if f.property_type:
        query = query.where(ListingModel.property_type == f.property_type.value)
    if f.city:
        query = query.where(ListingModel.city.ilike(f.city))
    if f.min_bedrooms is not None:
        query = query.where(ListingModel.bedrooms >= f.min_bedrooms)
    if f.max_price is not None:
        query = query.where(ListingModel.price_amount <= f.max_price)
    if f.text:
        like = f"%{f.text}%"
        query = query.where(or_(ListingModel.title.ilike(like), ListingModel.area_name.ilike(like)))
    return query


class SqlListingRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get(self, listing_id: uuid.UUID) -> Listing | None:
        row = await self.session.get(ListingModel, listing_id)
        return to_entity(row) if row else None

    async def add(self, listing: Listing) -> None:
        self.session.add(to_row(listing))
        await self.session.flush()

    async def save(self, listing: Listing) -> None:
        await self.session.merge(to_row(listing))
        await self.session.flush()
        listing.events.clear()

    async def search(
        self, filters: ListingFilters, cursor: Cursor | None, limit: int
    ) -> Page[Listing]:
        query = apply_filters(select(ListingModel), filters)
        key = tuple_(ListingModel.price_amount, ListingModel.id)
        if filters.sort is ListingSort.PriceLow:
            if cursor and cursor.price is not None:
                query = query.where(key > tuple_(cursor.price, cursor.id))
            query = query.order_by(ListingModel.price_amount.asc(), ListingModel.id.asc())
        elif filters.sort is ListingSort.PriceHigh:
            if cursor and cursor.price is not None:
                query = query.where(key < tuple_(cursor.price, cursor.id))
            query = query.order_by(ListingModel.price_amount.desc(), ListingModel.id.desc())
        else:
            if cursor:
                query = query.where(
                    tuple_(ListingModel.created_at, ListingModel.id)
                    < tuple_(cursor.created_at, cursor.id)
                )
            query = query.order_by(ListingModel.created_at.desc(), ListingModel.id.desc())
        rows = list((await self.session.scalars(query.limit(limit + 1))).all())
        items = [to_entity(r) for r in rows[:limit]]
        more = len(rows) > limit
        next_cursor = to_cursor(items[-1], filters.sort) if more else None
        return Page(items, next_cursor)

    async def by_owner(self, owner_id: uuid.UUID, limit: int) -> list[Listing]:
        query = (
            select(ListingModel)
            .where(ListingModel.owner_id == owner_id)
            .order_by(ListingModel.created_at.desc(), ListingModel.id.desc())
            .limit(limit)
        )
        return [to_entity(r) for r in (await self.session.scalars(query)).all()]

    async def by_status(
        self, status: ListingStatus, country: CountryCode | None, limit: int
    ) -> list[Listing]:
        query = select(ListingModel).where(ListingModel.status == status.value)
        if country is not None:
            query = query.where(ListingModel.country == country.value)
        query = query.order_by(ListingModel.updated_at.asc(), ListingModel.id.asc()).limit(limit)
        return [to_entity(r) for r in (await self.session.scalars(query)).all()]
