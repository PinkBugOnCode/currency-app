from sqlalchemy.orm import Session
from sqlalchemy import select, func
from datetime import date
from typing import Optional, List

from . import models


def get_available_currencies(db: Session):
    # Use subquery for cross-DB compatibility (PostgreSQL + SQLite)
    subq = (
        db.query(
            models.ExchangeRate.currency,
            models.ExchangeRate.currency_name,
            func.max(models.ExchangeRate.id).label("max_id"),
        )
        .group_by(models.ExchangeRate.currency, models.ExchangeRate.currency_name)
        .subquery()
    )
    result = db.query(subq.c.currency, subq.c.currency_name).order_by(subq.c.currency).all()
    return [{"currency": r.currency, "currency_name": r.currency_name} for r in result]


def get_rates_by_date(db: Session, rate_date: date):
    return (
        db.query(models.ExchangeRate)
        .filter(models.ExchangeRate.date == rate_date)
        .order_by(models.ExchangeRate.currency)
        .all()
    )


def get_rates_by_range(
    db: Session, start: date, end: date, currency: Optional[str] = None
):
    q = db.query(models.ExchangeRate).filter(
        models.ExchangeRate.date >= start,
        models.ExchangeRate.date <= end,
    )
    if currency:
        q = q.filter(models.ExchangeRate.currency == currency.upper())
    return q.order_by(models.ExchangeRate.date, models.ExchangeRate.currency).all()


def upsert_rates(db: Session, rates: list[dict]) -> int:
    if not rates:
        return 0
    count = 0
    for rate_data in rates:
        existing = (
            db.query(models.ExchangeRate)
            .filter_by(currency=rate_data["currency"], date=rate_data["date"])
            .first()
        )
        if existing:
            existing.rate = rate_data["rate"]
            existing.currency_name = rate_data.get("currency_name")
        else:
            db.add(models.ExchangeRate(**rate_data))
            count += 1
    db.commit()
    return count
