"""Sliding-window rate limiting.

`InMemoryRateLimiter` works for one process. Production uses the same interface backed by Redis
so limits hold across every instance.
"""

import math
import time
from collections import deque
from typing import Protocol

from app.core.exceptions.errors import RateLimitedError


class RateLimiter(Protocol):
    async def hit(self, key: str, *, limit: int, window_seconds: int) -> None:
        """Record one attempt; raise RateLimitedError when over the limit."""
        ...


class InMemoryRateLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = {}

    async def hit(self, key: str, *, limit: int, window_seconds: int) -> None:
        now = time.monotonic()
        hits = self._hits.setdefault(key, deque())
        while hits and hits[0] <= now - window_seconds:
            hits.popleft()
        if len(hits) >= limit:
            retry_after = max(1, math.ceil(hits[0] + window_seconds - now))
            raise RateLimitedError(
                "Too many attempts. Please wait and try again.", retry_after=retry_after
            )
        hits.append(now)
