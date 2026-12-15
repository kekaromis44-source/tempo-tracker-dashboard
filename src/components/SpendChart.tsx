import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { ChartPoint, DashboardAnalytics } from '../lib/finance';
import { usePreferences } from '../lib/i18n';

interface SpendChartProps {
  analytics: DashboardAnalytics;
}

function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  const { t, tCount, money } = usePreferences();

  if (!active || !payload?.length) return null;

  const point = payload[0]?.payload as ChartPoint | undefined;
  if (!point) return null;

  const above = point.amount > point.benchmark;
  const difference = Math.abs(point.amount - point.benchmark);

  return (
    <div className="min-w-[190px] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-pop backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      <div className="flex items-center justify-between gap-4">
        <span className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
          {point.fullLabel}
        </span>
        <span className="text-[10px] text-slate-400 dark:text-slate-500">
          {tCount('operations', point.count)}
        </span>
      </div>
      <p className="tabular mt-1.5 text-[18px] font-semibold leading-none tracking-[-0.03em] text-slate-900 dark:text-white">
        {money(point.amount)}
      </p>
      <div
        className={`mt-2 flex items-center gap-1 text-[10.5px] font-medium ${
          above
            ? 'text-rose-500 dark:text-rose-300'
            : 'text-emerald-600 dark:text-emerald-300'
        }`}
      >
        {above ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        <span>
          {t(above ? 'chart.tooltipOver' : 'chart.tooltipUnder', {
            amount: money(difference),
          })}
        </span>
      </div>
    </div>
  );
}

