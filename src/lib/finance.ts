import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  getDaysInMonth,
  isAfter,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { getCategoryLimits } from '../data';
import { CATEGORY_ORDER, LIMIT_CATEGORY_ORDER } from '../config';
import type {
  AccountId,
  CategoryId,
  Language,
  PeriodId,
  Subscription,
  Transaction,
} from '../types';
import { getDateLocale, longDate, monthNominative, monthTitle, shortDate } from './format';
import type { TFunction } from './i18n';

export type AccountFilter = AccountId | 'all';

export interface PeriodInfo {
  id: PeriodId;
  start: Date;
  end: Date;
  effectiveEnd: Date;
  totalDays: number;
  elapsedDays: number;
  daysAfterToday: number;
  remainingDaysIncludingToday: number;
  months: number;
  title: string;
  dateLabel: string;
  isCompleted: boolean;
  isWeeklyChart: boolean;
}

export interface SpendComparison {
  previousAmount: number | null;
  deltaPercent: number | null;
  label: string;
  caption: string;
}

export interface CategoryTotal {
  id: CategoryId;
  total: number;
  share: number;
}

export interface LimitItem {
  id: CategoryId;
  spent: number;
  limit: number;
  percent: number;
  remaining: number;
  overBy: number;
  status: 'safe' | 'warning' | 'danger';
}

export interface Forecast {
  projected: number;
  delta: number;
  status: 'under' | 'over' | 'onTrack';
  dailyFlexible: number;
  mode: 'projection' | 'actual';
}

export interface UpcomingSubscription extends Subscription {
  nextChargeIso: string;
  daysUntil: number;
}

export interface ChartPoint {
  key: string;
  label: string;
  fullLabel: string;
  amount: number;
  count: number;
  benchmark: number;
}

export interface ChartData {
  points: ChartPoint[];
  benchmark: number;
  total: number;
  peak: ChartPoint | null;
  aboveBenchmark: number;
  isWeekly: boolean;
}

export interface SubscriptionSummary {
  active: UpcomingSubscription[];
  upcoming: UpcomingSubscription[];
  monthlyTotal: number;
  count: number;
  nearest: UpcomingSubscription | null;
}

export interface DashboardAnalytics {
  period: PeriodInfo;
  periodTransactions: Transaction[];
  transactionCount: number;
  totalSpent: number;
  monthlyBudget: number;
  budget: number;
  remaining: number;
  usedPercent: number;
  remainingPercent: number;
  isOverBudget: boolean;
  comparison: SpendComparison;
  categoryTotals: CategoryTotal[];
  limits: LimitItem[];
  forecast: Forecast;
  chart: ChartData;
  subscriptions: SubscriptionSummary;
  safeToSpend: number;
  safeMode: 'limit' | 'average';
  daysLeft: number;
  todaySpent: number;
  averagePerDay: number;
}

