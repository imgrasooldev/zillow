"""Alembic environment: async migrations using the app's settings and models."""

import asyncio

from alembic import context
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import create_async_engine

from app.core.config.settings import get_settings
from app.infrastructure.database.session import Base
from app.modules.authentication.infrastructure.persistence import models as _auth  # noqa: F401
from app.modules.properties.infrastructure.persistence import models as _listings  # noqa: F401
from app.modules.users.infrastructure.persistence import models as _users  # noqa: F401

target_metadata = Base.metadata


def run_offline() -> None:
    context.configure(
        url=get_settings().database_url,
        target_metadata=target_metadata,
        literal_binds=True,
        compare_type=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def _run(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata, compare_type=True)
    with context.begin_transaction():
        context.run_migrations()


async def run_online() -> None:
    engine = create_async_engine(get_settings().database_url)
    async with engine.connect() as connection:
        await connection.run_sync(_run)
    await engine.dispose()


if context.is_offline_mode():
    run_offline()
else:
    asyncio.run(run_online())
