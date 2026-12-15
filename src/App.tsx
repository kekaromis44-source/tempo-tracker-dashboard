import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSameMonth, parseISO, subMonths } from 'date-fns';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Header } from './components/Header';
import { KpiGrid } from './components/KpiGrid';
import { SpendChart } from './components/SpendChart';
import { CategoryDonut } from './components/CategoryDonut';
import { BudgetLimits } from './components/BudgetLimits';
import { UpcomingSubscriptions } from './components/UpcomingSubscriptions';
import { TransactionsFeed } from './components/TransactionsFeed';
import { AddExpenseModal } from './components/AddExpenseModal';
import { OnboardingModal } from './components/OnboardingModal';
import { Toast, type ToastData } from './components/Toast';
import {
  DEFAULT_MONTHLY_BUDGET,
  PREVIOUS_QUARTER_SPEND,
  createDemoData,
} from './data';
import { computeAnalytics, type AccountFilter } from './lib/finance';
import { formatMoney, formatPercent, weekdayDate } from './lib/format';
import { PreferencesProvider, translate } from './lib/i18n';
import type { TFunction, TranslationKey } from './lib/i18n';
import type {
  CategoryId,
  CurrencyCode,
  DataMode,
  ExpenseDraft,
  Language,
  OnboardingInput,
  PeriodId,
  PersistedState,
  Profile,
  ProfileInput,
  Subscription,
  Theme,
  Transaction,
} from './types';

const STORAGE_KEY = 'tempo.state.v1';

function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'ru' || value === 'ua';
}

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function isCurrency(value: unknown): value is CurrencyCode {
  return value === 'USD' || value === 'EUR' || value === 'UAH';
}

function normalizeProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object') return null;
  const profile = value as Partial<Profile>;

  if (typeof profile.name !== 'string' || !profile.name.trim()) return null;
  if (typeof profile.monthlyBudget !== 'number' || !(profile.monthlyBudget > 0)) {
    return null;
  }
  if (!isCurrency(profile.currency)) return null;

  return {
    name: profile.name.trim(),
    currency: profile.currency,
    monthlyBudget: profile.monthlyBudget,
    createdAt:
      typeof profile.createdAt === 'string' ? profile.createdAt : new Date().toISOString(),
  };
}

function detectLanguage(): Language {
  if (typeof navigator === 'undefined') return 'ru';
  const locale = (navigator.language || '').toLowerCase();
  if (locale.startsWith('uk')) return 'ua';
  if (locale.startsWith('ru')) return 'ru';
  if (locale.startsWith('en')) return 'en';
  return 'ru';
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        parsed.version === 1 &&
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.subscriptions)
      ) {
        return {
          version: 1,
          profile: normalizeProfile(parsed.profile),
          language: isLanguage(parsed.language) ? parsed.language : detectLanguage(),
          theme: isTheme(parsed.theme) ? parsed.theme : 'light',
          dataMode: parsed.dataMode === 'empty' ? 'empty' : 'demo',
          transactions: parsed.transactions as Transaction[],
          subscriptions: parsed.subscriptions as Subscription[],
        };
      }
    }
  } catch {
    // A corrupted or unavailable storage should never block the dashboard.
  }

  const demo = createDemoData(new Date());
  return {
    version: 1,
    profile: null,
    language: detectLanguage(),
    theme: 'light',
    dataMode: 'demo',
    transactions: demo.transactions,
    subscriptions: demo.subscriptions,
  };
}

function greetingKeyForHour(hour: number): TranslationKey {
  if (hour < 6) return 'greeting.night';
  if (hour < 12) return 'greeting.morning';
  if (hour < 18) return 'greeting.day';
  return 'greeting.evening';
}

const GUEST_NAMES: Record<Language, string> = {
  en: 'Alex',
  ru: 'Алексей',
  ua: 'Олексій',
};

