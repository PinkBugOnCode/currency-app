from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date, timedelta
import logging

from . import models, schemas, crud
from .database import engine, get_db
from .nbp_client import fetch_rates_from_nbp

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup (only when DB is actually available)
    try:
        models.Base.metadata.create_all(bind=engine)
        logger.info("Database tables created/verified.")
    except Exception as e:
        logger.warning(f"Could not create tables at startup: {e}")
    yield


app = FastAPI(
    lifespan=lifespan,
    title="Currency Rates API",
    description="API do pobierania kursów walut NBP",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/currencies", response_model=list[schemas.CurrencySymbol])
def get_currencies(db: Session = Depends(get_db)):
    """Zwraca listę dostępnych symboli walut w bazie."""
    return crud.get_available_currencies(db)


@app.get("/currencies/range", response_model=list[schemas.ExchangeRateOut])
def get_rates_by_range(
    start: date,
    end: date,
    currency: Optional[str] = None,
    group_by: Optional[str] = None,  # year | quarter | month | day
    db: Session = Depends(get_db),
):
    """Zwraca kursy walut z zakresu dat z opcjonalnym filtrem waluty."""
    if start > end:
        raise HTTPException(status_code=400, detail="start musi być przed end")
    return crud.get_rates_by_range(db, start, end, currency)


@app.get("/currencies/{rate_date}", response_model=list[schemas.ExchangeRateOut])
def get_rates_by_date(rate_date: date, db: Session = Depends(get_db)):
    """Zwraca kursy wszystkich walut z wybranego dnia."""
    rates = crud.get_rates_by_date(db, rate_date)
    if not rates:
        raise HTTPException(status_code=404, detail=f"Brak danych dla daty {rate_date}")
    return rates


@app.post("/currencies/fetch", status_code=201)
def fetch_and_store(payload: schemas.FetchRequest, db: Session = Depends(get_db)):
    """Pobiera dane z NBP API i zapisuje do bazy danych."""
    start = payload.start_date or (date.today() - timedelta(days=30))
    end = payload.end_date or date.today()

    if start > end:
        raise HTTPException(status_code=400, detail="start musi być przed end")

    try:
        rates = fetch_rates_from_nbp(start, end)
    except Exception as e:
        logger.error(f"NBP API error: {e}")
        raise HTTPException(status_code=502, detail=f"Błąd NBP API: {str(e)}")

    saved = crud.upsert_rates(db, rates)
    return {"message": f"Zapisano {saved} rekordów", "count": saved}
