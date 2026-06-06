"""
Testy backendu w podejsciu BDD (Given-When-Then).
"""
from datetime import date
from unittest.mock import patch, MagicMock


# ─── /health ───────────────────────────────────────────────────────────────

def test_health_endpoint(client):
    """
    Given: Aplikacja jest uruchomiona
    When:  GET /health
    Then:  Zwraca 200 i status ok
    """
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


# ─── GET /currencies ────────────────────────────────────────────────────────

def test_get_currencies_empty_db(client):
    """
    Given: Baza danych jest pusta
    When:  GET /currencies
    Then:  Zwraca pusta liste 200
    """
    response = client.get("/currencies")
    assert response.status_code == 200
    assert response.json() == []


def test_get_currencies_returns_unique_symbols(client, sample_rates):
    """
    Given: W bazie sa kursy USD i EUR
    When:  GET /currencies
    Then:  Zwraca liste z dwoma unikalnymi walutami
    """
    response = client.get("/currencies")
    assert response.status_code == 200
    symbols = [r["currency"] for r in response.json()]
    assert "USD" in symbols
    assert "EUR" in symbols
    assert len(symbols) == len(set(symbols))  # brak duplikatow


# ─── GET /currencies/{date} ─────────────────────────────────────────────────

def test_get_rates_by_date_found(client, sample_rates):
    """
    Given: W bazie sa kursy na 2024-01-15
    When:  GET /currencies/2024-01-15
    Then:  Zwraca liste kursow z tym dniem
    """
    response = client.get("/currencies/2024-01-15")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    currencies = [r["currency"] for r in data]
    assert "USD" in currencies
    assert "EUR" in currencies


def test_get_rates_by_date_not_found(client):
    """
    Given: Baza jest pusta
    When:  GET /currencies/2020-01-01
    Then:  Zwraca 404
    """
    response = client.get("/currencies/2020-01-01")
    assert response.status_code == 404


# ─── GET /currencies/range ──────────────────────────────────────────────────

def test_get_rates_by_range(client, sample_rates):
    """
    Given: W bazie sa kursy z I kwartalu 2024
    When:  GET /currencies/range?start=2024-01-01&end=2024-03-31
    Then:  Zwraca wszystkie 3 rekordy
    """
    response = client.get("/currencies/range?start=2024-01-01&end=2024-03-31")
    assert response.status_code == 200
    assert len(response.json()) == 3


def test_get_rates_by_range_with_currency_filter(client, sample_rates):
    """
    Given: W bazie sa kursy USD i EUR
    When:  GET /currencies/range?start=...&end=...&currency=USD
    Then:  Zwraca tylko kursy USD
    """
    response = client.get(
        "/currencies/range?start=2024-01-01&end=2024-03-31&currency=USD"
    )
    assert response.status_code == 200
    data = response.json()
    assert all(r["currency"] == "USD" for r in data)
    assert len(data) == 2


def test_get_rates_by_range_invalid_dates(client):
    """
    Given: Podany zakres dat jest odwrocony (start > end)
    When:  GET /currencies/range?start=2024-03-01&end=2024-01-01
    Then:  Zwraca 400
    """
    response = client.get("/currencies/range?start=2024-03-01&end=2024-01-01")
    assert response.status_code == 400


# ─── POST /currencies/fetch ──────────────────────────────────────────────────

def test_fetch_saves_to_db(client):
    """
    Given: NBP API jest dostepne (mock)
    When:  POST /currencies/fetch z zakresem dat
    Then:  Dane sa zapisane do bazy, zwracany jest 201
    """
    mock_rates = [
        {"currency": "USD", "currency_name": "dolar",
         "rate": 4.05, "date": date(2024, 6, 1),
         "year": 2024, "quarter": 2, "month": 6},
    ]
    with patch("app.main.fetch_rates_from_nbp", return_value=mock_rates):
        response = client.post(
            "/currencies/fetch",
            json={"start_date": "2024-06-01", "end_date": "2024-06-01"},
        )
    assert response.status_code == 201
    assert response.json()["count"] == 1


def test_fetch_no_duplicates(client, sample_rates):
    """
    Given: W bazie jest juz kurs USD na 2024-01-15
    When:  POST /currencies/fetch zwraca ten sam rekord
    Then:  Nie tworzy duplikatu (upsert)
    """
    mock_rates = [
        {"currency": "USD", "currency_name": "dolar",
         "rate": 4.10, "date": date(2024, 1, 15),
         "year": 2024, "quarter": 1, "month": 1},
    ]
    with patch("app.main.fetch_rates_from_nbp", return_value=mock_rates):
        response = client.post(
            "/currencies/fetch",
            json={"start_date": "2024-01-15", "end_date": "2024-01-15"},
        )
    assert response.status_code == 201
    # count=0 bo to byl upsert istniejacego rekordu
    assert response.json()["count"] == 0
