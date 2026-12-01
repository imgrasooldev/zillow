"""A photo after cleaning: what the infrastructure hands back to the use case."""

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class ProcessedPhoto:
    full: bytes
    thumb: bytes
    width: int
    height: int
