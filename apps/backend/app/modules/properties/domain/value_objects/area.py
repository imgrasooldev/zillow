"""Property size with exact unit conversion (sqft, sqm, marla, kanal)."""

from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from enum import StrEnum


class AreaUnit(StrEnum):
    SquareFeet = "sqft"
    SquareMetres = "sqm"
    Marla = "marla"
    Kanal = "kanal"


SQFT_PER_SQM = Decimal("10.7639")
SQFT_PER_MARLA = Decimal("225")
"""Standard marla used by most housing societies (Lahore / DHA). Some areas use 272.25."""
MARLA_PER_KANAL = Decimal("20")

_SQFT_PER_UNIT: dict[AreaUnit, Decimal] = {
    AreaUnit.SquareFeet: Decimal("1"),
    AreaUnit.SquareMetres: SQFT_PER_SQM,
    AreaUnit.Marla: SQFT_PER_MARLA,
    AreaUnit.Kanal: SQFT_PER_MARLA * MARLA_PER_KANAL,
}


@dataclass(frozen=True, slots=True)
class Area:
    value: Decimal
    unit: AreaUnit

    def __post_init__(self) -> None:
        if self.value <= 0:
            raise ValueError("Area must be greater than zero")

    def in_square_feet(self) -> Decimal:
        return self.value * _SQFT_PER_UNIT[self.unit]

    def to(self, unit: AreaUnit) -> "Area":
        """Convert to another unit, rounded to 2 decimal places."""
        converted = self.in_square_feet() / _SQFT_PER_UNIT[unit]
        return Area(converted.quantize(Decimal("0.01"), ROUND_HALF_UP), unit)
