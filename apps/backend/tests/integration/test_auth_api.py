"""API tests for sign-up, sign-in, refresh rotation, OTP and rate limits."""

from httpx import AsyncClient

from tests.conftest import PASSWORD, SignUp, bearer

AUTH = "/api/v1/auth"


async def test_register_returns_tokens_and_profile(client: AsyncClient, sign_up: SignUp) -> None:
    tokens = await sign_up("Sara@Example.com", role="agent")
    assert tokens["token_type"] == "bearer"
    assert tokens["user"]["email"] == "sara@example.com"
    assert set(tokens["user"]["roles"]) == {"buyer", "agent"}
    me = await client.get(f"{AUTH}/me", headers=bearer(tokens))
    assert me.json()["email"] == "sara@example.com"


async def test_duplicate_email_is_conflict(client: AsyncClient, sign_up: SignUp) -> None:
    await sign_up("dup@example.com")
    body = {"full_name": "Other", "email": "dup@example.com", "password": PASSWORD}
    assert (await client.post(f"{AUTH}/register", json=body)).status_code == 409


async def test_admin_cannot_be_chosen_at_sign_up(client: AsyncClient) -> None:
    body = {"full_name": "Eve", "email": "eve@example.com", "password": PASSWORD, "role": "admin"}
    assert (await client.post(f"{AUTH}/register", json=body)).status_code == 422


async def test_weak_password_is_rejected(client: AsyncClient) -> None:
    body = {"full_name": "Ali", "email": "ali@example.com", "password": "12345678"}
    response = await client.post(f"{AUTH}/register", json=body)
    assert response.status_code == 422
    assert response.json()["field"] == "password"


async def test_login_and_generic_error(client: AsyncClient, sign_up: SignUp) -> None:
    await sign_up("login@example.com")
    ok = await client.post(
        f"{AUTH}/login", json={"email": "login@example.com", "password": PASSWORD}
    )
    assert ok.status_code == 200
    wrong = await client.post(f"{AUTH}/login", json={"email": "login@example.com", "password": "x"})
    missing = await client.post(f"{AUTH}/login", json={"email": "no@example.com", "password": "x"})
    assert wrong.status_code == missing.status_code == 401
    assert wrong.json()["detail"] == missing.json()["detail"]
    assert wrong.headers["WWW-Authenticate"].startswith("Bearer")


async def test_login_is_rate_limited_per_email(client: AsyncClient, sign_up: SignUp) -> None:
    await sign_up("brute@example.com")
    body = {"email": "brute@example.com", "password": "wrong-password"}
    codes = [(await client.post(f"{AUTH}/login", json=body)).status_code for _ in range(6)]
    assert codes[:5] == [401] * 5
    assert codes[5] == 429
    blocked = await client.post(f"{AUTH}/login", json=body)
    assert int(blocked.headers["Retry-After"]) > 0


async def test_me_requires_a_valid_token(client: AsyncClient) -> None:
    assert (await client.get(f"{AUTH}/me")).status_code == 401
    bad = {"Authorization": "Bearer not-a-token"}
    assert (await client.get(f"{AUTH}/me", headers=bad)).status_code == 401


async def test_refresh_rotates_and_detects_reuse(client: AsyncClient, sign_up: SignUp) -> None:
    first = await sign_up("rotate@example.com")
    second = await client.post(f"{AUTH}/refresh", json={"refresh_token": first["refresh_token"]})
    assert second.status_code == 200
    new_refresh = second.json()["refresh_token"]
    assert new_refresh != first["refresh_token"]

    # The old token comes back (stolen?): it fails and the whole family is ended.
    reuse = await client.post(f"{AUTH}/refresh", json={"refresh_token": first["refresh_token"]})
    assert reuse.status_code == 401
    after = await client.post(f"{AUTH}/refresh", json={"refresh_token": new_refresh})
    assert after.status_code == 401


async def test_logout_ends_the_session(client: AsyncClient, sign_up: SignUp) -> None:
    tokens = await sign_up("bye@example.com")
    body = {"refresh_token": tokens["refresh_token"]}
    assert (await client.post(f"{AUTH}/logout", json=body)).status_code == 204
    assert (await client.post(f"{AUTH}/refresh", json=body)).status_code == 401


async def test_otp_sign_in_creates_a_verified_phone_user(client: AsyncClient) -> None:
    sent = await client.post(f"{AUTH}/otp/request", json={"phone": "0300 1234567"})
    assert sent.status_code == 200
    code = sent.json()["dev_code"]
    wrong = "000000" if code != "000000" else "111111"
    bad = await client.post(f"{AUTH}/otp/verify", json={"phone": "+923001234567", "code": wrong})
    assert bad.status_code == 422
    assert bad.json()["attempts_left"] == 4

    body = {"phone": "+923001234567", "code": code, "full_name": "Hamza"}
    ok = await client.post(f"{AUTH}/otp/verify", json=body)
    assert ok.status_code == 200
    user = ok.json()["user"]
    assert (user["phone"], user["phone_verified"], user["full_name"]) == (
        "+923001234567",
        True,
        "Hamza",
    )
    again = await client.post(f"{AUTH}/otp/verify", json=body)
    assert again.status_code == 422


async def test_otp_requests_are_limited_per_phone(client: AsyncClient) -> None:
    body = {"phone": "+971501234567"}
    codes = [(await client.post(f"{AUTH}/otp/request", json=body)).status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]


async def test_invalid_phone_is_rejected(client: AsyncClient) -> None:
    response = await client.post(f"{AUTH}/otp/request", json={"phone": "12345"})
    assert response.status_code == 422
