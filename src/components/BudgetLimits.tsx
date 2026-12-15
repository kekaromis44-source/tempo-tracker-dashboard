import { Info } from 'lucide-react';
import { CATEGORIES } from '../config';
import type { DashboardAnalytics, LimitItem } from '../lib/finance';
import { usePreferences } from '../lib/i18n';
import type { TranslationKey } from '../lib/i18n';

interface BudgetLimitsProps {
  analytics: DashboardAnalytics;
}

const statusStyles: Record<
  LimitItem['status'],
  { bar: string; labelKey: TranslationKey; text: string }
> = {
  safe: {
    bar: 'bg-emerald-500',
    labelKey: 'limits.status.safe',
    text: 'text-emerald-600 dark:text-emerald-300',
  },
  warning: {
    bar: 'bg-amber-500',
    labelKey: 'limits.status.warning',
    text: 'text-amber-600 dark:text-amber-300',
  },
  danger: {
    bar: 'bg-rose-500',
    labelKey: 'limits.status.danger',
    text: 'text-rose-500 dark:text-rose-300',
  },
};

export function BudgetLimits({ analytics }: BudgetLimitsProps) {
  const { t, money, percent } = usePreferences();
  const safeCount = analytics.limits.filter((limit) => limit.status === 'safe').length;
  const totalSpent = analytics.limits.reduce((total, limit) => total + limit.spent, 0);
  const totalLimit = analytics.limits.reduce((total, limit) => total + limit.limit, 0);

  const formatLimitPercent = (value: number) => {
    if (value >= 95 && value < 100) return percent(value, 1);
    return percent(value);
  };

  const badgeClass =
    safeCount >= 4
      ? 'border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
      : safeCount >= 2
        ? 'border-amber-100 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300'
        : 'border-rose-100 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300';

  const dotClass =
    safeCount >= 4 ? 'bg-emerald-500' : safeCount >= 2 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <section className="surface flex flex-col p-5 sm:p-6" aria-labelledby="limits-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="limits-title"
            className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white"
          >
            {t('limits.title')}
          </h2>
          <p className="mt-1 text-[11.5px] text-slate-400 dark:text-slate-500">
            {t('limits.subtitle', { date: analytics.period.dateLabel })}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold ${badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
          {t('limits.safeCount', { count: safeCount })}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-[17px]">
        {analytics.limits.map((item) => {
          const category = CATEGORIES[item.id];
          const Icon = category.icon;
          const styles = statusStyles[item.status];
          const width = Math.min(item.percent, 100);
          const categoryLabel = t(category.labelKey);
          const statusLabel =
            item.status === 'danger' && item.overBy > 0
              ? t('limits.status.over')
              : t(styles.labelKey);

          return (
            <div key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`icon-tile h-8 w-8 ${category.softBg} ${category.softText}`}>
                    <Icon size={15} strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                      {categoryLabel}
                    </p>
                    <p className={`mt-0.5 text-[9.5px] font-medium ${styles.text}`}>
                      {statusLabel}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="tabular text-[11.5px] font-semibold text-slate-800 dark:text-slate-100">
                    {money(item.spent)}{' '}
                    <span className="font-medium text-slate-400 dark:text-slate-500">
                      / {money(item.limit)}
                    </span>
                  </p>
                  <p
                    className={`tabular mt-0.5 text-[9.5px] font-medium ${
                      item.overBy > 0
                        ? 'text-rose-500 dark:text-rose-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.overBy > 0
                      ? t('limits.over', { amount: money(item.overBy) })
                      : t('limits.left', { amount: money(item.remaining) })}
                  </p>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-2.5">
                <div
                  className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                  role="progressbar"
                  aria-label={t('limits.aria', {
                    category: categoryLabel,
                    percent: formatLimitPercent(item.percent),
                  })}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(Math.min(item.percent, 100))}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${styles.bar}`}
                    style={{ width: `${width}%` }}
                  />
                  <span className="absolute left-[75%] top-0 h-full w-px bg-white/60 dark:bg-slate-900/60" />
                  <span className="absolute left-[95%] top-0 h-full w-px bg-white/60 dark:bg-slate-900/60" />
                </div>
                <span
                  className={`tabular w-9 shrink-0 text-right text-[9.5px] font-semibold ${styles.text}`}
                >
                  {formatLimitPercent(item.percent)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-[10px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
        <span className="flex min-w-0 items-center gap-1.5">
          <Info
            size={12}
            strokeWidth={2}
            className="shrink-0 text-slate-300 dark:text-slate-600"
          />
          <span className="truncate">{t('limits.footer')}</span>
        </span>
        <span className="tabular shrink-0 font-medium text-slate-500 dark:text-slate-400">
          {money(totalSpent)} / {money(totalLimit)}
        </span>
      </div>
    </section>
  );
}
