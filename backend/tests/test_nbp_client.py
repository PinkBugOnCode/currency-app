"""
Testy klienta NBP API.
"""
from datetime import date
from unittest.mock import patch, MagicMock
import pytest

from app.nbp_client import fetch_rates_from_nbp, _quarter


def test_quarter_calculation():
    assert _quarter(date(2024, 1, 1)) == 1
    assert _quarter(date(2024, 4, 1)) == 2
    assert _quarter(date(2024, 7, 1)) == 3
    assert _quarter(date(2024, 10, 1)) == 4


def test_fetch_rates_parses_response():
    """
    Given: NBP API zwraca poprawna odpowiedz JSON
    When:  fetch_rates_from_nbp jest wywolane
    Then:  Zwraca sparsowane rekordy z poprawnymi polami
    """
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = [
        {
            "effectiveDate": "2024-06-01",
            "rates": [
                {"code": "USD", "currency": "dolar amerykanski", "mid": 4.05},
                {"code": "EUR", "currency": "euro", "mid": 4.42},
            ],
        }
    ]
    mock_response.raise_for_status = MagicMock()

    with patch("app.nbp_client.requests.get", return_value=mock_response):
        result = fetch_rates_from_nbp(date(2024, 6, 1), date(2024, 6, 1))

    assert len(result) == 2
    usd = next(r for r in result if r["currency"] == "USD")
    assert usd["rate"] == 4.05
    assert usd["year"] == 2024
    assert usd["quarter"] == 2
    assert usd["month"] == 6


def test_fetch_rates_handles_404():
    """
    Given: NBP API zwraca 404 (weekend/swieto)
    When:  fetch_rates_from_nbp jest wywolane
    Then:  Zwraca pusta liste bez wyjatku
    """
    mock_response = MagicMock()
    mock_response.status_code = 404

    with patch("app.nbp_client.requests.get", return_value=mock_response):
        result = fetch_rates_from_nbp(date(2024, 6, 1), date(2024, 6, 1))

    assert result == []
