import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import date

from app.main import app
from app.database import get_db, Base
from app import models

# SQLite in-memory for tests
TEST_DB_URL = "sqlite:///./test.db"

engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def sample_rates(db):
    rates = [
        models.ExchangeRate(currency="USD", currency_name="dolar amerykanski",
                            rate=4.12, date=date(2024, 1, 15),
                            year=2024, quarter=1, month=1),
        models.ExchangeRate(currency="EUR", currency_name="euro",
                            rate=4.45, date=date(2024, 1, 15),
                            year=2024, quarter=1, month=1),
        models.ExchangeRate(currency="USD", currency_name="dolar amerykanski",
                            rate=4.08, date=date(2024, 3, 10),
                            year=2024, quarter=1, month=3),
    ]
    db.add_all(rates)
    db.commit()
    return rates