function ForecastStrip({ analytics }: SpendChartProps) {
  const { t, money } = usePreferences();
  const { forecast, period } = analytics;
  const isUnder = forecast.status === 'under';
  const isOver = forecast.status === 'over';

  const wrapper = isUnder
    ? 'border-emerald-100 bg-emerald-50/65 dark:border-emerald-500/20 dark:bg-emerald-500/10'
    : isOver
      ? 'border-rose-100 bg-rose-50/60 dark:border-rose-500/20 dark:bg-rose-500/10'
      : 'border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/60';

  const iconBox = isUnder
    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
    : isOver
      ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300';

  const messageClass = isUnder
    ? 'text-emerald-700 dark:text-emerald-300'
    : isOver
      ? 'text-rose-600 dark:text-rose-300'
      : 'text-slate-600 dark:text-slate-300';

  const Icon = isUnder ? TrendingDown : isOver ? TrendingUp : Minus;

  const label =
    forecast.mode === 'actual'
      ? t('forecast.actual')
      : period.id === 'quarter'
        ? t('forecast.quarter')
        : t('forecast.month');

  const message = isUnder
    ? t('forecast.under', { amount: money(Math.abs(forecast.delta)) })
    : isOver
      ? t('forecast.over', { amount: money(Math.abs(forecast.delta)) })
      : t('forecast.onTrack');

  return (
    <div
      className={`mt-3 flex flex-col gap-3 rounded-xl border px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between ${wrapper}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className={`icon-tile h-8 w-8 shrink-0 ${iconBox}`}>
          <Icon size={16} strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="tabular text-[16px] font-semibold leading-tight tracking-[-0.02em] text-slate-900 dark:text-white">
              {money(forecast.projected)}
            </span>
            <span className={`text-[10.5px] font-semibold ${messageClass}`}>{message}</span>
          </div>
        </div>
      </div>
      <div className="hidden shrink-0 border-l border-slate-200/80 pl-3 text-right dark:border-slate-700 sm:block">
        <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
          {forecast.mode === 'actual'
            ? t('forecast.actualExpenses')
            : t('forecast.averagePace')}
        </p>
        <p className="tabular mt-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          {forecast.mode === 'actual'
            ? t('forecast.closedPeriod')
            : `${money(forecast.dailyFlexible)} ${t('common.perDay')}`}
        </p>
      </div>
    </div>
  );
}

export function SpendChart({ analytics }: SpendChartProps) {
  const { t, money, moneyShort, theme } = usePreferences();
  const { chart } = analytics;
  const isDark = theme === 'dark';
  const legendLineLabel = chart.isWeekly
    ? `${money(chart.benchmark)} ${t('common.perWeek')}`
    : `${money(chart.benchmark)} ${t('common.perDay')}`;

  return (
    <section className="surface flex flex-col p-5 sm:p-6" aria-labelledby="spend-chart-title">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="spend-chart-title"
              className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white"
            >
              {t('chart.title')}
            </h2>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {analytics.period.dateLabel}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] text-slate-400 dark:text-slate-500">
            {chart.isWeekly ? t('chart.subtitleWeekly') : t('chart.subtitleDaily')}{' '}
            <span className="text-slate-300 dark:text-slate-600">·</span> {t('chart.note')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 lg:justify-end">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[3px] bg-indigo-500" />
            {t('chart.withinLimit')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[3px] bg-rose-400" />
            {t('chart.aboveLimit')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 border-t border-dashed border-slate-400 dark:border-slate-500" />
            <span className="tabular">{legendLineLabel}</span>
          </span>
        </div>
      </div>

      <div className="mt-5 h-[264px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chart.points} margin={{ top: 10, right: 6, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="bar-normal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDark ? '#818CF8' : '#6366F1'} />
                <stop offset="100%" stopColor={isDark ? '#6366F1' : '#818CF8'} />
              </linearGradient>
              <linearGradient id="bar-over" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDark ? '#FB7185' : '#FB7185'} />
                <stop offset="100%" stopColor={isDark ? '#F43F5E' : '#FDA4AF'} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke={isDark ? '#27272A' : '#EEF2F7'}
              strokeDasharray="3 5"
              strokeWidth={1}
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: isDark ? '#7C879E' : '#94A3B8',
                fontSize: 10.5,
                fontWeight: 500,
              }}
              minTickGap={20}
              dy={9}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={58}
              tick={{
                fill: isDark ? '#7C879E' : '#94A3B8',
                fontSize: 10.5,
                fontWeight: 500,
              }}
              tickFormatter={(value: number) => moneyShort(value)}
              allowDecimals={false}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{
                fill: isDark ? 'rgba(129, 140, 248, 0.12)' : 'rgba(79, 70, 229, 0.04)',
                radius: 8,
              }}
              wrapperStyle={{ outline: 'none' }}
            />
            <ReferenceLine
              y={chart.benchmark}
              stroke={isDark ? '#52525B' : '#94A3B8'}
              strokeDasharray="4 5"
              strokeWidth={1.25}
            />
            <Bar dataKey="amount" radius={[5, 5, 2, 2]} maxBarSize={30}>
              {chart.points.map((point) => (
                <Cell
                  key={point.key}
                  fill={
                    point.amount === 0
                      ? 'transparent'
                      : point.amount > point.benchmark
                        ? 'url(#bar-over)'
                        : 'url(#bar-normal)'
                  }
                />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <ForecastStrip analytics={analytics} />

      <div className="mt-auto pt-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3.5 dark:border-slate-800 sm:grid-cols-3">
          <div className="min-w-0">
            <p className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">
              {chart.isWeekly ? t('chart.peakWeek') : t('chart.peakDay')}
            </p>
            <p className="mt-0.5 truncate text-[10.5px] font-semibold text-slate-700 dark:text-slate-200">
              {chart.peak && chart.peak.amount > 0 ? (
                <>
                  {chart.peak.fullLabel}{' '}
                  <span className="font-medium text-slate-400 dark:text-slate-500">·</span>{' '}
                  <span className="tabular">{money(chart.peak.amount)}</span>
                </>
              ) : (
                t('chart.noData')
              )}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">
              {chart.isWeekly ? t('chart.weeksAbove') : t('chart.daysAbove')}
            </p>
            <p className="tabular mt-0.5 text-[10.5px] font-semibold text-slate-700 dark:text-slate-200">
              {chart.aboveBenchmark} / {chart.points.length}
            </p>
          </div>
          <div className="col-span-2 flex items-baseline justify-between gap-3 sm:col-span-1 sm:block sm:text-right">
            <p className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">
              {t('chart.variable')}
            </p>
            <p className="tabular text-[10.5px] font-semibold text-slate-700 dark:text-slate-200 sm:mt-0.5">
              {money(chart.total)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
