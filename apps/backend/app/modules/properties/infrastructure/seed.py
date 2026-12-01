"""Sample listings for local demos (storage=memory, seed_demo_data=true)."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from app.modules.properties.domain.entities.listing import (
    CountryCode,
    Listing,
    ListingStatus,
    PropertyType,
    Purpose,
)
from app.modules.properties.domain.value_objects.area import Area, AreaUnit
from app.shared.value_objects.money import Currency, Money

_C = CountryCode
_T = PropertyType
_ROWS: list[
    tuple[CountryCode, str, str, Purpose, PropertyType, str, str, str, AreaUnit, int, int]
] = [
    (
        _C.UnitedArabEmirates,
        "Dubai",
        "Dubai Marina",
        Purpose.Sale,
        _T.Apartment,
        "2-bed apartment with marina view",
        "3270000",
        "1418",
        AreaUnit.SquareFeet,
        2,
        2,
    ),
    (
        _C.UnitedArabEmirates,
        "Dubai",
        "Palm Jumeirah",
        Purpose.Sale,
        _T.Villa,
        "5-bed villa on the Palm",
        "11000000",
        "3011",
        AreaUnit.SquareFeet,
        5,
        6,
    ),
    (
        _C.UnitedArabEmirates,
        "Dubai",
        "Business Bay",
        Purpose.Rent,
        _T.Apartment,
        "Furnished 1-bed in Business Bay",
        "95000",
        "780",
        AreaUnit.SquareFeet,
        1,
        1,
    ),
    (
        _C.SaudiArabia,
        "Riyadh",
        "Al Malqa",
        Purpose.Sale,
        _T.Villa,
        "4-bed family villa in Al Malqa",
        "3680000",
        "452",
        AreaUnit.SquareMetres,
        4,
        4,
    ),
    (
        _C.SaudiArabia,
        "Jeddah",
        "Obhur",
        Purpose.Rent,
        _T.Villa,
        "Sea-side villa in Obhur",
        "272000",
        "523",
        AreaUnit.SquareMetres,
        5,
        6,
    ),
    (
        _C.Pakistan,
        "Lahore",
        "DHA Phase 6",
        Purpose.Sale,
        _T.House,
        "10 marla house in DHA Phase 6",
        "46000000",
        "10",
        AreaUnit.Marla,
        5,
        6,
    ),
    (
        _C.Pakistan,
        "Lahore",
        "Bahria Town",
        Purpose.Sale,
        _T.House,
        "5 marla house in Bahria Town",
        "15500000",
        "5",
        AreaUnit.Marla,
        3,
        4,
    ),
    (
        _C.Pakistan,
        "Lahore",
        "DHA Phase 9 Prism",
        Purpose.Sale,
        _T.Plot,
        "1 kanal plot, possession",
        "34800000",
        "1",
        AreaUnit.Kanal,
        0,
        0,
    ),
    (
        _C.Pakistan,
        "Islamabad",
        "Gulberg Greens",
        Purpose.Rent,
        _T.Apartment,
        "2-bed flat in Gulberg Greens",
        "85000",
        "1100",
        AreaUnit.SquareFeet,
        2,
        2,
    ),
    (
        _C.UnitedStates,
        "Austin, TX",
        "Zilker",
        Purpose.Sale,
        _T.House,
        "4-bed house near Zilker Park",
        "1070000",
        "2350",
        AreaUnit.SquareFeet,
        4,
        3,
    ),
    (
        _C.UnitedStates,
        "Miami, FL",
        "Brickell",
        Purpose.Rent,
        _T.Apartment,
        "Brickell condo with bay view",
        "4200",
        "980",
        AreaUnit.SquareFeet,
        2,
        2,
    ),
]

_CURRENCY = {
    _C.UnitedArabEmirates: Currency.AED,
    _C.SaudiArabia: Currency.SAR,
    _C.Pakistan: Currency.PKR,
    _C.UnitedStates: Currency.USD,
}


def demo_listings() -> list[Listing]:
    start = datetime(2026, 11, 1, tzinfo=UTC)
    listings: list[Listing] = []
    for i, (cc, city, area, purpose, kind, title, price, size, unit, beds, baths) in enumerate(
        _ROWS
    ):
        listing = Listing(
            country=cc,
            city=city,
            area_name=area,
            purpose=purpose,
            property_type=kind,
            title=title,
            price=Money(Decimal(price), _CURRENCY[cc]),
            size=Area(Decimal(size), unit),
            bedrooms=beds,
            bathrooms=baths,
            status=ListingStatus.Live,
            created_at=start + timedelta(hours=i),
        )
        listing.updated_at = listing.created_at
        listings.append(listing)
    return listings
