"""Cursor-based pagination helpers (stable, fast on large tables)."""

import base64
import binascii
import uuid
from dataclasses import dataclass
from datetime import datetime

from app.core.exceptions.errors import ValidationFailedError


@dataclass(frozen=True, slots=True)
class Cursor:
    """Position after the last item seen: ordered by created_at desc, then id desc."""

    created_at: datetime
    id: uuid.UUID

    def encode(self) -> str:
        raw = f"{self.created_at.isoformat()}|{self.id}".encode()
        return base64.urlsafe_b64encode(raw).decode().rstrip("=")

    @classmethod
    def decode(cls, value: str) -> "Cursor":
        try:
            padded = value + "=" * (-len(value) % 4)
            created, ident = base64.urlsafe_b64decode(padded).decode().split("|", 1)
            return cls(datetime.fromisoformat(created), uuid.UUID(ident))
        except (ValueError, binascii.Error) as exc:
            raise ValidationFailedError("The page cursor is not valid.") from exc


@dataclass(frozen=True, slots=True)
class Page[T]:
    items: list[T]
    next_cursor: str | None
