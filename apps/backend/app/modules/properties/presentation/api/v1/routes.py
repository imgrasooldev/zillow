"""HTTP routes for listings. No business logic here: each route calls one use case."""

import uuid
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.modules.authentication.public import CurrentUser, require_roles
from app.modules.properties.application.commands.listing_commands import (
    ChangeListingStatus,
    CreateListing,
    CreateListingCommand,
)
from app.modules.properties.application.queries.listing_queries import GetListing, SearchListings
from app.modules.properties.domain.entities.listing import CountryCode, PropertyType, Purpose
from app.modules.properties.domain.repositories.listing_repository import (
    ListingFilters,
    ListingSort,
)
from app.modules.properties.presentation.api.v1.schemas import (
    ChangeStatusRequest,
    CreateListingRequest,
    ListingPageResponse,
    ListingResponse,
)
from app.modules.properties.presentation.dependencies import RepositoryDep, SettingsDep
from app.modules.users.public import Role, User

router = APIRouter(prefix="/listings", tags=["Listings"])


@router.get("", response_model=ListingPageResponse, summary="Search live listings")
async def search_listings(
    repository: RepositoryDep,
    settings: SettingsDep,
    country: CountryCode,
    purpose: Purpose | None = None,
    property_type: Annotated[PropertyType | None, Query(alias="type")] = None,
    city: Annotated[str | None, Query(max_length=80)] = None,
    min_bedrooms: Annotated[int | None, Query(ge=0, le=50)] = None,
    max_price: Annotated[Decimal | None, Query(gt=0)] = None,
    q: Annotated[str | None, Query(min_length=2, max_length=80)] = None,
    sort: ListingSort = ListingSort.Newest,
    cursor: Annotated[str | None, Query(max_length=200)] = None,
    limit: Annotated[int, Query(ge=1, le=200)] = 20,
) -> ListingPageResponse:
    filters = ListingFilters(
        country=country,
        purpose=purpose,
        property_type=property_type,
        city=city,
        min_bedrooms=min_bedrooms,
        max_price=max_price,
        text=q,
        sort=sort,
    )
    page = await SearchListings(repository, settings.max_page_size)(filters, cursor, limit)
    return ListingPageResponse(
        items=[ListingResponse.from_entity(x) for x in page.items], next_cursor=page.next_cursor
    )


@router.get("/{listing_id}", response_model=ListingResponse, summary="Get one live listing")
async def get_listing(listing_id: uuid.UUID, repository: RepositoryDep) -> ListingResponse:
    return ListingResponse.from_entity(await GetListing(repository)(listing_id))


PosterDep = Annotated[User, Depends(require_roles(Role.Owner, Role.Agent, Role.Admin))]


@router.post(
    "",
    response_model=ListingResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a draft listing (owners, agents and admins)",
)
async def create_listing(
    body: CreateListingRequest, repository: RepositoryDep, poster: PosterDep
) -> ListingResponse:
    command = CreateListingCommand(**body.model_dump(), owner_id=poster.id)
    return ListingResponse.from_entity(await CreateListing(repository)(command))


@router.post(
    "/{listing_id}/status",
    response_model=ListingResponse,
    summary="Move a listing to a new status (poster; approve or reject: admin)",
)
async def change_status(
    listing_id: uuid.UUID, body: ChangeStatusRequest, repository: RepositoryDep, user: CurrentUser
) -> ListingResponse:
    listing = await ChangeListingStatus(repository)(
        listing_id, body.status, actor_id=user.id, is_admin=user.has_any_role(Role.Admin)
    )
    return ListingResponse.from_entity(listing)
