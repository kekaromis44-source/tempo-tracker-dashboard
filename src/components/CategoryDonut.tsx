import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { X } from 'lucide-react';
import type { CategoryId } from '../types';
import { CATEGORIES } from '../config';
import type { DashboardAnalytics } from '../lib/finance';
import { usePreferences } from '../lib/i18n';

interface CategoryDonutProps {
  analytics: DashboardAnalytics;
  activeCategory: CategoryId | null;
  onCategorySelect: (category: CategoryId | null) => void;
}

export function CategoryDonut({
  analytics,
  activeCategory,
  onCategorySelect,
}: CategoryDonutProps) {
  const { t, tCount, money, percent } = usePreferences();
  const [hovered, setHovered] = useState<CategoryId | null>(null);
  const focused = hovered ?? activeCategory;
  const topCategory = analytics.categoryTotals[0];

  const data = analytics.categoryTotals.map((category) => ({
    ...category,
    label: t(CATEGORIES[category.id].labelKey),
    color: CATEGORIES[category.id].color,
  }));

  const focusedCategory = data.find((category) => category.id === focused);

  const handleSelect = (category: CategoryId) => {
    onCategorySelect(activeCategory === category ? null : category);
  };

  return (
    <section className="surface flex flex-col p-5 sm:p-6" aria-labelledby="category-chart-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="category-chart-title"
              className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white"
            >
              {t('donut.title')}
            </h2>
          </div>
          <p className="mt-1 text-[11.5px] text-slate-400 dark:text-slate-500">
            {t('donut.hint')}
          </p>
        </div>
        {activeCategory && (
          <button
            type="button"
            onClick={() => onCategorySelect(null)}
            className="pressable inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 transition-all duration-200 hover:border-slate-300 hover:text-slate-800 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100"
          >
            <X size={11} strokeWidth={2.4} />
            {t('donut.reset')}
          </button>
        )}
      </div>

      {data.length === 0 ? (
        <div className="mt-4 flex h-[428px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center dark:border-slate-700 dark:bg-slate-800/30">
          <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-white text-slate-300 shadow-sm dark:bg-slate-800 dark:text-slate-600">
            <span className="text-xl">—</span>
          </span>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {t('donut.noExpenses')}
          </p>
          <p className="mt-1 max-w-[220px] text-[11.5px] leading-relaxed text-slate-400 dark:text-slate-500">
            {t('donut.noExpensesDesc')}
          </p>
        </div>
      ) : (
        <>
          <div className="relative mx-auto mt-1 h-[214px] w-full max-w-[330px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="total"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={94}
                  paddingAngle={2}
                  cornerRadius={4}
                  stroke="none"
                  animationDuration={650}
                  animationEasing="ease-out"
                  onMouseEnter={(_, index) => setHovered(data[index]?.id ?? null)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={(_, index) => {
                    const category = data[index];
                    if (category) handleSelect(category.id);
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.color}
                      fillOpacity={focused ? (entry.id === focused ? 1 : 0.22) : 1}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="max-w-[120px] truncate text-[10.5px] font-semibold text-slate-400 dark:text-slate-500">
                {focusedCategory ? focusedCategory.label : t('donut.total')}
              </p>
              <p className="tabular mt-1 text-[22px] font-semibold leading-none tracking-[-0.04em] text-slate-900 dark:text-white">
                {money(focusedCategory ? focusedCategory.total : analytics.totalSpent)}
              </p>
              <p className="mt-1.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                {focusedCategory
                  ? t('donut.share', { percent: percent(focusedCategory.share) })
                  : tCount('operations', analytics.transactionCount)}
              </p>
            </div>
          </div>

          <div className="mt-1 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            {data.map((category) => {
              const selected = activeCategory === category.id;
              const dimmed = focused !== null && focused !== category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelect(category.id)}
                  onMouseEnter={() => setHovered(category.id)}
                  onMouseLeave={() => setHovered(null)}
                  className={`group flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-all duration-200 active:scale-[0.98] ${
                    selected
                      ? 'bg-slate-50 ring-1 ring-slate-200/80 dark:bg-slate-800/80 dark:ring-slate-700'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
                  aria-pressed={selected}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-1.5">
                      <span className="truncate text-[11px] font-semibold text-slate-600 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white">
                        {category.label}
                      </span>
                      <span className="tabular shrink-0 text-[10.5px] font-semibold text-slate-700 dark:text-slate-200">
                        {money(category.total)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[9.5px] font-medium text-slate-400 dark:text-slate-500">
                      {t('donut.share', { percent: percent(category.share) })}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-[10.5px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
            <span className="truncate">
              {t('donut.top')} ·{' '}
              <span className="font-medium text-slate-600 dark:text-slate-300">
                {topCategory ? t(CATEGORIES[topCategory.id].labelKey) : '—'}
              </span>
            </span>
            <span className="tabular shrink-0 font-semibold text-slate-500 dark:text-slate-400">
              {topCategory ? percent(topCategory.share) : '0%'}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
