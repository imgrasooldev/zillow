"""Turn an uploaded photo into a clean WebP and a thumbnail.

Re-encoding drops all metadata (EXIF, GPS, camera serials), so a seller's exact location
or device never leaks through a listing photo. Pillow is not trusted with huge or odd files:
pixel count is capped and only JPEG / PNG / WebP are accepted, whatever the filename says.
"""

import asyncio
import io

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.exceptions.errors import ValidationFailedError
from app.modules.properties.domain.value_objects.photo import ProcessedPhoto

ALLOWED_FORMATS = frozenset({"JPEG", "PNG", "WEBP", "MPO"})
MAX_PIXELS = 40_000_000
FULL_SIDE = 2000
THUMB_SIDE = 640
MIN_SIDE = 400


def _encode(image: Image.Image, side: int, quality: int) -> tuple[bytes, int, int]:
    copy = image.copy()
    copy.thumbnail((side, side), Image.Resampling.LANCZOS)
    out = io.BytesIO()
    copy.save(out, format="WEBP", quality=quality, method=4)
    return out.getvalue(), copy.width, copy.height


def _process(data: bytes) -> ProcessedPhoto:
    Image.MAX_IMAGE_PIXELS = MAX_PIXELS
    try:
        with Image.open(io.BytesIO(data)) as probe:
            if probe.format not in ALLOWED_FORMATS:
                raise ValidationFailedError("Use a JPEG, PNG or WebP photo.", field="photos")
            probe.verify()
        with Image.open(io.BytesIO(data)) as source:
            source.load()
            image = ImageOps.exif_transpose(source).convert("RGB")
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, SyntaxError) as exc:
        raise ValidationFailedError(
            "This file is not a photo we can read.", field="photos"
        ) from exc
    if min(image.size) < MIN_SIDE:
        raise ValidationFailedError(
            f"Photos must be at least {MIN_SIDE} pixels on each side.", field="photos"
        )
    full, width, height = _encode(image, FULL_SIDE, 82)
    thumb, _, _ = _encode(image, THUMB_SIDE, 76)
    return ProcessedPhoto(full=full, thumb=thumb, width=width, height=height)


async def process_photo(data: bytes) -> ProcessedPhoto:
    """CPU work runs in a thread so the event loop keeps serving other requests."""
    return await asyncio.to_thread(_process, data)
