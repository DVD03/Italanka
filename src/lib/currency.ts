// Display currencies. All prices are stored in the shop's base currency (EUR);
// these are only used to show converted prices to visitors.

export interface CurrencyInfo {
  code: string;
  symbol: string;
  label: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "EUR", symbol: "€", label: "Euro", locale: "it-IT", decimals: 2 },
  { code: "USD", symbol: "$", label: "US Dollar", locale: "en-US", decimals: 2 },
  { code: "GBP", symbol: "£", label: "British Pound", locale: "en-GB", decimals: 2 },
  { code: "CHF", symbol: "CHF", label: "Swiss Franc", locale: "de-CH", decimals: 2 },
  { code: "AUD", symbol: "A$", label: "Australian Dollar", locale: "en-AU", decimals: 2 },
  { code: "LKR", symbol: "Rs", label: "Sri Lankan Rupee", locale: "en-LK", decimals: 0 },
];

/** Used until live rates load, or if the rates service is down. 1 EUR = x */
export const FALLBACK_RATES: Record<string, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
  CHF: 0.94,
  AUD: 1.65,
  LKR: 320,
};

export function currencyInfo(code: string): CurrencyInfo {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatCurrency(amount: number, code: string): string {
  const info = currencyInfo(code);
  const num = amount.toLocaleString("en-US", {
    minimumFractionDigits: info.decimals,
    maximumFractionDigits: info.decimals,
  });
  return info.symbol.length > 1 && /^[A-Z]+$/.test(info.symbol) ? `${info.symbol} ${num}` : `${info.symbol}${num}`;
}
