"""User aggregate: identity, contact details and roles."""

import re
import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum

from app.core.exceptions.errors import ValidationFailedError


class Role(StrEnum):
    Buyer = "buyer"
    Owner = "owner"
    Agent = "agent"
    Admin = "admin"


SELF_SERVICE_ROLES = frozenset({Role.Buyer, Role.Owner, Role.Agent})
"""Roles a person may pick at sign-up. Admin is only granted by another admin."""


class UserStatus(StrEnum):
    Active = "active"
    Suspended = "suspended"


_EMAIL = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,255}\.[A-Za-z]{2,24}$")
_E164 = re.compile(r"^\+[1-9]\d{7,14}$")


def normalize_email(value: str) -> str:
    email = value.strip().lower()
    if not _EMAIL.match(email):
        raise ValidationFailedError("Enter a valid email address.", field="email")
    return email


def normalize_phone(value: str) -> str:
    """Return E.164 (+923001234567). Pakistani local numbers (03xx...) are converted."""
    digits = re.sub(r"[\s\-()]", "", value)
    if digits.startswith("00"):
        digits = "+" + digits[2:]
    elif re.fullmatch(r"03\d{9}", digits):
        digits = "+92" + digits[1:]
    if not _E164.match(digits):
        raise ValidationFailedError(
            "Enter the mobile number with country code, e.g. +971501234567.", field="phone"
        )
    return digits


def _now() -> datetime:
    return datetime.now(UTC)


@dataclass(slots=True)
class User:
    full_name: str
    email: str | None = None
    phone: str | None = None
    password_hash: str | None = None
    roles: set[Role] = field(default_factory=lambda: {Role.Buyer})
    status: UserStatus = UserStatus.Active
    email_verified: bool = False
    phone_verified: bool = False
    id: uuid.UUID = field(default_factory=uuid.uuid4)
    created_at: datetime = field(default_factory=_now)
    updated_at: datetime = field(default_factory=_now)

    def __post_init__(self) -> None:
        if not self.email and not self.phone:
            raise ValidationFailedError("A user needs an email or a mobile number.")
        self.full_name = self.full_name.strip()
        if not 2 <= len(self.full_name) <= 120:
            raise ValidationFailedError("Enter your full name.", field="full_name")

    @property
    def is_active(self) -> bool:
        return self.status is UserStatus.Active

    def has_any_role(self, *roles: Role) -> bool:
        return bool(self.roles.intersection(roles))