interface AnalyticsInput {
  transactions: Transaction[];
  subscriptions: Subscription[];
  period: PeriodId;
  account: AccountFilter;
  now: Date;
  monthlyBudget: number;
  language: Language;
  previousQuarterSpend: number | null;
  t: TFunction;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function transactionDate(transaction: Transaction): Date {
  return parseISO(transaction.date);
}

function isInRange(date: Date, start: Date, end: Date): boolean {
  return date >= startOfDay(start) && date <= endOfDay(end);
}

export function getPeriodInfo(
  period: PeriodId,
  now: Date,
  language: Language,
): PeriodInfo {
  let start: Date;
  let end: Date;

  if (period === 'month') {
    start = startOfMonth(now);
    end = endOfMonth(now);
  } else if (period === 'lastMonth') {
    const previous = subMonths(now, 1);
    start = startOfMonth(previous);
    end = endOfMonth(previous);
  } else {
    start = startOfMonth(subMonths(now, 2));
    end = endOfMonth(now);
  }

  const effectiveEnd = period === 'lastMonth' ? end : endOfDay(now);
  const totalDays = differenceInCalendarDays(end, start) + 1;
  const elapsedDays =
    period === 'lastMonth'
      ? totalDays
      : Math.min(totalDays, differenceInCalendarDays(startOfDay(now), start) + 1);
  const daysAfterToday = Math.max(0, totalDays - elapsedDays);
  const remainingDaysIncludingToday =
    period === 'lastMonth' ? 0 : Math.max(1, totalDays - elapsedDays + 1);
  const months = period === 'quarter' ? 3 : 1;
  const locale = getDateLocale(language);

  let title: string;
  if (period === 'month') {
    title = monthTitle(now, language);
  } else if (period === 'lastMonth') {
    title = monthTitle(subMonths(now, 1), language);
  } else {
    title = `${capitalize(format(start, 'LLLL', { locale }))} — ${capitalize(
      format(end, 'LLLL yyyy', { locale }),
    )}`;
  }

  let dateLabel: string;
  if (period === 'quarter') {
    dateLabel = `${shortDate(format(start, 'yyyy-MM-dd'), language)} — ${shortDate(
      format(effectiveEnd, 'yyyy-MM-dd'),
      language,
    )}`;
  } else {
    dateLabel = `1–${format(effectiveEnd, 'd MMMM', { locale })}`;
  }

  return {
    id: period,
    start,
    end,
    effectiveEnd,
    totalDays,
    elapsedDays,
    daysAfterToday,
    remainingDaysIncludingToday,
    months,
    title,
    dateLabel,
    isCompleted: period === 'lastMonth',
    isWeeklyChart: period === 'quarter',
  };
}

function getComparison(
  period: PeriodId,
  transactions: Transaction[],
  account: AccountFilter,
  now: Date,
  totalSpent: number,
  language: Language,
  previousQuarterSpend: number | null,
  t: TFunction,
): SpendComparison {
  const locale = getDateLocale(language);

  if (period === 'quarter') {
    const previousAmount = account === 'all' ? previousQuarterSpend : null;
    return {
      previousAmount,
      deltaPercent:
        previousAmount !== null && previousAmount > 0
          ? ((totalSpent - previousAmount) / previousAmount) * 100
          : null,
      label: t('comparison.vsPreviousQuarter'),
      caption: t('comparison.previousQuarterCaption'),
    };
  }

  const previousMonth = period === 'month' ? subMonths(now, 1) : subMonths(now, 2);
  const previousStart = startOfMonth(previousMonth);
  const previousEnd =
    period === 'month'
      ? new Date(
          previousMonth.getFullYear(),
          previousMonth.getMonth(),
          Math.min(now.getDate(), getDaysInMonth(previousMonth)),
        )
      : endOfMonth(previousMonth);

  const previousAmount = sum(
    transactions
      .filter((transaction) => {
        const date = transactionDate(transaction);
        const accountMatch = account === 'all' || transaction.account === account;
        return accountMatch && isInRange(date, previousStart, previousEnd);
      })
      .map((transaction) => transaction.amount),
  );

  return {
    previousAmount,
    deltaPercent:
      previousAmount > 0 ? ((totalSpent - previousAmount) / previousAmount) * 100 : null,
    label:
      period === 'month'
        ? t('comparison.vsLastMonth')
        : t('comparison.vsPreviousMonth'),
    caption:
      period === 'month'
        ? `1–${format(previousEnd, 'd MMMM', { locale })}`
        : t('comparison.wholeMonth', {
            month: monthNominative(previousMonth, language),
          }),
  };
}

function getNextChargeDate(billingDay: number, now: Date): Date {
  const safeDay = (year: number, month: number) =>
    Math.min(Math.max(billingDay, 1), getDaysInMonth(new Date(year, month, 1)));

  let year = now.getFullYear();
  let month = now.getMonth();
  let candidate = new Date(year, month, safeDay(year, month));

  if (candidate <= endOfDay(now)) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
    candidate = new Date(year, month, safeDay(year, month));
  }

  return candidate;
}

