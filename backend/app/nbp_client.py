import requests
from datetime import date, timedelta
from typing import List
import logging
import math

logger = logging.getLogger(__name__)

NBP_BASE = "https://api.nbp.pl/api/exchangerates/tables/A"
MAX_DAYS = 93  # NBP limit per request


def _quarter(d: date) -> int:
    return math.ceil(d.month / 3)


def fetch_rates_from_nbp(start: date, end: date) -> List[dict]:
    """Pobiera kursy walut z NBP API dla podanego zakresu dat."""
    results = []
    current = start

    while current <= end:
        chunk_end = min(current + timedelta(days=MAX_DAYS - 1), end)
        url = f"{NBP_BASE}/{current}/{chunk_end}/?format=json"
        logger.info(f"Fetching NBP: {url}")

        try:
            resp = requests.get(url, timeout=10)
            if resp.status_code == 404:
                logger.warning(f"NBP 404 for range {current} - {chunk_end} (weekend/holiday?)")
                current = chunk_end + timedelta(days=1)
                continue
            resp.raise_for_status()
            tables = resp.json()
        except requests.RequestException as e:
            raise RuntimeError(f"NBP request failed: {e}")

        for table in tables:
            rate_date = date.fromisoformat(table["effectiveDate"])
            for rate in table["rates"]:
                results.append({
                    "currency": rate["code"],
                    "currency_name": rate["currency"],
                    "rate": rate["mid"],
                    "date": rate_date,
                    "year": rate_date.year,
                    "quarter": _quarter(rate_date),
                    "month": rate_date.month,
                })

        current = chunk_end + timedelta(days=1)

    return results
