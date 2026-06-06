import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ExchangeRate, CurrencySymbol } from '../models/currency.model';

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getCurrencies(): Observable<CurrencySymbol[]> {
    return this.http.get<CurrencySymbol[]>(`${this.apiUrl}/currencies`);
  }

  getRatesByDate(date: string): Observable<ExchangeRate[]> {
    return this.http.get<ExchangeRate[]>(`${this.apiUrl}/currencies/${date}`);
  }

  getRatesByRange(
    start: string,
    end: string,
    currency?: string
  ): Observable<ExchangeRate[]> {
    let params = new HttpParams().set('start', start).set('end', end);
    if (currency) params = params.set('currency', currency);
    return this.http.get<ExchangeRate[]>(`${this.apiUrl}/currencies/range`, { params });
  }

  fetchRates(startDate?: string, endDate?: string): Observable<{ message: string; count: number }> {
    return this.http.post<{ message: string; count: number }>(
      `${this.apiUrl}/currencies/fetch`,
      { start_date: startDate, end_date: endDate }
    );
  }
}
