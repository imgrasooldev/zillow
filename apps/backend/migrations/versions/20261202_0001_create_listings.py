"""Create the listings table and enable PostGIS.

Revision ID: 0001
Revises:
Create Date: 2026-12-02
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")
    op.create_table(
        "listings",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("country", sa.String(2), nullable=False),
        sa.Column("city", sa.String(80), nullable=False),
        sa.Column("area_name", sa.String(120), nullable=False),
        sa.Column("purpose", sa.String(10), nullable=False),
        sa.Column("property_type", sa.String(20), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("price_amount", sa.Numeric(16, 2), nullable=False),
        sa.Column("price_currency", sa.String(3), nullable=False),
        sa.Column("size_value", sa.Numeric(12, 2), nullable=False),
        sa.Column("size_unit", sa.String(8), nullable=False),
        sa.Column("bedrooms", sa.Integer(), nullable=False),
        sa.Column("bathrooms", sa.Integer(), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("price_amount >= 0", name="ck_listings_price_not_negative"),
        sa.CheckConstraint("size_value > 0", name="ck_listings_size_positive"),
        sa.PrimaryKeyConstraint("id", name="pk_listings"),
    )
    op.create_index(
        "ix_listings_search", "listings", ["country", "status", "purpose", "property_type"]
    )
    op.create_index("ix_listings_order", "listings", ["created_at", "id"])


def downgrade() -> None:
    op.drop_index("ix_listings_order", table_name="listings")
    op.drop_index("ix_listings_search", table_name="listings")
    op.drop_table("listings")
