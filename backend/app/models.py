from sqlalchemy import Column, Integer, String, Numeric, Date, UniqueConstraint
from .database import Base


class ExchangeRate(Base):
    __tablename__ = "exchange_rates"

    id = Column(Integer, primary_key=True, index=True)
    currency = Column(String(3), nullable=False, index=True)
    currency_name = Column(String(100))
    rate = Column(Numeric(10, 4), nullable=False)
    date = Column(Date, nullable=False, index=True)

    # Computed columns for grouping
    year = Column(Integer)
    quarter = Column(Integer)
    month = Column(Integer)

    __table_args__ = (UniqueConstraint("currency", "date", name="uq_currency_date"),)
