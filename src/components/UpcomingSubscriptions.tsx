import { useState } from 'react';
import { CalendarClock, ChevronDown, Repeat2 } from 'lucide-react';
import { getMerchantVisual } from '../config';
import type { DashboardAnalytics } from '../lib/finance';
import { usePreferences } from '../lib/i18n';

const COLLAPSED_COUNT = 5;

interface UpcomingSubscriptionsProps {
  analytics: DashboardAnalytics;
  now: Date;
}

export function UpcomingSubscriptions({ analytics, now }: UpcomingSubscriptionsProps) {
  const { t, tCount, money, percent, shortDate, relativeDays } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const { subscriptions } = analytics;
  const visible = expanded
    ? subscriptions.active
    : subscriptions.active.slice(0, COLLAPSED_COUNT);
  const hiddenCount = Math.max(0, subscriptions.active.length - COLLAPSED_COUNT);
  const budgetShare =
    analytics.monthlyBudget > 0
      ? (subscriptions.monthlyTotal / analytics.monthlyBudget) * 100
      : 0;

  return (
    <section className="surface flex flex-col p-5 sm:p-6" aria-labelledby="subscriptions-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="subscriptions-title"
            className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white"
          >
            {t('subscriptions.title')}
          </h2>
          <p className="mt-1 text-[11.5px] text-slate-400 dark:text-slate-500">
            {tCount('activeServices', subscriptions.count)}
          </p>
        </div>
        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="pressable inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 transition-all duration-200 hover:border-slate-300 hover:text-slate-800 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100"
            aria-expanded={expanded}
          >
            {expanded ? t('subscriptions.collapse') : t('subscriptions.more', { count: hiddenCount })}
            <ChevronDown
              size={12}
              strokeWidth={2.2}
              className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      {subscriptions.count === 0 ? (
        <div className="mt-4 flex min-h-[240px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-white text-slate-300 shadow-sm dark:bg-slate-800 dark:text-slate-600">
            <Repeat2 size={19} strokeWidth={1.8} />
          </span>
          <p className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            {t('subscriptions.emptyTitle')}
          </p>
          <p className="mt-1 max-w-[220px] text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
            {t('subscriptions.emptyDesc')}
          </p>
        </div>
      ) : (
        <div className="mt-2 flex flex-1 flex-col divide-y divide-slate-100/80 dark:divide-slate-800/80">
          {visible.map((subscription) => {
            const visual = getMerchantVisual(subscription.name, 'subscriptions');
            const Icon = visual.icon;
            const soon = subscription.daysUntil <= 7;

            return (
              <div
                key={subscription.id}
                className="group flex items-center gap-3 rounded-lg py-3 transition-colors duration-200 hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
              >
                <span className={`icon-tile h-9 w-9 ${visual.iconBg} ${visual.iconText}`}>
                  <Icon size={16} strokeWidth={1.9} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                    {subscription.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                    <span className="h-1 w-1 rounded-full bg-violet-400" />
                    {t('subscriptions.monthly')}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                    {money(subscription.amount)}
                  </p>
                  <p
                    className={`mt-0.5 text-[9.5px] font-medium ${
                      soon
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {shortDate(subscription.nextChargeIso)} ·{' '}
                    {relativeDays(subscription.nextChargeIso, now)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-auto pt-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
            {t('subscriptions.budgetShare')}
          </span>
          <span className="tabular text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
            {percent(budgetShare, 1)}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-violet-400/80 transition-all duration-500 ease-out"
            style={{ width: `${Math.max(2, Math.min(budgetShare, 100))}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pb-1 pt-3 text-[10px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
        <span className="flex items-center gap-1.5">
          <CalendarClock
            size={12}
            strokeWidth={1.9}
            className="text-slate-300 dark:text-slate-600"
          />
          {subscriptions.nearest
            ? t('subscriptions.next', {
                date: shortDate(subscriptions.nearest.nextChargeIso),
              })
            : t('subscriptions.nonePlanned')}
        </span>
        <span className="tabular font-semibold text-slate-500 dark:text-slate-400">
          {money(subscriptions.monthlyTotal)} {t('common.perMonth')}
        </span>
      </div>
    </section>
  );
}
