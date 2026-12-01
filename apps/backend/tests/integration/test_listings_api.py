"""API tests for health and listings (in-memory storage with demo data)."""

import uuid

from httpx import AsyncClient

NEW_LISTING = {
    "country": "ae",
    "city": "Dubai",
    "area_name": "Downtown Dubai",
    "purpose": "sale",
    "property_type": "apartment",
    "title": "1-bed apartment near Dubai Mall",
    "price": "1850000",
    "size_value": "820",
    "size_unit": "sqft",
    "bedrooms": 1,
    "bathrooms": 2,
}


async def test_health_endpoints(client: AsyncClient) -> None:
    assert (await client.get("/health/live")).json() == {"status": "ok"}
    ready = await client.get("/health/ready")
    assert ready.status_code == 200
    assert ready.json()["checks"]["database"] == "memory"


async def test_responses_carry_request_id_and_security_headers(client: AsyncClient) -> None:
    response = await client.get("/health/live", headers={"X-Request-ID": "test-request-1234"})
    assert response.headers["X-Request-ID"] == "test-request-1234"
    assert response.headers["X-Content-Type-Options"] == "nosniff"


async def test_search_returns_only_that_country(client: AsyncClient) -> None:
    body = (await client.get("/api/v1/listings", params={"country": "pk"})).json()
    assert body["items"]
    assert {item["country"] for item in body["items"]} == {"pk"}


async def test_search_filters_and_converts_units(client: AsyncClient) -> None:
    params = {"country": "pk", "type": "plot"}
    items = (await client.get("/api/v1/listings", params=params)).json()["items"]
    assert len(items) == 1
    assert items[0]["size"]["marla"] == "20.00"
    assert items[0]["price"] == {"amount": "34800000.00", "currency": "PKR"}


async def test_cursor_pagination_walks_all_pages(client: AsyncClient) -> None:
    seen: list[str] = []
    cursor = None
    while True:
        params = {"country": "pk", "limit": 2} | ({"cursor": cursor} if cursor else {})
        page = (await client.get("/api/v1/listings", params=params)).json()
        seen += [item["id"] for item in page["items"]]
        cursor = page["next_cursor"]
        if not cursor:
            break
    assert len(seen) == len(set(seen)) == 4


async def test_unknown_listing_is_problem_json(client: AsyncClient) -> None:
    response = await client.get(f"/api/v1/listings/{uuid.uuid4()}")
    assert response.status_code == 404
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["title"] == "Listing not found"


async def test_invalid_input_is_422_problem(client: AsyncClient) -> None:
    response = await client.post("/api/v1/listings", json={**NEW_LISTING, "price": "-5"})
    assert response.status_code == 422
    assert any(e["field"] == "price" for e in response.json()["errors"])


async def test_new_listing_goes_live_only_after_review(client: AsyncClient) -> None:
    created = await client.post("/api/v1/listings", json=NEW_LISTING)
    assert created.status_code == 201
    listing = created.json()
    assert listing["status"] == "draft"
    assert listing["price"]["currency"] == "AED"
    url = f"/api/v1/listings/{listing['id']}"
    assert (await client.get(url)).status_code == 404

    blocked = await client.post(f"{url}/status", json={"status": "live"})
    assert blocked.status_code == 409

    for step in ("in_review", "live"):
        moved = await client.post(f"{url}/status", json={"status": step})
        assert moved.json()["status"] == step
    assert (await client.get(url)).json()["title"] == NEW_LISTING["title"]
