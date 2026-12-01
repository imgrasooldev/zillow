"""Authentication use cases: register, password login, OTP login, refresh rotation, logout."""

import hmac
import secrets
import uuid
from dataclasses import dataclass
from datetime import timedelta

from app.core.exceptions.errors import (
    AuthenticationError,
    PermissionDeniedError,
    RateLimitedError,
    ValidationFailedError,
)
from app.core.security.rate_limit import RateLimiter
from app.modules.authentication.domain.models import (
    OtpChallenge,
    OtpRepository,
    PasswordHasher,
    RefreshSession,
    SessionRepository,
    SmsSender,
    sha256,
    utcnow,
)
from app.modules.authentication.infrastructure.adapters.jwt_tokens import JwtTokenService
from app.modules.users.public import (
    SELF_SERVICE_ROLES,
    Role,
    User,
    UserRepository,
    normalize_email,
    normalize_phone,
)

COMMON_PASSWORDS = frozenset(
    {"password", "password1", "12345678", "123456789", "qwerty123", "11111111", "basera123"}
)
WRONG_LOGIN = "Email or password is incorrect."


@dataclass(frozen=True, slots=True)
class TokenPair:
    access_token: str
    expires_in: int
    refresh_token: str
    user: User


@dataclass(frozen=True, slots=True)
class OtpSent:
    expires_in: int
    dev_code: str | None


@dataclass(frozen=True, slots=True)
class AuthConfig:
    refresh_lifetime: timedelta
    otp_lifetime: timedelta
    otp_max_attempts: int
    otp_pepper: str
    expose_otp: bool


def check_password_strength(password: str) -> None:
    if len(password) < 8 or len(password) > 128:
        raise ValidationFailedError("Use 8 to 128 characters for your password.", field="password")
    if password.lower() in COMMON_PASSWORDS or password.isdigit():
        raise ValidationFailedError("This password is too easy to guess.", field="password")


