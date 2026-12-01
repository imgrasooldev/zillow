"""Unit tests for value objects and the listing lifecycle."""

import uuid
from datetime import UTC, datetime
from decimal import Decimal

import pytest

from app.core.exceptions.errors import ValidationFailedError
from app.modules.properties.domain.entities.listing import (
    CountryCode,
    Listing,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.exceptions import InvalidStatusTransitionError
from app.modules.properties.domain.value_objects.area import Area, AreaUnit
from app.shared.pagination.cursor import Cursor
from app.shared.value_objects.money import Currency, Money


def make_listing(**overrides: object) -> Listing:
    data: dict[str, object] = {
        "country": CountryCode.Pakistan,
        "city": "Lahore",
        "area_name": "DHA Phase 6",
        "purpose": Purpose.Sale,
        "property_type": PropertyType.House,
        "title": "10 marla house",
        "price": Money(Decimal("46000000"), Currency.PKR),
        "size": Area(Decimal("10"), AreaUnit.Marla),
        "bedrooms": 5,
        "bathrooms": 6,
    }
    data.update(overrides)
    return Listing(**data)  # type: ignore[arg-type]


class TestArea:
    def test_marla_to_square_feet(self) -> None:
        assert Area(Decimal("10"), AreaUnit.Marla).to(AreaUnit.SquareFeet).value == Decimal(
            "2250.00"
        )

    def test_kanal_is_twenty_marla(self) -> None:
        assert Area(Decimal("1"), AreaUnit.Kanal).to(AreaUnit.Marla).value == Decimal("20.00")

    def test_square_metres_to_feet(self) -> None:
        assert Area(Decimal("100"), AreaUnit.SquareMetres).to(AreaUnit.SquareFeet).value == Decimal(
            "1076.39"
        )

    def test_rejects_zero(self) -> None:
        with pytest.raises(ValueError, match="greater than zero"):
            Area(Decimal("0"), AreaUnit.SquareFeet)


class TestMoney:
    def test_rounds_to_two_decimals(self) -> None:
        assert Money(Decimal("10.005"), Currency.AED).amount == Decimal("10.01")

    def test_cannot_add_different_currencies(self) -> None:
        with pytest.raises(ValueError, match="different currencies"):
            _ = Money(Decimal("1"), Currency.AED) + Money(Decimal("1"), Currency.USD)


class TestListingLifecycle:
    def test_new_listing_is_a_private_draft(self) -> None:
        listing = make_listing()
        assert listing.status is ListingStatus.Draft
        assert not listing.is_public

    def test_review_then_approve_makes_it_live_and_records_events(self) -> None:
        listing = make_listing()
        listing.submit_for_review()
        listing.approve()
        assert listing.is_public
        assert [e.new_status for e in listing.events] == [
            ListingStatus.InReview,
            ListingStatus.Live,
        ]

    def test_draft_cannot_go_straight_to_live(self) -> None:
        with pytest.raises(InvalidStatusTransitionError):
            make_listing().approve()

    def test_sold_is_final(self) -> None:
        listing = make_listing(status=ListingStatus.Live)
        listing.change_status(ListingStatus.Sold)
        with pytest.raises(InvalidStatusTransitionError):
            listing.submit_for_review()

    def test_plot_cannot_have_bedrooms(self) -> None:
        with pytest.raises(ValueError, match="plot"):
            make_listing(property_type=PropertyType.Plot, bedrooms=2)


class TestCursor:
    def test_round_trip(self) -> None:
        cursor = Cursor(datetime(2026, 12, 1, tzinfo=UTC), uuid.uuid4())
        assert Cursor.decode(cursor.encode()) == cursor

    def test_garbage_is_rejected(self) -> None:
        with pytest.raises(ValidationFailedError):
            Cursor.decode("not-a-cursor!!")
