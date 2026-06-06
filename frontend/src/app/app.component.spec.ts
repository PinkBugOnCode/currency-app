import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CurrencyService } from './services/currency.service';
import { of, throwError } from 'rxjs';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let currencyServiceSpy: jasmine.SpyObj<CurrencyService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('CurrencyService', [
      'getCurrencies', 'getRatesByRange', 'fetchRates'
    ]);
    spy.getCurrencies.and.returnValue(of([]));
    spy.getRatesByRange.and.returnValue(of([]));
    spy.fetchRates.and.returnValue(of({ message: 'Zapisano 0 rekordów', count: 0 }));

    await TestBed.configureTestingModule({
      imports: [AppComponent, HttpClientTestingModule, NoopAnimationsModule],
      providers: [{ provide: CurrencyService, useValue: spy }],
    }).compileComponents();

    currencyServiceSpy = TestBed.inject(CurrencyService) as jasmine.SpyObj<CurrencyService>;
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    // Given/When: komponent jest tworzony
    // Then: instancja istnieje
    expect(component).toBeTruthy();
  });

  it('should display title in toolbar', () => {
    // Given: komponent jest wyrenderowany
    // When: szukamy paska narzędzi
    // Then: zawiera tekst tytułu
    const toolbar = fixture.nativeElement.querySelector('mat-toolbar');
    expect(toolbar.textContent).toContain('Kursy Walut NBP');
  });

  it('should call loadCurrencies on init', () => {
    // Given: komponent jest zainicjalizowany
    // When: ngOnInit()
    // Then: getCurrencies() zostało wywołane
    expect(currencyServiceSpy.getCurrencies).toHaveBeenCalled();
  });

  it('should call getRatesByRange on loadRates()', () => {
    // Given: formularz z datami jest wypełniony
    // When: loadRates() jest wywołane
    // Then: serwis został wywołany
    component.loadRates();
    expect(currencyServiceSpy.getRatesByRange).toHaveBeenCalled();
  });

  it('should show empty state when no rates', () => {
    // Given: brak danych
    // When: komponent jest wyrenderowany z pustą listą
    // Then: wyświetla komunikat o braku danych
    component.rates = [];
    component.isLoading = false;
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('.empty-card');
    expect(empty).toBeTruthy();
  });

  it('should call fetchRates on fetchFromNBP()', () => {
    // Given: serwis fetchRates jest gotowy
    // When: fetchFromNBP() jest wywołane
    // Then: serwis fetchRates() został wywołany
    component.fetchFromNBP();
    expect(currencyServiceSpy.fetchRates).toHaveBeenCalled();
  });

  it('should update groupedRates when groupBy changes', () => {
    // Given: są załadowane kursy walut
    component.rates = [
      { id: 1, currency: 'USD', currency_name: 'dolar', rate: 4.12,
        date: '2024-01-15', year: 2024, quarter: 1, month: 1 }
    ];
    // When: zmiana grupowania na 'month'
    component.onGroupByChange('month');
    // Then: groupedRates jest zaktualizowane
    expect(component.groupedRates.length).toBe(1);
    expect(component.groupedRates[0].label).toContain('Styczeń');
  });
});