class AuthService:
    def __init__(
        self,
        *,
        users: UserRepository,
        sessions: SessionRepository,
        otps: OtpRepository,
        hasher: PasswordHasher,
        tokens: JwtTokenService,
        sms: SmsSender,
        limiter: RateLimiter,
        config: AuthConfig,
    ) -> None:
        self.users = users
        self.sessions = sessions
        self.otps = otps
        self.hasher = hasher
        self.tokens = tokens
        self.sms = sms
        self.limiter = limiter
        self.config = config
        self._dummy_hash = hasher.hash(secrets.token_urlsafe(16))

    # ---- tokens -------------------------------------------------------------------------

    async def _issue(
        self, user: User, user_agent: str | None, family_id: uuid.UUID | None = None
    ) -> tuple[TokenPair, RefreshSession]:
        refresh = secrets.token_urlsafe(48)
        session = RefreshSession(
            user_id=user.id,
            family_id=family_id or uuid.uuid4(),
            token_hash=sha256(refresh),
            expires_at=utcnow() + self.config.refresh_lifetime,
            user_agent=(user_agent or "")[:255] or None,
        )
        await self.sessions.add(session)
        access = self.tokens.issue(user.id, {r.value for r in user.roles})
        pair = TokenPair(access, int(self.tokens.lifetime.total_seconds()), refresh, user)
        return pair, session

    def _ensure_active(self, user: User) -> None:
        if not user.is_active:
            raise PermissionDeniedError("This account is suspended. Please contact support.")

    # ---- password -----------------------------------------------------------------------

    async def register(
        self,
        *,
        full_name: str,
        email: str,
        password: str,
        phone: str | None,
        role: Role,
        user_agent: str | None,
        client_ip: str,
    ) -> TokenPair:
        await self.limiter.hit(f"register:{client_ip}", limit=10, window_seconds=3600)
        if role not in SELF_SERVICE_ROLES:
            raise PermissionDeniedError("This role cannot be chosen at sign-up.")
        check_password_strength(password)
        user = User(
            full_name=full_name,
            email=normalize_email(email),
            phone=normalize_phone(phone) if phone else None,
            password_hash=self.hasher.hash(password),
            roles={Role.Buyer, role},
        )
        await self.users.add(user)
        pair, _ = await self._issue(user, user_agent)
        return pair

    async def login(
        self, *, email: str, password: str, user_agent: str | None, client_ip: str
    ) -> TokenPair:
        normalized = normalize_email(email)
        await self.limiter.hit(f"login-ip:{client_ip}", limit=30, window_seconds=900)
        await self.limiter.hit(f"login-email:{normalized}", limit=5, window_seconds=900)
        user = await self.users.get_by_email(normalized)
        stored = user.password_hash if user and user.password_hash else self._dummy_hash
        valid = self.hasher.verify(stored, password)
        if not user or not user.password_hash or not valid:
            raise AuthenticationError(WRONG_LOGIN)
        self._ensure_active(user)
        pair, _ = await self._issue(user, user_agent)
        return pair

    # ---- refresh and logout -------------------------------------------------------------

    async def refresh(self, *, refresh_token: str, user_agent: str | None) -> TokenPair:
        now = utcnow()
        current = await self.sessions.get_by_token_hash(sha256(refresh_token))
        if current is None or current.is_expired(now):
            raise AuthenticationError("Your session has expired. Please sign in again.")
        if current.is_revoked:
            # A used token came back: someone may have stolen it. End the whole family.
            await self.sessions.revoke_family(current.family_id, now)
            raise AuthenticationError("Please sign in again for your security.")
        user = await self.users.get(current.user_id)
        if user is None:
            raise AuthenticationError("Please sign in again.")
        self._ensure_active(user)
        pair, new_session = await self._issue(user, user_agent, current.family_id)
        current.revoked_at = now
        current.replaced_by = new_session.id
        await self.sessions.save(current)
        return pair

    async def logout(self, *, refresh_token: str) -> None:
        session = await self.sessions.get_by_token_hash(sha256(refresh_token))
        if session is not None:
            await self.sessions.revoke_family(session.family_id, utcnow())

    # ---- OTP ----------------------------------------------------------------------------

    def _otp_hash(self, phone: str, code: str) -> str:
        return sha256(f"{self.config.otp_pepper}:{phone}:{code}")

    async def request_otp(self, *, phone: str, client_ip: str) -> OtpSent:
        normalized = normalize_phone(phone)
        await self.limiter.hit(f"otp-ip:{client_ip}", limit=20, window_seconds=3600)
        await self.limiter.hit(f"otp-phone:{normalized}", limit=3, window_seconds=600)
        code = f"{secrets.randbelow(1_000_000):06d}"
        await self.otps.add(
            OtpChallenge(
                phone=normalized,
                code_hash=self._otp_hash(normalized, code),
                expires_at=utcnow() + self.config.otp_lifetime,
            )
        )
        await self.sms.send(normalized, f"Your Basera code is {code}. It expires in 5 minutes.")
        return OtpSent(
            int(self.config.otp_lifetime.total_seconds()),
            code if self.config.expose_otp else None,
        )

    async def verify_otp(
        self, *, phone: str, code: str, full_name: str | None, user_agent: str | None
    ) -> TokenPair:
        normalized = normalize_phone(phone)
        challenge = await self.otps.latest_open(normalized)
        now = utcnow()
        if challenge is None or now >= challenge.expires_at:
            raise ValidationFailedError("This code has expired. Request a new one.", field="code")
        if challenge.attempts >= self.config.otp_max_attempts:
            raise RateLimitedError("Too many wrong codes. Request a new one.", retry_after=60)
        if not hmac.compare_digest(challenge.code_hash, self._otp_hash(normalized, code.strip())):
            challenge.attempts += 1
            await self.otps.save(challenge)
            left = max(0, self.config.otp_max_attempts - challenge.attempts)
            raise ValidationFailedError(
                "The code is not correct.", field="code", attempts_left=left
            )
        challenge.consumed_at = now
        await self.otps.save(challenge)

        user = await self.users.get_by_phone(normalized)
        if user is None:
            user = User(full_name=full_name or "Basera user", phone=normalized, phone_verified=True)
            await self.users.add(user)
        elif not user.phone_verified:
            user.phone_verified = True
            user.updated_at = now
            await self.users.save(user)
        self._ensure_active(user)
        pair, _ = await self._issue(user, user_agent)
        return pair
