import { differenceInCalendarDays, format, parseISO, startOfDay } from 'date-fns';
import { enUS, ru, uk } from 'date-fns/locale';
import type { Locale } from 'date-fns';
import type { CurrencyCode, Language } from '../types';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  position: 'prefix' | 'suffix';
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', position: 'prefix' },
  EUR: { code: 'EUR', symbol: '€', position: 'prefix' },
  UAH: { code: 'UAH', symbol: '₴', position: 'suffix' },
};

export const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'EUR', 'UAH'];

export function getDateLocale(language: Language): Locale {
  if (language === 'ru') return ru;
  if (language === 'ua') return uk;
  return enUS;
}

function getNumberLocale(currency: CurrencyCode, language: Language): string {
  if (currency === 'USD') return 'en-US';
  if (currency === 'UAH') return 'uk-UA';
  if (language === 'ru') return 'ru-RU';
  if (language === 'ua') return 'uk-UA';
  return 'en-US';
}

export function decimalSeparator(language: Language): string {
  return language === 'en' ? '.' : ',';
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface MoneyOptions {
  decimals?: number;
}

export function formatMoney(
  value: number,
  currency: CurrencyCode,
  language: Language,
  options: MoneyOptions = {},
): string {
  const meta = CURRENCIES[currency];
  const rounded = roundMoney(value);
  const negative = rounded < 0;
  const absolute = Math.abs(rounded);
  const decimals = options.decimals ?? (Number.isInteger(absolute) ? 0 : 2);
  const formatter = new Intl.NumberFormat(getNumberLocale(currency, language), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: true,
  });
  const number = formatter.format(absolute);
  const sign = negative ? '−' : '';

  return meta.position === 'prefix'
    ? `${sign}${meta.symbol}${number}`
    : `${sign}${number} ${meta.symbol}`;
}

export function formatPercent(value: number, language: Language, digits = 0): string {
  const separator = decimalSeparator(language);
  return `${Math.abs(value).toFixed(digits).replace('.', separator)}%`;
}

export function formatPercentSigned(value: number, language: Language, digits = 1): string {
  const separator = decimalSeparator(language);
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(digits).replace('.', separator)}%`;
}

export function shortDate(iso: string, language: Language): string {
  const pattern = language === 'en' ? 'MMM d' : 'd MMM';
  return format(parseISO(iso), pattern, { locale: getDateLocale(language) }).replace(/\.$/, '');
}

export function longDate(iso: string, language: Language): string {
  const pattern = language === 'en' ? 'MMM d' : 'd MMMM';
  return format(parseISO(iso), pattern, { locale: getDateLocale(language) });
}

export function weekdayDate(date: Date, language: Language): string {
  const pattern = language === 'en' ? 'EEEE, MMMM d' : 'EEEE, d MMMM';
  return capitalize(format(date, pattern, { locale: getDateLocale(language) }));
}

export function monthTitle(date: Date, language: Language): string {
  return capitalize(format(date, 'LLLL yyyy', { locale: getDateLocale(language) }));
}

export function monthGenitive(date: Date, language: Language): string {
  const value = format(date, language === 'en' ? 'LLLL' : 'MMMM', {
    locale: getDateLocale(language),
  });
  return language === 'en' ? capitalize(value) : value;
}

export function monthNominative(date: Date, language: Language): string {
  const value = format(date, 'LLLL', { locale: getDateLocale(language) });
  return language === 'en' ? capitalize(value) : value;
}

export function daysUntil(iso: string, today: Date): number {
  return differenceInCalendarDays(parseISO(iso), startOfDay(today));
}

export function pluralIndex(language: Language, count: number): number {
  const absolute = Math.abs(count);

  if (language === 'en') return absolute === 1 ? 0 : 1;

  const mod10 = absolute % 10;
  const mod100 = absolute % 100;

  if (mod10 === 1 && mod100 !== 11) return 0;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 1;
  return 2;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
