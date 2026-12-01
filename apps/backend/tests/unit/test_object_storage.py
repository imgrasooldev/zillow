"""Storage keys can never point outside the storage root."""

from pathlib import Path

import pytest

from app.infrastructure.storage.object_storage import LocalDiskStorage


@pytest.mark.parametrize(
    "key", ["../etc/passwd", "listings/../../x", "/abs.webp", "a//b", "A.webp"]
)
async def test_unsafe_keys_are_refused(tmp_path: Path, key: str) -> None:
    storage = LocalDiskStorage(tmp_path, "http://media.test")
    with pytest.raises(ValueError):
        await storage.put(key, b"x", "image/webp")


async def test_put_url_and_delete(tmp_path: Path) -> None:
    storage = LocalDiskStorage(tmp_path, "http://media.test/")
    await storage.put("listings/1/a.webp", b"data", "image/webp")
    assert (tmp_path / "listings/1/a.webp").read_bytes() == b"data"
    assert storage.url("listings/1/a.webp") == "http://media.test/listings/1/a.webp"
    await storage.delete("listings/1/a.webp")
    await storage.delete("listings/1/a.webp")  # deleting twice is fine
    assert not (tmp_path / "listings/1/a.webp").exists()
