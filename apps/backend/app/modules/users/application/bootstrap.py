"""Create the first admin account from settings, so the review queue has someone to run it."""

from datetime import UTC, datetime

from app.modules.users.domain.entities.user import Role, User, normalize_email
from app.modules.users.domain.repositories.user_repository import UserRepository


async def ensure_admin(users: UserRepository, email: str, password_hash: str, name: str) -> User:
    """Promote the account with this email to admin, or create it. Safe to run on every start."""
    address = normalize_email(email)
    user = await users.get_by_email(address)
    if user is None:
        user = User(
            full_name=name,
            email=address,
            password_hash=password_hash,
            roles={Role.Admin},
            email_verified=True,
        )
        await users.add(user)
        return user
    if Role.Admin not in user.roles:
        user.roles.add(Role.Admin)
        user.updated_at = datetime.now(UTC)
        await users.save(user)
    return user
