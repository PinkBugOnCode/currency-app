import { DateGroupPipe } from './date-group.pipe';
import { ExchangeRate } from '../models/currency.model';

const mockRates: ExchangeRate[] = [
  { id: 1, currency: 'USD', currency_name: 'dolar', rate: 4.12, date: '2024-01-15', year: 2024, quarter: 1, month: 1 },
  { id: 2, currency: 'EUR', currency_name: 'euro',  rate: 4.45, date: '2024-01-15', year: 2024, quarter: 1, month: 1 },
  { id: 3, currency: 'USD', currency_name: 'dolar', rate: 4.08, date: '2024-04-10', year: 2024, quarter: 2, month: 4 },
];

describe('DateGroupPipe', () => {
  let pipe: DateGroupPipe;

  beforeEach(() => { pipe = new DateGroupPipe(); });

  it('should create an instance', () => {
    // Given/When/Then
    expect(pipe).toBeTruthy();
  });

  it('should group by day correctly', () => {
    // Given: 3 rekordy, 2 różne daty
    // When: groupBy = 'day'
    // Then: 2 grupy z etykietami dat
    const result = pipe.transform(mockRates, 'day');
    expect(result.length).toBe(2);
    expect(result[0].label).toBe('2024-01-15');
    expect(result[0].rates.length).toBe(2);
  });

  it('should group by month correctly', () => {
    // Given: rekordy ze stycznia i kwietnia 2024
    // When: groupBy = 'month'
    // Then: 2 grupy z polskimi nazwami miesięcy
    const result = pipe.transform(mockRates, 'month');
    expect(result.length).toBe(2);
    expect(result[0].label).toContain('Styczeń');
    expect(result[1].label).toContain('Kwiecień');
  });

  it('should group by quarter correctly', () => {
    // Given: rekordy z Q1 i Q2 2024
    // When: groupBy = 'quarter'
    // Then: 2 grupy Q1 i Q2
    const result = pipe.transform(mockRates, 'quarter');
    expect(result.length).toBe(2);
    expect(result[0].label).toContain('Q1');
    expect(result[1].label).toContain('Q2');
  });

  it('should group by year correctly', () => {
    // Given: wszystkie rekordy z 2024
    // When: groupBy = 'year'
    // Then: 1 grupa '2024'
    const result = pipe.transform(mockRates, 'year');
    expect(result.length).toBe(1);
    expect(result[0].label).toBe('2024');
    expect(result[0].rates.length).toBe(3);
  });

  it('should calculate avgRate for grouped data', () => {
    // Given: 2 kursy USD z różnymi wartościami
    // When: grupujemy po roku
    // Then: avgRate to średnia arytmetyczna
    const result = pipe.transform(mockRates, 'year');
    const avg = (4.12 + 4.45 + 4.08) / 3;
    expect(result[0].avgRate!).toBeCloseTo(avg, 4);
  });

  it('should return empty array for empty input', () => {
    // Given: pusta lista kursów
    // When: transform([])
    // Then: zwraca []
    expect(pipe.transform([], 'day')).toEqual([]);
  });
});
