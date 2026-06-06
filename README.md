# 💱 Kursy Walut NBP

Aplikacja webowa do pobierania i wyświetlania kursów walut z API Narodowego Banku Polskiego.

## Stos technologiczny

| Warstwa | Technologia |
|---------|-------------|
| Frontend | Angular 17 + Angular Material |
| Backend | FastAPI + SQLAlchemy |
| Baza danych | PostgreSQL 15 |
| Konteneryzacja | Docker + Docker Compose |
| Testy frontend | Jasmine / Karma |
| Testy backend | Pytest |

## Szybki start

### Wymagania
- Docker Engine 24+
- Docker Compose 2+

### Uruchomienie

```bash
git clone https://github.com/<uzytkownik>/currency-app.git
cd currency-app
docker compose up --build
```

Aplikacja będzie dostępna pod:
- **Frontend:** http://localhost:4200
- **Backend API:** http://localhost:8000
- **Swagger UI:** http://localhost:8000/docs

## Uruchomienie testów

### Backend
```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest tests/ -v --cov=app
```

### Frontend
```bash
cd frontend
npm ci
ng test --watch=false --browsers=ChromeHeadless
```

## Struktura projektu

```
currency-app/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI endpoints
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── crud.py          # Database operations
│   │   ├── database.py      # DB connection
│   │   └── nbp_client.py    # NBP API client
│   ├── tests/
│   │   ├── conftest.py      # Fixtures
│   │   ├── test_currencies.py
│   │   └── test_nbp_client.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/app/
│   │   ├── app.component.*  # Główny komponent
│   │   ├── models/          # Interfejsy TS
│   │   ├── services/        # CurrencyService + testy
│   │   └── pipes/           # DateGroupPipe + testy
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
└── docker-compose.yml
```

## Endpointy API

| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | `/health` | Status aplikacji |
| GET | `/currencies` | Lista dostępnych walut |
| GET | `/currencies/{date}` | Kursy z wybranego dnia |
| GET | `/currencies/range?start=&end=&currency=` | Kursy z zakresu dat |
| POST | `/currencies/fetch` | Pobierz dane z NBP i zapisz do bazy |

## Jak używać

1. Otwórz http://localhost:4200
2. Kliknij **„Pobierz z NBP"** aby załadować kursy z ostatnich 30 dni
3. Użyj filtrów (waluta, zakres dat) aby zawęzić wyniki
4. Przełączaj widok: **Dzień / Miesiąc / Kwartał / Rok**
