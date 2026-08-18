import { CurrencyCode, CurrencyConfig } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    flag: '🇮🇳',
    rateFromINR: 1,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    flag: '🇺🇸',
    rateFromINR: 0.012, // 1 INR ~ 0.012 USD ($1 = ~83.3 INR)
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    flag: '🇬🇧',
    rateFromINR: 0.0094, // 1 INR ~ 0.0094 GBP (£1 = ~106 INR)
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    flag: '🇪🇺',
    rateFromINR: 0.011, // 1 INR ~ 0.011 EUR (€1 = ~90.9 INR)
  },
  AED: {
    code: 'AED',
    symbol: 'د.إ',
    name: 'UAE Dirham',
    flag: '🇦🇪',
    rateFromINR: 0.044, // 1 INR ~ 0.044 AED
  },
};

export function convertPrice(priceINR: number, targetCurrency: CurrencyCode): number {
  const config = CURRENCIES[targetCurrency] || CURRENCIES.INR;
  const converted = priceINR * config.rateFromINR;
  
  // Format nicely depending on currency
  if (targetCurrency === 'INR') {
    return Math.round(converted);
  }
  return Number(converted.toFixed(2));
}

export function formatPrice(priceINR: number, currency: CurrencyCode): string {
  const config = CURRENCIES[currency] || CURRENCIES.INR;
  const value = convertPrice(priceINR, currency);
  
  if (currency === 'INR') {
    return `${config.symbol}${value.toLocaleString('en-IN')}`;
  }
  return `${config.symbol}${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
