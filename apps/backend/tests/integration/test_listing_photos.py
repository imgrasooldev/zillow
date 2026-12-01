"""Photo upload: cleaned to WebP without metadata; only the poster or an admin changes them."""

import io
from typing import Any

from fastapi import FastAPI
from httpx import AsyncClient
from PIL import Image

from tests.conftest import SignUp, bearer
from tests.integration.test_listings_api import NEW_LISTING


def jpeg(width: int = 1200, height: int = 800, with_gps: bool = True) -> bytes:
    image = Image.new("RGB", (width, height), (180, 40, 40))
    exif = Image.Exif()
    if with_gps:
        exif[0x010F] = "PhoneMaker"  # camera make
        exif[0x8825] = {2: (24.0, 49.0, 0.0), 4: (54.0, 23.0, 0.0)}  # GPS
    out = io.BytesIO()
    image.save(out, format="JPEG", exif=exif)
    return out.getvalue()


async def make_listing(client: AsyncClient, owner: dict[str, Any]) -> str:
    response = await client.post("/api/v1/listings", json=NEW_LISTING, headers=bearer(owner))
    return str(response.json()["id"])


async def test_upload_cleans_photos_and_shows_them(
    client: AsyncClient, sign_up: SignUp, app: FastAPI
) -> None:
    owner = await sign_up()
    listing_id = await make_listing(client, owner)
    files = [
        ("photos", ("a.jpg", jpeg(), "image/jpeg")),
        ("photos", ("b.jpg", jpeg(900, 1300), "image/jpeg")),
    ]
    response = await client.post(
        f"/api/v1/listings/{listing_id}/photos", files=files, headers=bearer(owner)
    )
    assert response.status_code == 200, response.text
    photos = response.json()["photos"]
    assert len(photos) == 2
    assert photos[0]["url"].endswith(".webp") and photos[0]["thumb_url"].endswith("_t.webp")
    assert (photos[0]["width"], photos[1]["height"]) == (1200, 1300)

    storage = app.state.object_storage
    stored, content_type = storage.files[photos[0]["url"].removeprefix(storage.base_url + "/")]
    assert content_type == "image/webp"
    with Image.open(io.BytesIO(stored)) as clean:
        assert clean.format == "WEBP"
        assert not clean.getexif()  # no camera or GPS data left

    detail = await client.get(f"/api/v1/listings/{listing_id}", headers=bearer(owner))
    assert [p["id"] for p in detail.json()["photos"]] == [p["id"] for p in photos]


async def test_bad_files_are_refused(client: AsyncClient, sign_up: SignUp) -> None:
    owner = await sign_up()
    url = f"/api/v1/listings/{await make_listing(client, owner)}/photos"
    not_image = [("photos", ("x.jpg", b"<?php echo 1; ?>", "image/jpeg"))]
    tiny = [("photos", ("t.jpg", jpeg(200, 150, with_gps=False), "image/jpeg"))]
    gif = io.BytesIO()
    Image.new("RGB", (800, 800)).save(gif, format="GIF")
    wrong = [("photos", ("g.jpg", gif.getvalue(), "image/jpeg"))]
    for files in (not_image, tiny, wrong):
        response = await client.post(url, files=files, headers=bearer(owner))
        assert response.status_code == 422, response.text
        assert response.json()["field"] == "photos"


async def test_only_poster_changes_photos(
    client: AsyncClient, sign_up: SignUp, app: FastAPI
) -> None:
    owner = await sign_up()
    stranger = await sign_up("stranger@example.com", role="buyer")
    listing_id = await make_listing(client, owner)
    url = f"/api/v1/listings/{listing_id}/photos"
    files = [("photos", ("a.jpg", jpeg(), "image/jpeg"))]
    assert (await client.post(url, files=files, headers=bearer(stranger))).status_code == 403
    assert (await client.post(url, files=files)).status_code == 401

    first = (await client.post(url, files=files, headers=bearer(owner))).json()["photos"][0]
    second = (await client.post(url, files=files, headers=bearer(owner))).json()["photos"][1]

    cover = await client.post(f"{url}/{second['id']}/cover", headers=bearer(owner))
    assert [p["id"] for p in cover.json()["photos"]] == [second["id"], first["id"]]

    assert (
        await client.delete(f"{url}/{first['id']}", headers=bearer(stranger))
    ).status_code == 403
    removed = await client.delete(f"{url}/{first['id']}", headers=bearer(owner))
    assert [p["id"] for p in removed.json()["photos"]] == [second["id"]]
    storage = app.state.object_storage
    assert not any(first["id"] in key for key in storage.files)
    missing = await client.delete(f"{url}/{first['id']}", headers=bearer(owner))
    assert missing.status_code == 404