export default function App() {
  const [initial] = useState(loadState);
  const [now] = useState(() => new Date());
  const [profile, setProfile] = useState<Profile | null>(initial.profile);
  const [language, setLanguage] = useState<Language>(initial.language);
  const [theme, setTheme] = useState<Theme>(initial.theme);
  const [dataMode, setDataMode] = useState<DataMode>(initial.dataMode);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(
    initial.subscriptions,
  );
  const [period, setPeriod] = useState<PeriodId>('month');
  const [account, setAccount] = useState<AccountFilter>('all');
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    const payload: PersistedState = {
      version: 1,
      profile,
      language,
      theme,
      dataMode,
      transactions,
      subscriptions,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors — the dashboard keeps working in memory.
    }
  }, [profile, language, theme, dataMode, transactions, subscriptions]);

  const monthlyBudget = profile?.monthlyBudget ?? DEFAULT_MONTHLY_BUDGET;
  const currency = profile?.currency ?? 'USD';
  const t = useCallback<TFunction>(
    (key, params) => translate(language, key, params),
    [language],
  );
  const previousQuarterSpend =
    transactions.length > 0
      ? Math.round((PREVIOUS_QUARTER_SPEND * monthlyBudget) / DEFAULT_MONTHLY_BUDGET)
      : null;

  const analytics = useMemo(
    () =>
      computeAnalytics({
        transactions,
        subscriptions,
        period,
        account,
        now,
        monthlyBudget,
        language,
        previousQuarterSpend,
        t,
      }),
    [
      transactions,
      subscriptions,
      period,
      account,
      now,
      monthlyBudget,
      language,
      previousQuarterSpend,
      t,
    ],
  );

  useEffect(() => {
    if (!highlightedId) return;
    const timer = window.setTimeout(() => setHighlightedId(null), 3600);
    return () => window.clearTimeout(timer);
  }, [highlightedId]);

  const dismissToast = useCallback(() => setToast(null), []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const openModal = useCallback(() => setModalOpen(true), []);

  const resetFilters = () => {
    setSearch('');
    setActiveCategory(null);
    setAccount('all');
  };

  const handlePeriodChange = (next: PeriodId) => {
    setPeriod(next);
    setActiveCategory(null);
    setSearch('');
  };

  const handleAccountChange = (next: AccountFilter) => {
    setAccount(next);
    setActiveCategory(null);
    setSearch('');
  };

  const handleOnboardingComplete = (input: OnboardingInput) => {
    const createdAt = new Date().toISOString();
    const nextProfile: Profile = {
      name: input.name,
      currency: input.currency,
      monthlyBudget: input.monthlyBudget,
      createdAt,
    };

    setProfile(nextProfile);
    setDataMode(input.dataMode);

    if (input.dataMode === 'demo') {
      const demo = createDemoData(now);
      setTransactions(demo.transactions);
      setSubscriptions(demo.subscriptions);
    } else {
      setTransactions([]);
      setSubscriptions([]);
    }

    setPeriod('month');
    setAccount('all');
    setSearch('');
    setActiveCategory(null);
    setHighlightedId(null);
    setToast(null);
  };

  const handleSaveProfile = (input: ProfileInput) => {
    setProfile((current) =>
      current
        ? {
            ...current,
            ...input,
          }
        : current,
    );
    setToast({
      id: Date.now(),
      kind: 'success',
      title: t('toast.profileSaved'),
      description: t('toast.profileSavedDesc'),
      duration: 3800,
    });
  };

  const handleResetProfile = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore unavailable storage.
    }

    const demo = createDemoData(now);
    setProfile(null);
    setDataMode('demo');
    setTransactions(demo.transactions);
    setSubscriptions(demo.subscriptions);
    setPeriod('month');
    setAccount('all');
    setSearch('');
    setActiveCategory(null);
    setModalOpen(false);
    setHighlightedId(null);
    setToast(null);
  };

  const handleAddExpense = (draft: ExpenseDraft) => {
    const id = `tx-${Date.now()}`;
    const newTransaction: Transaction = {
      id,
      merchant: draft.merchant,
      note: draft.note,
      category: draft.category,
      account: draft.account,
      amount: draft.amount,
      date: draft.date,
    };

    setTransactions((current) => [newTransaction, ...current]);

    if (draft.recurring) {
      const billingDay = parseISO(draft.date).getDate();
      setSubscriptions((current) => {
        const existing = current.find(
          (subscription) =>
            subscription.name.toLowerCase() === draft.merchant.toLowerCase(),
        );

        if (existing) {
          return current.map((subscription) =>
            subscription.id === existing.id
              ? {
                  ...subscription,
                  amount: draft.amount,
                  account: draft.account,
                  billingDay,
                }
              : subscription,
          );
        }

        return [
          ...current,
          {
            id: `sub-${Date.now()}`,
            name: draft.merchant,
            amount: draft.amount,
            account: draft.account,
            billingDay,
          },
        ];
      });
    }

    const date = parseISO(draft.date);
    const nextPeriod: PeriodId = isSameMonth(date, now)
      ? 'month'
      : isSameMonth(date, subMonths(now, 1))
        ? 'lastMonth'
        : 'quarter';

    setPeriod(nextPeriod);
    setAccount('all');
    setActiveCategory(null);
    setSearch('');
    setHighlightedId(id);
    setModalOpen(false);
    setToast({
      id: Date.now(),
      kind: 'success',
      title: t('toast.added'),
      description: `${draft.merchant} · ${formatMoney(draft.amount, currency, language)}`,
      duration: 4200,
    });
  };

  const handleDelete = (transaction: Transaction) => {
    setTransactions((current) =>
      current.filter((item) => item.id !== transaction.id),
    );
    setToast({
      id: Date.now(),
      kind: 'delete',
      title: t('toast.deleted'),
      description: `${transaction.merchant} · ${formatMoney(
        transaction.amount,
        currency,
        language,
      )}`,
      actionLabel: t('toast.undo'),
      onAction: () => {
        setTransactions((current) => [transaction, ...current]);
      },
      duration: 6000,
    });
  };

  const comparison = analytics.comparison;
  const delta = comparison.deltaPercent;
  const displayName = profile?.name ?? GUEST_NAMES[language];
  const greeting = t(greetingKeyForHour(now.getHours()), { name: displayName });

  let insight: string;
  if (delta === null) {
    insight = t('insight.noComparison');
  } else {
    const amount = formatPercent(Math.abs(delta), language, 1);
    const direction = delta < 0 ? t('common.less') : t('common.more');
    if (period === 'month') {
      insight = t('insight.month', { amount, direction });
    } else if (period === 'lastMonth') {
      insight = t('insight.lastMonth', { amount, direction });
    } else {
      insight = t('insight.quarter', { amount, direction });
    }
  }

  return (
    <PreferencesProvider
      language={language}
      theme={theme}
      currency={currency}
      onLanguageChange={setLanguage}
      onThemeChange={setTheme}
    >
      <div className="min-h-screen">
        <Header
          period={period}
          account={account}
          profile={profile}
          onPeriodChange={handlePeriodChange}
          onAccountChange={handleAccountChange}
          onAddExpense={openModal}
          onSaveProfile={handleSaveProfile}
          onResetProfile={handleResetProfile}
        />

        <main className="mx-auto max-w-[1400px] px-4 pb-10 pt-7 sm:px-6 sm:pt-9 lg:px-8">
          <section className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 ring-[3px] ring-emerald-500/10" />
                {t('header.synced')}
              </span>
              <span className="h-3 w-px bg-slate-200 dark:bg-slate-700" />
              <span>{weekdayDate(now, language)}</span>
            </div>

            <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-[700px]">
                <h1 className="text-balance text-[27px] font-semibold leading-[1.12] tracking-[-0.045em] text-slate-900 dark:text-white sm:text-[33px]">
                  {greeting}
                </h1>
                <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400 sm:text-[13px]">
                  {insight}
                </p>
              </div>

              <div className="hidden shrink-0 items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 dark:border-slate-800 dark:bg-[#18181B] dark:hover:border-slate-700 sm:flex">
                <span className="icon-tile h-8 w-8 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <Sparkles size={15} strokeWidth={1.9} />
                </span>
                <div>
                  <p className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">
                    {t('footer.period')}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                    {analytics.period.title}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="mt-6 animate-fade-up [animation-delay:60ms]">
            <KpiGrid analytics={analytics} now={now} />
          </div>

          <div className="mt-4 grid animate-fade-up grid-cols-1 gap-4 [animation-delay:110ms] lg:grid-cols-[minmax(0,1.82fr)_minmax(0,1fr)]">
            <SpendChart analytics={analytics} />
            <CategoryDonut
              analytics={analytics}
              activeCategory={activeCategory}
              onCategorySelect={setActiveCategory}
            />
          </div>

          <div className="mt-4 grid animate-fade-up grid-cols-1 gap-4 [animation-delay:160ms] lg:grid-cols-2">
            <BudgetLimits analytics={analytics} />
            <UpcomingSubscriptions analytics={analytics} now={now} />
          </div>

          <div className="mt-4 animate-fade-up [animation-delay:210ms]">
            <TransactionsFeed
              transactions={analytics.periodTransactions}
              account={account}
              search={search}
              activeCategory={activeCategory}
              highlightedId={highlightedId}
              onSearchChange={setSearch}
              onCategoryClear={() => setActiveCategory(null)}
              onAccountReset={() => setAccount('all')}
              onResetFilters={resetFilters}
              onDelete={handleDelete}
            />
          </div>

          <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200/70 pt-5 text-[10px] text-slate-400 dark:border-slate-800 dark:text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>{t('footer.copy', { year: now.getFullYear() })}</span>
            <span className="inline-flex items-center gap-1.5">
              {t('footer.local')}
              <ArrowRight
                size={11}
                strokeWidth={1.8}
                className="text-slate-300 dark:text-slate-600"
              />
            </span>
          </footer>
        </main>

        <AddExpenseModal
          open={modalOpen}
          onClose={closeModal}
          onSubmit={handleAddExpense}
          today={now}
        />
        <Toast toast={toast} onDismiss={dismissToast} />

        {!profile && <OnboardingModal onComplete={handleOnboardingComplete} />}
      </div>
    </PreferencesProvider>
  );
}
