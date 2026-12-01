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


class AuthenticationError(AppError):
    """Missing, invalid or expired credentials. Sends WWW-Authenticate: Bearer."""

    status_code = 401
    error_type = "unauthorized"
    title = "Sign in required"


class RateLimitedError(AppError):
    """Too many attempts. `retry_after` (seconds) becomes the Retry-After header."""

    status_code = 429
    error_type = "rate-limited"
    title = "Too many requests"

    def __init__(self, detail: str, *, retry_after: int) -> None:
        super().__init__(detail, retry_after=retry_after)
        self.retry_after = retry_after
