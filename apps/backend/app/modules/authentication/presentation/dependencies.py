"""Builds the auth service per request and resolves the signed-in user."""

from collections.abc import Callable, Coroutine
from datetime import timedelta
from typing import Annotated, Any, cast

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.dependencies.database import DbSession, SettingsDep
from app.core.exceptions.errors import AuthenticationError, PermissionDeniedError
from app.modules.authentication.application.auth_service import AuthConfig, AuthService
from app.modules.authentication.domain.models import OtpRepository, SessionRepository
from app.modules.authentication.infrastructure.adapters.jwt_tokens import JwtTokenService
from app.modules.authentication.infrastructure.persistence.sql_repositories import (
    SqlOtpRepository,
    SqlSessionRepository,
)
from app.modules.users.public import Role, User, UserRepositoryDep

bearer = HTTPBearer(auto_error=False, description="Access token from /auth/login")


def get_auth_service(
    request: Request, settings: SettingsDep, session: DbSession, users: UserRepositoryDep
) -> AuthService:
    state = request.app.state
    if session is None:
        sessions = cast(SessionRepository, state.memory_sessions)
        otps = cast(OtpRepository, state.memory_otps)
    else:
        sessions, otps = SqlSessionRepository(session), SqlOtpRepository(session)
    return AuthService(
        users=users,
        sessions=sessions,
        otps=otps,
        hasher=state.password_hasher,
        tokens=state.token_service,
        sms=state.sms_sender,
        limiter=state.rate_limiter,
        config=AuthConfig(
            refresh_lifetime=timedelta(days=settings.refresh_token_days),
            otp_lifetime=timedelta(minutes=settings.otp_minutes),
            otp_max_attempts=settings.otp_max_attempts,
            otp_pepper=settings.jwt_secret.get_secret_value(),
            expose_otp=settings.expose_otp_in_response,
        ),
    )


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]


async def get_current_user(
    request: Request,
    users: UserRepositoryDep,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AuthenticationError("Please sign in to continue.")
    tokens: JwtTokenService = request.app.state.token_service
    claims = tokens.verify(credentials.credentials)
    user = await users.get(claims.user_id)
    if user is None or not user.is_active:
        raise AuthenticationError("Please sign in again.")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


async def get_optional_user(
    request: Request,
    users: UserRepositoryDep,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> User | None:
    """The signed-in user, or None for visitors (a bad or expired token also gives None)."""
    try:
        return await get_current_user(request, users, credentials)
    except AuthenticationError:
        return None


OptionalUser = Annotated[User | None, Depends(get_optional_user)]


def require_roles(*roles: Role) -> Callable[[User], Coroutine[Any, Any, User]]:
    """Dependency factory: the signed-in user must have at least one of `roles`."""

    async def checker(user: CurrentUser) -> User:
        if not user.has_any_role(*roles):
            raise PermissionDeniedError("Your account cannot do this.")
        return user

    return checker
