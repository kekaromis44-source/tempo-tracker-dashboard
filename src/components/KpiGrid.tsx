import type { ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Info,
  ReceiptText,
  Repeat2,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import type { DashboardAnalytics } from '../lib/finance';
import { getMerchantVisual } from '../config';
import { clamp } from '../lib/format';
import { usePreferences } from '../lib/i18n';

interface KpiGridProps {
  analytics: DashboardAnalytics;
  now: Date;
}

interface KpiCardProps {
  label: string;
  icon: ReactNode;
  iconClass: string;
  value: string;
  valueSuffix?: string;
  children: ReactNode;
}

function KpiCard({ label, icon, iconClass, value, valueSuffix, children }: KpiCardProps) {
  return (
    <article className="surface flex min-h-[184px] flex-col p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/80 hover:shadow-[0_18px_40px_-30px_rgba(15,23,42,0.35)] dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-[12.5px] font-semibold text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <span className={`icon-tile h-8 w-8 ${iconClass}`}>{icon}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="tabular balance text-[28px] font-semibold leading-none text-slate-900 dark:text-white">
          {value}
        </span>
        {valueSuffix && (
          <span className="text-[12px] font-medium text-slate-400 dark:text-slate-500">
            {valueSuffix}
          </span>
        )}
      </div>
      <div className="mt-auto pt-5">{children}</div>
    </article>
  );
}

function ComparisonBadge({ analytics }: { analytics: DashboardAnalytics }) {
  const { comparison } = analytics;
  const { t, percentSigned } = usePreferences();

  if (comparison.deltaPercent === null) {
    return (
      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          {t('kpi.noComparisonBadge')}
        </span>
        <span>{t('kpi.noComparisonText')}</span>
      </div>
    );
  }

  const lower = comparison.deltaPercent < 0;
  const neutral = Math.abs(comparison.deltaPercent) < 0.05;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[10.5px] font-bold tabular ${
            neutral
              ? 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              : lower
                ? 'border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
                : 'border-rose-100 bg-rose-50 text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300'
          }`}
        >
          {!neutral &&
            (lower ? (
              <ArrowDownRight size={11} strokeWidth={2.6} />
            ) : (
              <ArrowUpRight size={11} strokeWidth={2.6} />
            ))}
          {percentSigned(comparison.deltaPercent)}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{comparison.label}</span>
      </div>
      <p className="mt-1.5 text-[10.5px] text-slate-400 dark:text-slate-500">
        {comparison.caption}
      </p>
    </div>
  );
}

function RemainingFooter({ analytics }: { analytics: DashboardAnalytics }) {
  const { t, money, percent } = usePreferences();
  const used = Math.max(0, analytics.usedPercent);
  const barWidth = clamp(used, 0, 100);
  const barColor =
    used > 95 ? 'bg-rose-500' : used >= 75 ? 'bg-amber-500' : 'bg-indigo-500';

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-[10.5px]">
        <span className="text-slate-500 dark:text-slate-400">
          {t('kpi.used', { percent: percent(used) })}
        </span>
        <span
          className={
            analytics.isOverBudget
              ? 'font-semibold text-rose-600 dark:text-rose-300'
              : 'text-slate-400 dark:text-slate-500'
          }
        >
          {analytics.isOverBudget
            ? t('kpi.budgetExceeded')
            : t('kpi.remainingPercent', { percent: percent(analytics.remainingPercent) })}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <p className="mt-2 text-[10.5px] text-slate-400 dark:text-slate-500">
        {analytics.isOverBudget
          ? t('kpi.overrun', { amount: money(Math.abs(analytics.remaining)) })
          : t('kpi.periodBudget', { amount: money(analytics.budget) })}
      </p>
    </div>
  );
}

function SubscriptionFooter({ analytics }: { analytics: DashboardAnalytics }) {
  const { t, tCount, shortDate } = usePreferences();
  const { subscriptions } = analytics;
  const services = subscriptions.active.slice(0, 4);
  const rest = subscriptions.count - services.length;

  if (subscriptions.count === 0) {
    return (
      <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
        <CalendarDays size={13} strokeWidth={1.9} />
        {t('kpi.noSubscriptions')}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex -space-x-1.5">
          {services.map((subscription) => {
            const visual = getMerchantVisual(subscription.name, 'subscriptions');
            const Icon = visual.icon;
            return (
              <span
                key={subscription.id}
                title={subscription.name}
                className={`grid h-6 w-6 place-items-center rounded-full ring-2 ring-white dark:ring-slate-900 ${visual.iconBg} ${visual.iconText}`}
              >
                <Icon size={12} strokeWidth={2} />
              </span>
            );
          })}
          {rest > 0 && (
            <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-100 text-[9px] font-semibold text-slate-500 ring-2 ring-white dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-900">
              +{rest}
            </span>
          )}
        </div>
        <span className="text-[10.5px] text-slate-400 dark:text-slate-500">
          {subscriptions.nearest
            ? t('kpi.nearest', { date: shortDate(subscriptions.nearest.nextChargeIso) })
            : t('kpi.noCharges')}
        </span>
      </div>
      <p className="mt-2.5 text-[10.5px] text-slate-400 dark:text-slate-500">
        {tCount('activeServices', subscriptions.count)}
        <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
        {t('kpi.monthly')}
      </p>
    </div>
  );
}

function SafeCard({ analytics, now }: KpiGridProps) {
  const { t, tCount, money, monthGenitive } = usePreferences();
  const current = analytics.period.id === 'month';
  const past = analytics.period.isCompleted;
  const usedToday =
    analytics.safeToSpend > 0 ? (analytics.todaySpent / analytics.safeToSpend) * 100 : 100;
  const elapsedPercent = (analytics.period.elapsedDays / analytics.period.totalDays) * 100;
  const dailyBudget = analytics.budget / analytics.period.totalDays;
  const daysLeft = tCount('days', analytics.daysLeft);

  let footerLeft: string;
  let footerRight: string;
  let footerValue: number;
  let footerColor = 'bg-white';

  if (current) {
    footerLeft = t('safe.today', { amount: money(analytics.todaySpent) });
    footerRight = t('safe.limit', { amount: money(analytics.safeToSpend) });
    footerValue = usedToday;
    footerColor = usedToday > 100 ? 'bg-amber-300' : 'bg-white';
  } else if (past) {
    footerLeft = t('safe.averageDay');
    footerRight = t('safe.budget', { amount: money(dailyBudget) });
    footerValue = (analytics.averagePerDay / dailyBudget) * 100;
    footerColor = footerValue > 100 ? 'bg-amber-300' : 'bg-white';
  } else {
    footerLeft = t('safe.elapsed', {
      days: tCount('days', analytics.period.elapsedDays),
    });
    footerRight = t('safe.daysAhead', { days: daysLeft });
    footerValue = elapsedPercent;
  }

  const subline = current
    ? t('safe.untilEndMonth', { month: monthGenitive(now), days: daysLeft })
    : past
      ? t('safe.averageOverDays', {
          days: tCount('days', analytics.period.totalDays),
        })
      : t('safe.untilEndQuarter', { days: daysLeft });

  return (
    <article className="relative flex min-h-[184px] flex-col overflow-hidden rounded-2xl border border-indigo-500/20 bg-[linear-gradient(135deg,#312E81_0%,#3730A3_52%,#4338CA_100%)] p-5 text-white shadow-[0_18px_45px_-28px_rgba(49,46,129,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_55px_-26px_rgba(49,46,129,0.9)] active:scale-[0.995] dark:border-indigo-400/20">
      <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-indigo-300/20 blur-3xl" />
      <div className="safe-card-grain pointer-events-none absolute inset-0 opacity-[0.14]" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-44 w-44 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-16 -left-8 h-28 w-28 rounded-full border border-white/10" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <p className="pt-0.5 text-[12.5px] font-semibold text-indigo-100">
            {t('safe.label')}
          </p>
          <div className="group/info relative">
            <button
              type="button"
              aria-label={t('safe.infoAria')}
              className="grid h-5 w-5 place-items-center rounded-full text-indigo-200/80 transition-all duration-200 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-90"
            >
              <Info size={12} strokeWidth={2.2} />
            </button>
            <div
              role="tooltip"
              className="pointer-events-none absolute left-0 top-full z-30 mt-2 w-[250px] translate-y-1 rounded-xl border border-white/10 bg-slate-950/95 p-3 text-[11px] leading-relaxed text-indigo-100 opacity-0 shadow-pop transition duration-150 group-focus-within/info:translate-y-0 group-focus-within/info:opacity-100 group-hover/info:translate-y-0 group-hover/info:opacity-100"
            >
              {t('safe.tooltip')}
            </div>
          </div>
        </div>
        <span className="icon-tile h-8 w-8 border border-white/10 bg-white/10 text-white backdrop-blur-sm">
          <ShieldCheck size={16} strokeWidth={2} />
        </span>
      </div>

      <div className="relative mt-3 flex items-baseline gap-1.5">
        <span className="tabular balance text-[28px] font-semibold leading-none text-white">
          {money(analytics.safeToSpend)}
        </span>
        <span className="text-[12px] font-medium text-indigo-200/90">
          {past ? '' : t('common.perDay')}
        </span>
      </div>

      <div className="relative mt-2 flex items-center gap-1.5 text-[10.5px] text-indigo-200/85">
        <CalendarDays size={12} strokeWidth={1.9} />
        <span>{subline}</span>
      </div>

      <div className="relative mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[10px]">
          <span className="text-indigo-200/85">{footerLeft}</span>
          <span className="tabular text-indigo-100/70">{footerRight}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${footerColor}`}
            style={{ width: `${clamp(footerValue, 0, 100)}%` }}
          />
        </div>
      </div>
    </article>
  );
}

export function KpiGrid({ analytics, now }: KpiGridProps) {
  const { t, money, moneySigned } = usePreferences();

  return (
    <section
      aria-label={t('kpi.aria')}
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
    >
      <KpiCard
        label={t('kpi.spent')}
        icon={<ReceiptText size={16} strokeWidth={1.9} />}
        iconClass="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        value={money(analytics.totalSpent)}
      >
        <ComparisonBadge analytics={analytics} />
      </KpiCard>

      <KpiCard
        label={t('kpi.remaining')}
        icon={<Wallet size={16} strokeWidth={1.9} />}
        iconClass="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"
        value={
          analytics.remaining < 0 ? moneySigned(analytics.remaining) : money(analytics.remaining)
        }
      >
        <RemainingFooter analytics={analytics} />
      </KpiCard>

      <SafeCard analytics={analytics} now={now} />

      <KpiCard
        label={t('kpi.subscriptions')}
        icon={<Repeat2 size={16} strokeWidth={1.9} />}
        iconClass="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300"
        value={money(analytics.subscriptions.monthlyTotal)}
        valueSuffix={t('kpi.perMonth')}
      >
        <SubscriptionFooter analytics={analytics} />
      </KpiCard>
    </section>
  );
}
