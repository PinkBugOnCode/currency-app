from pydantic import BaseModel, ConfigDict
from datetime import date
from typing import Optional
from decimal import Decimal


class ExchangeRateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    currency: str
    currency_name: Optional[str]
    rate: Decimal
    date: date
    year: Optional[int]
    quarter: Optional[int]
    month: Optional[int]


class CurrencySymbol(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    currency: str
    currency_name: Optional[str]


class FetchRequest(BaseModel):
    start_date: Optional[date] = None
    end_date: Optional[date] = None
