"""Stops requests that run longer than the configured limit."""

import asyncio

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import JSONResponse, Response


class RequestTimeoutMiddleware(BaseHTTPMiddleware):
    def __init__(self, app: object, *, seconds: float) -> None:
        super().__init__(app)  # type: ignore[arg-type]
        self.seconds = seconds

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        try:
            return await asyncio.wait_for(call_next(request), timeout=self.seconds)
        except TimeoutError:
            return JSONResponse(
                {
                    "type": "https://errors.basera.dev/timeout",
                    "title": "Request timed out",
                    "status": 504,
                    "detail": "The request took too long.",
                    "instance": request.url.path,
                },
                status_code=504,
                media_type="application/problem+json",
            )
