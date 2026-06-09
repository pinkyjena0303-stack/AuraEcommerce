import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'indianCurrency', standalone: true, pure: true })
export class IndianCurrencyPipe implements PipeTransform {
  transform(value: number): string {
    if (isNaN(value)) return '₹0';
    return '₹' + value.toLocaleString('en-IN');
  }
}
