export interface ExchangeRate {
  id: number;
  currency: string;
  currency_name: string | null;
  rate: number;
  date: string;
  year: number;
  quarter: number;
  month: number;
}

export interface CurrencySymbol {
  currency: string;
  currency_name: string | null;
}

export type GroupBy = 'day' | 'month' | 'quarter' | 'year';

export interface GroupedRates {
  label: string;
  rates: ExchangeRate[];
  avgRate?: number;
}
