"""Application errors. Each maps to an RFC 9457 Problem Details response."""

from typing import Any, ClassVar


class AppError(Exception):
    """Base error for expected, user-facing failures."""

    status_code: ClassVar[int] = 400
    error_type: ClassVar[str] = "bad-request"
    title: ClassVar[str] = "Bad request"

    def __init__(self, detail: str, **extra: Any) -> None:
        super().__init__(detail)
        self.detail = detail
        self.extra = extra


class NotFoundError(AppError):
    status_code = 404
    error_type = "not-found"
    title = "Resource not found"


class ConflictError(AppError):
    status_code = 409
    error_type = "conflict"
    title = "Conflict"


class ValidationFailedError(AppError):
    status_code = 422
    error_type = "validation-failed"
    title = "Validation failed"


class PermissionDeniedError(AppError):
    status_code = 403
    error_type = "permission-denied"
    title = "Permission denied"
