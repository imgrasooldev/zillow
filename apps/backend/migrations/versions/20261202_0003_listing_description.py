"""Listing description and reference (permit / licence / plot number).

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-02
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "listings", sa.Column("description", sa.Text(), nullable=False, server_default="")
    )
    op.add_column("listings", sa.Column("reference", sa.String(40), nullable=True))
    op.create_index("ix_listings_status_updated", "listings", ["status", "updated_at"])


def downgrade() -> None:
    op.drop_index("ix_listings_status_updated", table_name="listings")
    op.drop_column("listings", "reference")
    op.drop_column("listings", "description")
