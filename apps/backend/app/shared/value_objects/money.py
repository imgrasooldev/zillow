"""Money as an exact Decimal amount plus an ISO 4217 currency. Never use float for money."""

from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from enum import StrEnum


class Currency(StrEnum):
    AED = "AED"
    SAR = "SAR"
    PKR = "PKR"
    USD = "USD"


@dataclass(frozen=True, slots=True)
class Money:
    amount: Decimal
    currency: Currency

    def __post_init__(self) -> None:
        if self.amount < 0:
            raise ValueError("Money amount cannot be negative")
        object.__setattr__(self, "amount", self.amount.quantize(Decimal("0.01"), ROUND_HALF_UP))

    def __add__(self, other: "Money") -> "Money":
        if other.currency is not self.currency:
            raise ValueError("Cannot add different currencies")
        return Money(self.amount + other.amount, self.currency)

    def times(self, factor: Decimal) -> "Money":
        return Money(self.amount * factor, self.currency)
