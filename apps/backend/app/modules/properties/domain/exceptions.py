"""Errors raised by the properties domain."""

from app.core.exceptions.errors import ConflictError, NotFoundError


class ListingNotFoundError(NotFoundError):
    title = "Listing not found"


class InvalidStatusTransitionError(ConflictError):
    title = "Status change not allowed"


class PhotoNotFoundError(NotFoundError):
    title = "Photo not found"
