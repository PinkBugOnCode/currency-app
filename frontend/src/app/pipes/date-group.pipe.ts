import { Pipe, PipeTransform } from '@angular/core';
import { ExchangeRate, GroupBy, GroupedRates } from '../models/currency.model';

const MONTHS_PL = [
  'Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec',
  'Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'
];

@Pipe({ name: 'dateGroup', standalone: true })
export class DateGroupPipe implements PipeTransform {
  transform(rates: ExchangeRate[], groupBy: GroupBy): GroupedRates[] {
    if (!rates?.length) return [];

    const map = new Map<string, ExchangeRate[]>();

    for (const rate of rates) {
      const key = this.getKey(rate, groupBy);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(rate);
    }

    return Array.from(map.entries()).map(([label, items]) => ({
      label,
      rates: items,
      avgRate: items.reduce((s, r) => s + +r.rate, 0) / items.length,
    }));
  }

  private getKey(rate: ExchangeRate, groupBy: GroupBy): string {
    switch (groupBy) {
      case 'year':    return `${rate.year}`;
      case 'quarter': return `${rate.year} Q${rate.quarter}`;
      case 'month':   return `${MONTHS_PL[rate.month - 1]} ${rate.year}`;
      case 'day':
      default:        return rate.date;
    }
  }
}
