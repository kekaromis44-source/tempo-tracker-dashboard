import type { LucideIcon } from 'lucide-react';
import {
  Banknote,
  Bot,
  Building2,
  CarFront,
  Carrot,
  Clapperboard,
  Cloud,
  Coffee,
  CreditCard,
  Dumbbell,
  Fuel,
  HeartPulse,
  House,
  Music2,
  Package,
  Repeat2,
  ShoppingBag,
  ShoppingBasket,
  Smartphone,
  Ticket,
  Tv,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react';
import type { AccountId, CategoryId, PeriodId } from './types';
import type { TranslationKey } from './lib/i18n';

export interface CategoryMeta {
  labelKey: TranslationKey;
  icon: LucideIcon;
  color: string;
  softBg: string;
  softText: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  housing: {
    labelKey: 'category.housing',
    icon: House,
    color: '#4338CA',
    softBg: 'bg-indigo-50 dark:bg-indigo-500/10',
    softText: 'text-indigo-600 dark:text-indigo-300',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-500/10',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    badgeBorder: 'border-indigo-100 dark:border-indigo-500/20',
  },
  food: {
    labelKey: 'category.food',
    icon: Coffee,
    color: '#F59E0B',
    softBg: 'bg-amber-50 dark:bg-amber-500/10',
    softText: 'text-amber-600 dark:text-amber-300',
    badgeBg: 'bg-amber-50 dark:bg-amber-500/10',
    badgeText: 'text-amber-700 dark:text-amber-300',
    badgeBorder: 'border-amber-100 dark:border-amber-500/20',
  },
  groceries: {
    labelKey: 'category.groceries',
    icon: ShoppingBasket,
    color: '#10B981',
    softBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    softText: 'text-emerald-600 dark:text-emerald-300',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-100 dark:border-emerald-500/20',
  },
  transport: {
    labelKey: 'category.transport',
    icon: CarFront,
    color: '#0EA5E9',
    softBg: 'bg-sky-50 dark:bg-sky-500/10',
    softText: 'text-sky-600 dark:text-sky-300',
    badgeBg: 'bg-sky-50 dark:bg-sky-500/10',
    badgeText: 'text-sky-700 dark:text-sky-300',
    badgeBorder: 'border-sky-100 dark:border-sky-500/20',
  },
  leisure: {
    labelKey: 'category.leisure',
    icon: Ticket,
    color: '#F97316',
    softBg: 'bg-orange-50 dark:bg-orange-500/10',
    softText: 'text-orange-600 dark:text-orange-300',
    badgeBg: 'bg-orange-50 dark:bg-orange-500/10',
    badgeText: 'text-orange-700 dark:text-orange-300',
    badgeBorder: 'border-orange-100 dark:border-orange-500/20',
  },
  subscriptions: {
    labelKey: 'category.subscriptions',
    icon: Repeat2,
    color: '#8B5CF6',
    softBg: 'bg-violet-50 dark:bg-violet-500/10',
    softText: 'text-violet-600 dark:text-violet-300',
    badgeBg: 'bg-violet-50 dark:bg-violet-500/10',
    badgeText: 'text-violet-700 dark:text-violet-300',
    badgeBorder: 'border-violet-100 dark:border-violet-500/20',
  },
  shopping: {
    labelKey: 'category.shopping',
    icon: ShoppingBag,
    color: '#64748B',
    softBg: 'bg-slate-100 dark:bg-slate-800',
    softText: 'text-slate-600 dark:text-slate-300',
    badgeBg: 'bg-slate-100 dark:bg-slate-800',
    badgeText: 'text-slate-700 dark:text-slate-300',
    badgeBorder: 'border-slate-200 dark:border-slate-700',
  },
  health: {
    labelKey: 'category.health',
    icon: HeartPulse,
    color: '#14B8A6',
    softBg: 'bg-teal-50 dark:bg-teal-500/10',
    softText: 'text-teal-600 dark:text-teal-300',
    badgeBg: 'bg-teal-50 dark:bg-teal-500/10',
    badgeText: 'text-teal-700 dark:text-teal-300',
    badgeBorder: 'border-teal-100 dark:border-teal-500/20',
  },
};

export const CATEGORY_ORDER: CategoryId[] = [
  'housing',
  'food',
  'groceries',
  'transport',
  'leisure',
  'subscriptions',
  'shopping',
  'health',
];

export const LIMIT_CATEGORY_ORDER: CategoryId[] = [
  'food',
  'groceries',
  'transport',
  'housing',
  'leisure',
];

export interface AccountMeta {
  labelKey: TranslationKey;
  shortKey: TranslationKey;
  detailKey: TranslationKey;
  icon: LucideIcon;
  iconBg: string;
  iconText: string;
}

export const ACCOUNTS: Record<AccountId, AccountMeta> = {
  debit: {
    labelKey: 'account.debit.label',
    shortKey: 'account.debit.short',
    detailKey: 'account.debit.detail',
    icon: CreditCard,
    iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
    iconText: 'text-indigo-600 dark:text-indigo-300',
  },
  credit: {
    labelKey: 'account.credit.label',
    shortKey: 'account.credit.short',
    detailKey: 'account.credit.detail',
    icon: Wallet,
    iconBg: 'bg-violet-50 dark:bg-violet-500/10',
    iconText: 'text-violet-600 dark:text-violet-300',
  },
  cash: {
    labelKey: 'account.cash.label',
    shortKey: 'account.cash.short',
    detailKey: 'account.cash.detail',
    icon: Banknote,
    iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    iconText: 'text-emerald-600 dark:text-emerald-300',
  },
};

export const ACCOUNT_ORDER: AccountId[] = ['debit', 'credit', 'cash'];

export const PERIODS: Array<{
  id: PeriodId;
  labelKey: TranslationKey;
  compactKey: TranslationKey;
}> = [
  { id: 'month', labelKey: 'period.month', compactKey: 'period.monthCompact' },
  { id: 'lastMonth', labelKey: 'period.lastMonth', compactKey: 'period.lastMonthCompact' },
  { id: 'quarter', labelKey: 'period.quarter', compactKey: 'period.quarterCompact' },
];

export interface MerchantVisual {
  icon: LucideIcon;
  iconBg: string;
  iconText: string;
}

const merchantRules: Array<{ match: string[]; visual: MerchantVisual }> = [
  {
    match: ['аренда'],
    visual: {
      icon: Building2,
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
      iconText: 'text-indigo-600 dark:text-indigo-300',
    },
  },
  {
    match: ['con edison'],
    visual: {
      icon: Zap,
      iconBg: 'bg-amber-50 dark:bg-amber-500/10',
      iconText: 'text-amber-600 dark:text-amber-300',
    },
  },
  {
    match: ['whole foods'],
    visual: {
      icon: ShoppingBasket,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconText: 'text-emerald-600 dark:text-emerald-300',
    },
  },
  {
    match: ['trader joe'],
    visual: {
      icon: Carrot,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconText: 'text-emerald-600 dark:text-emerald-300',
    },
  },
  {
    match: ['starbucks', 'blue bottle'],
    visual: {
      icon: Coffee,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconText: 'text-emerald-700 dark:text-emerald-300',
    },
  },
  {
    match: ['uber', 'lyft'],
    visual: {
      icon: CarFront,
      iconBg: 'bg-slate-100 dark:bg-slate-800',
      iconText: 'text-slate-700 dark:text-slate-300',
    },
  },
  {
    match: ['shell', 'chevron'],
    visual: {
      icon: Fuel,
      iconBg: 'bg-orange-50 dark:bg-orange-500/10',
      iconText: 'text-orange-600 dark:text-orange-300',
    },
  },
  {
    match: ['netflix'],
    visual: {
      icon: Tv,
      iconBg: 'bg-rose-50 dark:bg-rose-500/10',
      iconText: 'text-rose-600 dark:text-rose-300',
    },
  },
  {
    match: ['spotify'],
    visual: {
      icon: Music2,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconText: 'text-emerald-600 dark:text-emerald-300',
    },
  },
  {
    match: ['apple store'],
    visual: {
      icon: Smartphone,
      iconBg: 'bg-slate-100 dark:bg-slate-800',
      iconText: 'text-slate-700 dark:text-slate-300',
    },
  },
  {
    match: ['icloud'],
    visual: {
      icon: Cloud,
      iconBg: 'bg-sky-50 dark:bg-sky-500/10',
      iconText: 'text-sky-600 dark:text-sky-300',
    },
  },
  {
    match: ['chatgpt'],
    visual: {
      icon: Bot,
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
      iconText: 'text-indigo-600 dark:text-indigo-300',
    },
  },
  {
    match: ['equinox'],
    visual: {
      icon: Dumbbell,
      iconBg: 'bg-violet-50 dark:bg-violet-500/10',
      iconText: 'text-violet-600 dark:text-violet-300',
    },
  },
  {
    match: ['nobu', 'sweetgreen'],
    visual: {
      icon: UtensilsCrossed,
      iconBg: 'bg-amber-50 dark:bg-amber-500/10',
      iconText: 'text-amber-600 dark:text-amber-300',
    },
  },
  {
    match: ['cvs'],
    visual: {
      icon: HeartPulse,
      iconBg: 'bg-rose-50 dark:bg-rose-500/10',
      iconText: 'text-rose-600 dark:text-rose-300',
    },
  },
  {
    match: ['amc'],
    visual: {
      icon: Clapperboard,
      iconBg: 'bg-orange-50 dark:bg-orange-500/10',
      iconText: 'text-orange-600 dark:text-orange-300',
    },
  },
  {
    match: ['zara', 'nordstrom', 'uniqlo'],
    visual: {
      icon: ShoppingBag,
      iconBg: 'bg-slate-100 dark:bg-slate-800',
      iconText: 'text-slate-700 dark:text-slate-300',
    },
  },
  {
    match: ['amazon'],
    visual: {
      icon: Package,
      iconBg: 'bg-slate-100 dark:bg-slate-800',
      iconText: 'text-slate-700 dark:text-slate-300',
    },
  },
  {
    match: ['weekend', 'hudson'],
    visual: {
      icon: Ticket,
      iconBg: 'bg-orange-50 dark:bg-orange-500/10',
      iconText: 'text-orange-600 dark:text-orange-300',
    },
  },
];

export function getMerchantVisual(name: string, category: CategoryId): MerchantVisual {
  const normalized = name.toLowerCase();
  const matched = merchantRules.find((rule) =>
    rule.match.some((keyword) => normalized.includes(keyword)),
  );

  if (matched) return matched.visual;

  const categoryMeta = CATEGORIES[category];
  return {
    icon: categoryMeta.icon,
    iconBg: categoryMeta.softBg,
    iconText: categoryMeta.softText,
  };
}

export const FALLBACK_MERCHANT_ICON = ShoppingBag;
