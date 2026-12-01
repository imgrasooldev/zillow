"""Cursor-based pagination helpers (stable, fast on large tables)."""

import base64
import binascii
import uuid
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, InvalidOperation

from app.core.exceptions.errors import ValidationFailedError


@dataclass(frozen=True, slots=True)
class Cursor:
    """Position after the last item seen. `price` is set when results are sorted by price."""

    created_at: datetime
    id: uuid.UUID
    price: Decimal | None = None

    def encode(self) -> str:
        tail = f"|{self.price}" if self.price is not None else ""
        raw = f"{self.created_at.isoformat()}|{self.id}{tail}".encode()
        return base64.urlsafe_b64encode(raw).decode().rstrip("=")

    @classmethod
    def decode(cls, value: str) -> "Cursor":
        try:
            padded = value + "=" * (-len(value) % 4)
            created, ident, *rest = base64.urlsafe_b64decode(padded).decode().split("|")
            price = Decimal(rest[0]) if rest else None
            return cls(datetime.fromisoformat(created), uuid.UUID(ident), price)
        except (ValueError, binascii.Error, InvalidOperation) as exc:
            raise ValidationFailedError("The page cursor is not valid.") from exc


@dataclass(frozen=True, slots=True)
class Page[T]:
    items: list[T]
    next_cursor: str | None
