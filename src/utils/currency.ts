// Currency utilities and constants

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  locale: string;
}

// Common currencies with their properties
export const CURRENCIES: Currency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', locale: 'en-US' },
  { code: 'EUR', name: 'Euro', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', name: 'British Pound', symbol: '£', locale: 'en-GB' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', locale: 'ja-JP' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', locale: 'en-CA' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', locale: 'en-AU' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', locale: 'de-CH' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', locale: 'zh-CN' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', locale: 'en-IN' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', locale: 'pt-BR' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', locale: 'ko-KR' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', locale: 'es-MX' },
];

// Get currency by code
export const getCurrencyByCode = (code: string): Currency | undefined => {
  return CURRENCIES.find(currency => currency.code === code);
};

// Format currency amount
export const formatCurrency = (
  amount: number, 
  currencyCode: string = 'USD',
  locale?: string
): string => {
  const currency = getCurrencyByCode(currencyCode);
  const localeToUse = locale || currency?.locale || 'en-US';
  
  return new Intl.NumberFormat(localeToUse, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Parse currency string to number
export const parseCurrency = (value: string): number => {
  // Remove all non-numeric characters except decimal point and minus
  const cleanValue = value.replace(/[^0-9.-]/g, '');
  return parseFloat(cleanValue) || 0;
};

// Validate currency amount
export const isValidCurrencyAmount = (value: string): boolean => {
  const amount = parseCurrency(value);
  return !isNaN(amount) && amount >= 0;
};

// Default currency for new accounts/transactions
export const DEFAULT_CURRENCY = 'USD';

// Get popular currencies (first 6)
export const getPopularCurrencies = (): Currency[] => {
  return CURRENCIES.slice(0, 6);
};

// Check if currency code is supported
export const isSupportedCurrency = (code: string): boolean => {
  return CURRENCIES.some(currency => currency.code === code);
};