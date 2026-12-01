"""API tests for health and listings (in-memory storage with demo data)."""

import uuid
from typing import Any

from httpx import AsyncClient

from tests.conftest import SignUp, bearer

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


async def test_price_sort_pages_in_order(client: AsyncClient) -> None:
    for sort, descending in (("price_asc", False), ("price_desc", True)):
        prices: list[float] = []
        cursor = None
        while True:
            params = {"country": "pk", "limit": 1, "sort": sort} | (
                {"cursor": cursor} if cursor else {}
            )
            page = (await client.get("/api/v1/listings", params=params)).json()
            prices += [float(item["price"]["amount"]) for item in page["items"]]
            cursor = page["next_cursor"]
            if not cursor:
                break
        assert len(prices) == 4
        assert prices == sorted(prices, reverse=descending)


async def test_unknown_listing_is_problem_json(client: AsyncClient) -> None:
    response = await client.get(f"/api/v1/listings/{uuid.uuid4()}")
    assert response.status_code == 404
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["title"] == "Listing not found"


async def test_invalid_input_is_422_problem(client: AsyncClient, sign_up: SignUp) -> None:
    owner = await sign_up()
    response = await client.post(
        "/api/v1/listings", json={**NEW_LISTING, "price": "-5"}, headers=bearer(owner)
    )
    assert response.status_code == 422
    assert any(e["field"] == "price" for e in response.json()["errors"])


async def test_posting_needs_an_owner_or_agent_account(
    client: AsyncClient, sign_up: SignUp
) -> None:
    assert (await client.post("/api/v1/listings", json=NEW_LISTING)).status_code == 401
    buyer = await sign_up("buyer@example.com", role="buyer")
    response = await client.post("/api/v1/listings", json=NEW_LISTING, headers=bearer(buyer))
    assert response.status_code == 403


async def test_listing_goes_live_only_after_admin_review(
    client: AsyncClient, sign_up: SignUp
) -> None:
    owner = await sign_up("owner@example.com", role="owner")
    other = await sign_up("other@example.com", role="agent")
    admin = await sign_up("admin@example.com", role="buyer", admin=True)

    created = await client.post("/api/v1/listings", json=NEW_LISTING, headers=bearer(owner))
    assert created.status_code == 201
    listing = created.json()
    assert (listing["status"], listing["price"]["currency"]) == ("draft", "AED")
    url = f"/api/v1/listings/{listing['id']}"
    assert (await client.get(url)).status_code == 404

    async def move(tokens: dict[str, Any], status: str) -> int:
        response = await client.post(
            f"{url}/status", json={"status": status}, headers=bearer(tokens)
        )
        return response.status_code

    assert await move(other, "in_review") == 403  # not their listing
    assert await move(owner, "live") == 403  # only the Basera team approves
    assert await move(owner, "in_review") == 200
    assert await move(admin, "live") == 200
    assert (await client.get(url)).json()["title"] == NEW_LISTING["title"]
    assert await move(owner, "sold") == 200
    assert await move(admin, "in_review") == 409  # sold is final
