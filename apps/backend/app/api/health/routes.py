"""Liveness and readiness probes for load balancers and orchestrators."""

import asyncio
from typing import Any

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.core.config.settings import get_settings

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("/live", summary="The process is up")
async def live() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready", summary="The app can serve traffic (dependencies reachable)")
async def ready(request: Request) -> JSONResponse:
    checks: dict[str, Any] = {}
    if get_settings().storage == "postgres":
        try:
            async with request.app.state.engine.connect() as conn:
                await asyncio.wait_for(conn.execute(text("SELECT 1")), timeout=2)
            checks["database"] = "ok"
        except Exception:
            checks["database"] = "unavailable"
    else:
        checks["database"] = "memory"
    healthy = "unavailable" not in checks.values()
    return JSONResponse(
        {"status": "ok" if healthy else "degraded", "checks": checks},
        status_code=200 if healthy else 503,
    )
