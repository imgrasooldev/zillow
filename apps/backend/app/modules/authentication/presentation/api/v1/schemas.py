"""Request and response models for /auth."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, SecretStr

from app.modules.authentication.application.auth_service import TokenPair
from app.modules.users.public import Role, User


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class RegisterRequest(_Strict):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(max_length=320)
    password: SecretStr = Field(min_length=8, max_length=128)
    phone: str | None = Field(default=None, max_length=20)
    role: Literal[Role.Buyer, Role.Owner, Role.Agent] = Role.Buyer


class LoginRequest(_Strict):
    email: str = Field(max_length=320)
    password: SecretStr = Field(max_length=128)


class RefreshRequest(_Strict):
    refresh_token: SecretStr = Field(min_length=20, max_length=200)


class OtpRequest(_Strict):
    phone: str = Field(max_length=20)


class OtpVerifyRequest(_Strict):
    phone: str = Field(max_length=20)
    code: str = Field(pattern=r"^\d{6}$")
    full_name: str | None = Field(default=None, min_length=2, max_length=120)


class UserResponse(BaseModel):
    id: uuid.UUID
    full_name: str
    email: str | None
    phone: str | None
    roles: list[Role]
    email_verified: bool
    phone_verified: bool
    created_at: datetime

    @classmethod
    def from_entity(cls, user: User) -> "UserResponse":
        return cls(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            phone=user.phone,
            roles=sorted(user.roles),
            email_verified=user.email_verified,
            phone_verified=user.phone_verified,
            created_at=user.created_at,
        )


class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"  # noqa: S105 - OAuth token type, not a secret
    expires_in: int
    refresh_token: str
    user: UserResponse

    @classmethod
    def from_pair(cls, pair: TokenPair) -> "TokenResponse":
        return cls(
            access_token=pair.access_token,
            expires_in=pair.expires_in,
            refresh_token=pair.refresh_token,
            user=UserResponse.from_entity(pair.user),
        )


class OtpSentResponse(BaseModel):
    sent: bool = True
    expires_in: int
    dev_code: str | None = Field(default=None, description="Development only.")
