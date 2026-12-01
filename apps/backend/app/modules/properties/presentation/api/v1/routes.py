"""HTTP routes for listings. No business logic here: each route calls one use case."""

import uuid
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, File, Query, UploadFile, status

from app.core.exceptions.errors import ValidationFailedError
from app.modules.authentication.public import CurrentUser, OptionalUser, require_roles
from app.modules.properties.application.commands.listing_commands import (
    AddListingPhotos,
    ChangeListingStatus,
    CreateListing,
    CreateListingCommand,
    MakeCoverPhoto,
    PhotoUpload,
    RemoveListingPhoto,
)
from app.modules.properties.application.queries.listing_queries import GetListing, SearchListings
from app.modules.properties.domain.entities.listing import (
    CountryCode,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.exceptions import ListingNotFoundError
from app.modules.properties.domain.repositories.listing_repository import (
    ListingFilters,
    ListingSort,
)
from app.modules.properties.infrastructure.images import process_photo
from app.modules.properties.presentation.api.v1.schemas import (
    ChangeStatusRequest,
    CreateListingRequest,
    ListingPageResponse,
    ListingResponse,
)
from app.modules.properties.presentation.dependencies import (
    RepositoryDep,
    SettingsDep,
    StorageDep,
)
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


AdminDep = Annotated[User, Depends(require_roles(Role.Admin))]


@router.get("/mine", response_model=list[ListingResponse], summary="Listings I posted (any status)")
async def my_listings(repository: RepositoryDep, user: CurrentUser) -> list[ListingResponse]:
    return [ListingResponse.from_entity(x) for x in await repository.by_owner(user.id, 200)]


@router.get(
    "/review",
    response_model=list[ListingResponse],
    summary="Listings waiting for approval (admins)",
)
async def review_queue(
    repository: RepositoryDep,
    _: AdminDep,
    country: CountryCode | None = None,
    limit: Annotated[int, Query(ge=1, le=200)] = 100,
) -> list[ListingResponse]:
    items = await repository.by_status(ListingStatus.InReview, country, limit)
    return [ListingResponse.from_entity(x) for x in items]


@router.get(
    "/{listing_id}",
    response_model=ListingResponse,
    summary="Get one listing (live; the poster and admins also see drafts)",
)
async def get_listing(
    listing_id: uuid.UUID, repository: RepositoryDep, user: OptionalUser
) -> ListingResponse:
    listing = await GetListing(repository)(listing_id, include_private=True)
    can_see = listing.is_public or (
        user is not None and (user.has_any_role(Role.Admin) or listing.owner_id == user.id)
    )
    if not can_see:
        raise ListingNotFoundError(f"No listing with id {listing_id}.")
    return ListingResponse.from_entity(listing)


@router.post(
    "",
    response_model=ListingResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a draft listing (any signed-in user)",
)
async def create_listing(
    body: CreateListingRequest, repository: RepositoryDep, poster: CurrentUser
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


async def _read_limited(upload: UploadFile, max_bytes: int) -> bytes:
    data = await upload.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise ValidationFailedError(
            f"Each photo must be under {max_bytes // (1024 * 1024)} MB.", field="photos"
        )
    return data


@router.post(
    "/{listing_id}/photos",
    response_model=ListingResponse,
    summary="Add photos to a listing (poster or admin). JPEG, PNG or WebP.",
)
async def add_photos(
    listing_id: uuid.UUID,
    repository: RepositoryDep,
    storage: StorageDep,
    settings: SettingsDep,
    user: CurrentUser,
    photos: Annotated[list[UploadFile], File(description="One or more photos")],
) -> ListingResponse:
    if len(photos) > 30:
        raise ValidationFailedError("Upload up to 30 photos at a time.", field="photos")
    max_bytes = settings.max_photo_mb * 1024 * 1024
    uploads = [PhotoUpload(await _read_limited(p, max_bytes)) for p in photos]
    listing = await AddListingPhotos(repository, storage, process_photo)(
        listing_id, uploads, actor_id=user.id, is_admin=user.has_any_role(Role.Admin)
    )
    return ListingResponse.from_entity(listing, storage.url)


@router.delete(
    "/{listing_id}/photos/{photo_id}",
    response_model=ListingResponse,
    summary="Remove one photo (poster or admin)",
)
async def remove_photo(
    listing_id: uuid.UUID,
    photo_id: uuid.UUID,
    repository: RepositoryDep,
    storage: StorageDep,
    user: CurrentUser,
) -> ListingResponse:
    listing = await RemoveListingPhoto(repository, storage)(
        listing_id, photo_id, actor_id=user.id, is_admin=user.has_any_role(Role.Admin)
    )
    return ListingResponse.from_entity(listing, storage.url)


@router.post(
    "/{listing_id}/photos/{photo_id}/cover",
    response_model=ListingResponse,
    summary="Make this photo the cover (poster or admin)",
)
async def make_cover(
    listing_id: uuid.UUID,
    photo_id: uuid.UUID,
    repository: RepositoryDep,
    storage: StorageDep,
    user: CurrentUser,
) -> ListingResponse:
    listing = await MakeCoverPhoto(repository)(
        listing_id, photo_id, actor_id=user.id, is_admin=user.has_any_role(Role.Admin)
    )
    return ListingResponse.from_entity(listing, storage.url)
