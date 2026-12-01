"""HTTP routes for sign-up, sign-in, OTP, token refresh and sign-out."""

from fastapi import APIRouter, Request, Response, status

from app.modules.authentication.presentation.api.v1.schemas import (
    LoginRequest,
    OtpRequest,
    OtpSentResponse,
    OtpVerifyRequest,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.modules.authentication.presentation.dependencies import AuthServiceDep, CurrentUser

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _agent(request: Request) -> str | None:
    return request.headers.get("user-agent")


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create an account with email and password",
)
async def register(body: RegisterRequest, request: Request, auth: AuthServiceDep) -> TokenResponse:
    pair = await auth.register(
        full_name=body.full_name,
        email=body.email,
        password=body.password.get_secret_value(),
        phone=body.phone,
        role=body.role,
        user_agent=_agent(request),
        client_ip=_ip(request),
    )
    return TokenResponse.from_pair(pair)


@router.post("/login", response_model=TokenResponse, summary="Sign in with email and password")
async def login(body: LoginRequest, request: Request, auth: AuthServiceDep) -> TokenResponse:
    pair = await auth.login(
        email=body.email,
        password=body.password.get_secret_value(),
        user_agent=_agent(request),
        client_ip=_ip(request),
    )
    return TokenResponse.from_pair(pair)


@router.post(
    "/refresh", response_model=TokenResponse, summary="Swap a refresh token for new tokens"
)
async def refresh(body: RefreshRequest, request: Request, auth: AuthServiceDep) -> TokenResponse:
    pair = await auth.refresh(
        refresh_token=body.refresh_token.get_secret_value(), user_agent=_agent(request)
    )
    return TokenResponse.from_pair(pair)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT, summary="Sign out on this device")
async def logout(body: RefreshRequest, auth: AuthServiceDep) -> Response:
    await auth.logout(refresh_token=body.refresh_token.get_secret_value())
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/otp/request", response_model=OtpSentResponse, summary="Send a sign-in code by SMS")
async def request_otp(body: OtpRequest, request: Request, auth: AuthServiceDep) -> OtpSentResponse:
    sent = await auth.request_otp(phone=body.phone, client_ip=_ip(request))
    return OtpSentResponse(expires_in=sent.expires_in, dev_code=sent.dev_code)


@router.post("/otp/verify", response_model=TokenResponse, summary="Sign in with the SMS code")
async def verify_otp(
    body: OtpVerifyRequest, request: Request, auth: AuthServiceDep
) -> TokenResponse:
    pair = await auth.verify_otp(
        phone=body.phone, code=body.code, full_name=body.full_name, user_agent=_agent(request)
    )
    return TokenResponse.from_pair(pair)


@router.get("/me", response_model=UserResponse, summary="The signed-in user")
async def me(user: CurrentUser) -> UserResponse:
    return UserResponse.from_entity(user)
