import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { CurrencyService } from './currency.service';
import { environment } from '../../environments/environment';

describe('CurrencyService', () => {
  let service: CurrencyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CurrencyService],
    });
    service = TestBed.inject(CurrencyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  // Given-When-Then: BDD

  it('should be created', () => {
    // Given: TestBed skonfigurowany
    // When: serwis jest wstrzyknięty
    // Then: instancja jest dostępna
    expect(service).toBeTruthy();
  });

  it('should call GET /currencies on getCurrencies()', () => {
    // Given: serwis jest gotowy
    // When: getCurrencies() jest wywołane
    // Then: wysyła GET na /currencies
    service.getCurrencies().subscribe((res) => {
      expect(res).toEqual([{ currency: 'USD', currency_name: 'dolar' }]);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/currencies`);
    expect(req.request.method).toBe('GET');
    req.flush([{ currency: 'USD', currency_name: 'dolar' }]);
  });

  it('should call GET /currencies/range with correct params on getRatesByRange()', () => {
    // Given: zakres dat i waluta
    // When: getRatesByRange() jest wywołane
    // Then: URL zawiera poprawne query params
    service.getRatesByRange('2024-01-01', '2024-01-31', 'USD').subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiUrl}/currencies/range` &&
        r.params.get('start') === '2024-01-01' &&
        r.params.get('end') === '2024-01-31' &&
        r.params.get('currency') === 'USD'
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should call POST /currencies/fetch with dates on fetchRates()', () => {
    // Given: zakres dat do pobrania
    // When: fetchRates() jest wywołane
    // Then: wysyła POST z datami w body
    service.fetchRates('2024-01-01', '2024-01-31').subscribe((res) => {
      expect(res.count).toBe(30);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/currencies/fetch`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.start_date).toBe('2024-01-01');
    req.flush({ message: 'Zapisano 30 rekordów', count: 30 });
  });

  it('should call GET /currencies/{date} on getRatesByDate()', () => {
    // Given: konkretna data
    // When: getRatesByDate('2024-06-01') jest wywołane
    // Then: URL zawiera datę
    service.getRatesByDate('2024-06-01').subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/currencies/2024-06-01`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
