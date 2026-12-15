export type CategoryId =
  | 'food'
  | 'groceries'
  | 'transport'
  | 'housing'
  | 'leisure'
  | 'subscriptions'
  | 'shopping'
  | 'health';

export type AccountId = 'debit' | 'credit' | 'cash';

export type PeriodId = 'month' | 'lastMonth' | 'quarter';

export type Language = 'en' | 'ru' | 'ua';

export type CurrencyCode = 'USD' | 'EUR' | 'UAH';

export type Theme = 'light' | 'dark';

export type DataMode = 'empty' | 'demo';

export interface Transaction {
  id: string;
  merchant: string;
  note: string;
  category: CategoryId;
  account: AccountId;
  amount: number;
  date: string;
  oneOff?: boolean;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  account: AccountId;
  billingDay: number;
}

export interface ExpenseDraft {
  merchant: string;
  amount: number;
  category: CategoryId;
  account: AccountId;
  date: string;
  note: string;
  recurring: boolean;
}

export interface Profile {
  name: string;
  currency: CurrencyCode;
  monthlyBudget: number;
  createdAt: string;
}

export interface ProfileInput {
  name: string;
  currency: CurrencyCode;
  monthlyBudget: number;
}

export interface OnboardingInput extends ProfileInput {
  dataMode: DataMode;
}

export interface PersistedState {
  version: 1;
  profile: Profile | null;
  language: Language;
  theme: Theme;
  dataMode: DataMode;
  transactions: Transaction[];
  subscriptions: Subscription[];
}