function getSubscriptionSummary(
  subscriptions: Subscription[],
  account: AccountFilter,
  now: Date,
): SubscriptionSummary {
  const filtered = subscriptions.filter(
    (subscription) => account === 'all' || subscription.account === account,
  );

  const active = filtered
    .map((subscription) => {
      const nextCharge = getNextChargeDate(subscription.billingDay, now);
      return {
        ...subscription,
        nextChargeIso: format(nextCharge, 'yyyy-MM-dd'),
        daysUntil: differenceInCalendarDays(nextCharge, startOfDay(now)),
      };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);

  return {
    active,
    upcoming: active,
    monthlyTotal: sum(active.map((subscription) => subscription.amount)),
    count: active.length,
    nearest: active[0] ?? null,
  };
}

function getChart(
  periodInfo: PeriodInfo,
  transactions: Transaction[],
  subscriptions: Subscription[],
  account: AccountFilter,
  monthlyBudget: number,
  monthlyLimits: Partial<Record<CategoryId, number>>,
  language: Language,
): ChartData {
  const variable = transactions.filter(
    (transaction) =>
      transaction.category !== 'housing' &&
      transaction.category !== 'subscriptions' &&
      (account === 'all' || transaction.account === account) &&
      isInRange(
        transactionDate(transaction),
        periodInfo.start,
        periodInfo.effectiveEnd,
      ),
  );

  const allSubscriptionsTotal = sum(
    subscriptions.map((subscription) => subscription.amount),
  );
  const housingLimit = monthlyLimits.housing ?? 0;
  const flexibleBudget =
    (monthlyBudget - housingLimit - allSubscriptionsTotal) * periodInfo.months;
  const dailyBenchmark = flexibleBudget / periodInfo.totalDays;
  const points: ChartPoint[] = [];

  if (periodInfo.isWeeklyChart) {
    let cursor = startOfWeek(periodInfo.start, { weekStartsOn: 1 });
    if (cursor < periodInfo.start) cursor = periodInfo.start;

    while (cursor <= periodInfo.effectiveEnd) {
      const rawWeekEnd = endOfWeek(cursor, { weekStartsOn: 1 });
      const segmentEnd = rawWeekEnd > periodInfo.effectiveEnd
        ? periodInfo.effectiveEnd
        : rawWeekEnd;
      const bucket = variable.filter((transaction) =>
        isInRange(transactionDate(transaction), cursor, segmentEnd),
      );
      const bucketDays = differenceInCalendarDays(segmentEnd, cursor) + 1;

      points.push({
        key: format(cursor, 'yyyy-MM-dd'),
        label: shortDate(format(cursor, 'yyyy-MM-dd'), language),
        fullLabel: `${shortDate(format(cursor, 'yyyy-MM-dd'), language)} — ${shortDate(
          format(segmentEnd, 'yyyy-MM-dd'),
          language,
        )}`,
        amount: sum(bucket.map((transaction) => transaction.amount)),
        count: bucket.length,
        benchmark: dailyBenchmark * bucketDays,
      });

      cursor = addDays(segmentEnd, 1);
    }
  } else {
    const lastDay =
      periodInfo.id === 'month'
        ? Math.min(periodInfo.elapsedDays, periodInfo.totalDays)
        : periodInfo.totalDays;

    for (let day = 1; day <= lastDay; day += 1) {
      const date = new Date(
        periodInfo.start.getFullYear(),
        periodInfo.start.getMonth(),
        day,
      );
      const bucket = variable.filter((transaction) =>
        isSameDay(transactionDate(transaction), date),
      );

      points.push({
        key: format(date, 'yyyy-MM-dd'),
        label: String(day),
        fullLabel: longDate(format(date, 'yyyy-MM-dd'), language),
        amount: sum(bucket.map((transaction) => transaction.amount)),
        count: bucket.length,
        benchmark: dailyBenchmark,
      });
    }
  }

  const total = sum(variable.map((transaction) => transaction.amount));
  const peak = points.reduce<ChartPoint | null>((best, point) => {
    if (!best) return point;
    return point.amount > best.amount ? point : best;
  }, null);

  return {
    points,
    benchmark: periodInfo.isWeeklyChart ? dailyBenchmark * 7 : dailyBenchmark,
    total,
    peak,
    aboveBenchmark: points.filter((point) => point.amount > point.benchmark).length,
    isWeekly: periodInfo.isWeeklyChart,
  };
}

export function computeAnalytics({
  transactions,
  subscriptions,
  period,
  account,
  now,
  monthlyBudget,
  language,
  previousQuarterSpend,
  t,
}: AnalyticsInput): DashboardAnalytics {
  const periodInfo = getPeriodInfo(period, now, language);
  const accountMatch = (transaction: Transaction) =>
    account === 'all' || transaction.account === account;

  const periodTransactions = transactions
    .filter((transaction) => {
      const date = transactionDate(transaction);
      return (
        accountMatch(transaction) &&
        isInRange(date, periodInfo.start, periodInfo.effectiveEnd)
      );
    })
    .sort((a, b) => {
      const dateDiff = transactionDate(b).getTime() - transactionDate(a).getTime();
      if (dateDiff !== 0) return dateDiff;
      return b.id.localeCompare(a.id);
    });

  const totalSpent = sum(periodTransactions.map((transaction) => transaction.amount));
  const transactionCount = periodTransactions.length;
  const safeMonthlyBudget = Math.max(0, monthlyBudget);
  const budget = safeMonthlyBudget * periodInfo.months;
  const remaining = budget - totalSpent;
  const usedPercent = budget > 0 ? (totalSpent / budget) * 100 : 0;
  const remainingPercent = Math.max(0, 100 - usedPercent);
  const isOverBudget = totalSpent > budget;

  const comparison = getComparison(
    period,
    transactions,
    account,
    now,
    totalSpent,
    language,
    previousQuarterSpend,
    t,
  );

  const monthlyLimits = getCategoryLimits(safeMonthlyBudget);

  const categoryTotals = CATEGORY_ORDER.map((category) => {
    const total = sum(
      periodTransactions
        .filter((transaction) => transaction.category === category)
        .map((transaction) => transaction.amount),
    );
    return {
      id: category,
      total,
      share: totalSpent > 0 ? (total / totalSpent) * 100 : 0,
    };
  })
    .filter((category) => category.total > 0)
    .sort((a, b) => b.total - a.total);

  const limits: LimitItem[] = LIMIT_CATEGORY_ORDER.map((category) => {
    const limit = (monthlyLimits[category] ?? 0) * periodInfo.months;
    const spent = sum(
      periodTransactions
        .filter((transaction) => transaction.category === category)
        .map((transaction) => transaction.amount),
    );
    const percent = limit > 0 ? (spent / limit) * 100 : 0;
    return {
      id: category,
      spent,
      limit,
      percent,
      remaining: Math.max(0, limit - spent),
      overBy: Math.max(0, spent - limit),
      status: percent > 95 ? 'danger' : percent >= 75 ? 'warning' : 'safe',
    };
  });

  const subscriptionSummary = getSubscriptionSummary(subscriptions, account, now);
  const chart = getChart(
    periodInfo,
    transactions,
    subscriptions,
    account,
    safeMonthlyBudget,
    monthlyLimits,
    language,
  );

  const todaySpent = sum(
    transactions
      .filter(
        (transaction) =>
          accountMatch(transaction) &&
          isSameDay(transactionDate(transaction), now),
      )
      .map((transaction) => transaction.amount),
  );

  const averagePerDay = totalSpent / Math.max(periodInfo.elapsedDays, 1);
  const safeMode: 'limit' | 'average' = periodInfo.isCompleted ? 'average' : 'limit';
  const safeToSpend =
    safeMode === 'average'
      ? averagePerDay
      : Math.max(0, remaining) / Math.max(1, periodInfo.remainingDaysIncludingToday);
  const daysLeft =
    safeMode === 'average' ? periodInfo.totalDays : periodInfo.remainingDaysIncludingToday;

  const flexible = periodTransactions.filter(
    (transaction) =>
      transaction.category !== 'housing' &&
      transaction.category !== 'subscriptions' &&
      !transaction.oneOff,
  );
  const dailyFlexible =
    sum(flexible.map((transaction) => transaction.amount)) /
    Math.max(periodInfo.elapsedDays, 1);

  const upcomingSubscriptionCharges = subscriptionSummary.upcoming
    .filter((subscription) => {
      const nextCharge = parseISO(subscription.nextChargeIso);
      return (
        isAfter(nextCharge, endOfDay(now)) &&
        !isAfter(nextCharge, endOfDay(periodInfo.end))
      );
    })
    .reduce((total, subscription) => total + subscription.amount, 0);

  const projected = periodInfo.isCompleted
    ? totalSpent
    : totalSpent +
      dailyFlexible * periodInfo.daysAfterToday +
      upcomingSubscriptionCharges;
  const delta = budget - projected;
  const forecastStatus: Forecast['status'] =
    delta < -budget * 0.02 ? 'over' : delta > budget * 0.02 ? 'under' : 'onTrack';

  const forecast: Forecast = {
    projected,
    delta,
    status: forecastStatus,
    dailyFlexible,
    mode: periodInfo.isCompleted ? 'actual' : 'projection',
  };

  return {
    period: periodInfo,
    periodTransactions,
    transactionCount,
    totalSpent,
    monthlyBudget: safeMonthlyBudget,
    budget,
    remaining,
    usedPercent,
    remainingPercent,
    isOverBudget,
    comparison,
    categoryTotals,
    limits,
    forecast,
    chart,
    subscriptions: subscriptionSummary,
    safeToSpend,
    safeMode,
    daysLeft,
    todaySpent,
    averagePerDay,
  };
}
