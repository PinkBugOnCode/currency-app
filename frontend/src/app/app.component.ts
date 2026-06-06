import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

import { CurrencyService } from './services/currency.service';
import { DateGroupPipe } from './pipes/date-group.pipe';
import { ExchangeRate, CurrencySymbol, GroupBy, GroupedRates } from './models/currency.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatToolbarModule, MatButtonModule, MatCardModule, MatTableModule,
    MatSelectModule, MatInputModule, MatFormFieldModule,
    MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatIconModule, MatButtonToggleModule,
    MatExpansionModule, MatChipsModule, MatTooltipModule,
    DateGroupPipe,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'Kursy Walut NBP';

  currencies: CurrencySymbol[] = [];
  rates: ExchangeRate[] = [];
  groupedRates: GroupedRates[] = [];

  filterForm: FormGroup;
  groupBy: GroupBy = 'day';
  isLoading = false;
  isFetching = false;
  lastFetchMessage = '';

  displayedColumns = ['currency', 'currency_name', 'rate', 'date'];

  constructor(
    private fb: FormBuilder,
    private currencyService: CurrencyService,
    private snackBar: MatSnackBar
  ) {
    const today = new Date();
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    this.filterForm = this.fb.group({
      currency: [''],
      startDate: [monthAgo],
      endDate: [today],
    });
  }

  ngOnInit(): void {
    this.loadCurrencies();
    this.loadRates();
  }

  loadCurrencies(): void {
    this.currencyService.getCurrencies().subscribe({
      next: (c) => (this.currencies = c),
      error: () => {},
    });
  }

  loadRates(): void {
    const { currency, startDate, endDate } = this.filterForm.value;
    if (!startDate || !endDate) return;

    this.isLoading = true;
    const start = this.formatDate(startDate);
    const end = this.formatDate(endDate);

    this.currencyService.getRatesByRange(start, end, currency || undefined).subscribe({
      next: (rates) => {
        this.rates = rates;
        this.updateGrouped();
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.snackBar.open('Błąd podczas ładowania danych', 'OK', { duration: 3000 });
      },
    });
  }

  fetchFromNBP(): void {
    const { startDate, endDate } = this.filterForm.value;
    this.isFetching = true;

    const start = startDate ? this.formatDate(startDate) : undefined;
    const end = endDate ? this.formatDate(endDate) : undefined;

    this.currencyService.fetchRates(start, end).subscribe({
      next: (res) => {
        this.lastFetchMessage = res.message;
        this.isFetching = false;
        this.snackBar.open(res.message, 'OK', { duration: 4000 });
        this.loadCurrencies();
        this.loadRates();
      },
      error: (err) => {
        this.isFetching = false;
        this.snackBar.open('Błąd pobierania z NBP', 'OK', { duration: 4000 });
      },
    });
  }

  onGroupByChange(value: GroupBy): void {
    this.groupBy = value;
    this.updateGrouped();
  }

  updateGrouped(): void {
    const pipe = new DateGroupPipe();
    this.groupedRates = pipe.transform(this.rates, this.groupBy);
  }

  formatDate(d: Date): string {
    return d.toISOString().split('T')[0];
  }

  getRateColor(rate: number): string {
    if (rate < 3.5) return 'low';
    if (rate > 5) return 'high';
    return 'mid';
  }
}
