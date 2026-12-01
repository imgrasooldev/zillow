"""The first admin is created (or promoted) from settings at startup."""

from app.modules.users.public import InMemoryUserRepository, Role, User, ensure_admin


async def test_creates_admin_once() -> None:
    users = InMemoryUserRepository()
    first = await ensure_admin(users, " Boss@Example.com ", "hash", "Basera admin")
    again = await ensure_admin(users, "boss@example.com", "other-hash", "Basera admin")
    assert first.id == again.id
    assert first.roles == {Role.Admin}
    assert again.password_hash == "hash"


async def test_promotes_existing_account() -> None:
    users = InMemoryUserRepository()
    await users.add(User(full_name="Sara Khan", email="sara@example.com"))
    user = await ensure_admin(users, "sara@example.com", "hash", "Basera admin")
    assert user.roles == {Role.Buyer, Role.Admin}
    assert user.password_hash is None
