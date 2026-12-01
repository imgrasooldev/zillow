"""Short-lived JWT access tokens (HS256). Refresh tokens are opaque and stored hashed."""

import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

import jwt

from app.core.exceptions.errors import AuthenticationError

AUDIENCE = "basera-api"
ALGORITHM = "HS256"


@dataclass(frozen=True, slots=True)
class AccessClaims:
    user_id: uuid.UUID
    roles: frozenset[str]


class JwtTokenService:
    def __init__(self, secret: str, issuer: str, lifetime: timedelta) -> None:
        self._secret = secret
        self._issuer = issuer
        self.lifetime = lifetime

    def issue(self, user_id: uuid.UUID, roles: set[str]) -> str:
        now = datetime.now(UTC)
        payload = {
            "sub": str(user_id),
            "roles": sorted(roles),
            "iss": self._issuer,
            "aud": AUDIENCE,
            "iat": now,
            "nbf": now,
            "exp": now + self.lifetime,
            "jti": uuid.uuid4().hex,
        }
        return jwt.encode(payload, self._secret, algorithm=ALGORITHM)

    def verify(self, token: str) -> AccessClaims:
        try:
            data = jwt.decode(
                token,
                self._secret,
                algorithms=[ALGORITHM],
                audience=AUDIENCE,
                issuer=self._issuer,
                options={"require": ["sub", "exp", "iat", "iss", "aud"]},
            )
            return AccessClaims(uuid.UUID(data["sub"]), frozenset(data.get("roles", [])))
        except (jwt.PyJWTError, ValueError) as exc:
            raise AuthenticationError("Your session has expired. Please sign in again.") from exc
