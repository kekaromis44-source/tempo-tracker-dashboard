import { useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  Search,
  SearchX,
  Trash2,
  X,
} from 'lucide-react';
import { ACCOUNTS, CATEGORIES, getMerchantVisual } from '../config';
import type { AccountFilter } from '../lib/finance';
import type { AccountId, CategoryId, Transaction } from '../types';
import { usePreferences } from '../lib/i18n';

interface TransactionsFeedProps {
  transactions: Transaction[];
  account: AccountFilter;
  search: string;
  activeCategory: CategoryId | null;
  highlightedId: string | null;
  onSearchChange: (value: string) => void;
  onCategoryClear: () => void;
  onAccountReset: () => void;
  onResetFilters: () => void;
  onDelete: (transaction: Transaction) => void;
}

const PAGE_SIZE = 8;

function CategoryBadge({ categoryId }: { categoryId: CategoryId }) {
  const { t } = usePreferences();
  const category = CATEGORIES[categoryId];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${category.badgeBg} ${category.badgeText} ${category.badgeBorder}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: category.color }}
      />
      {t(category.labelKey)}
    </span>
  );
}

function AccountInline({ accountId }: { accountId: AccountId }) {
  const { t } = usePreferences();
  const account = ACCOUNTS[accountId];
  const Icon = account.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
      <Icon size={13} strokeWidth={1.8} className="text-slate-400 dark:text-slate-500" />
      {t(account.shortKey)}
    </span>
  );
}

export function TransactionsFeed({
  transactions,
  account,
  search,
  activeCategory,
  highlightedId,
  onSearchChange,
  onCategoryClear,
  onAccountReset,
  onResetFilters,
  onDelete,
}: TransactionsFeedProps) {
  const { t, tCount, money, shortDate } = usePreferences();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const categoryMatch = !activeCategory || transaction.category === activeCategory;
      const categoryLabel = t(CATEGORIES[transaction.category].labelKey).toLowerCase();
      const accountLabel = t(ACCOUNTS[transaction.account].labelKey).toLowerCase();
      const queryMatch =
        !query ||
        transaction.merchant.toLowerCase().includes(query) ||
        transaction.note.toLowerCase().includes(query) ||
        categoryLabel.includes(query) ||
        accountLabel.includes(query);
      return categoryMatch && queryMatch;
    });
  }, [activeCategory, search, t, transactions]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, search, account]);

  const visible = filtered.slice(0, visibleCount);
  const hasFilters = Boolean(search.trim() || activeCategory || account !== 'all');
  const remaining = Math.max(0, filtered.length - visible.length);

  return (
    <section className="surface overflow-hidden" aria-labelledby="transactions-title">
      <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="transactions-title"
                className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white"
              >
                {t('transactions.title')}
              </h2>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {filtered.length}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-slate-400 dark:text-slate-500">
              {activeCategory || search.trim()
                ? `${tCount('operations', filtered.length)} ${t('transactions.byFilters')}`
                : `${tCount('operations', transactions.length)} ${t('transactions.forPeriod')}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1 lg:w-[300px] lg:flex-none">
              <Search
                size={15}
                strokeWidth={2}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={t('transactions.searchPlaceholder')}
                aria-label={t('transactions.searchAria')}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-8 text-[12px] text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-indigo-400 dark:focus:bg-slate-900 dark:focus:ring-indigo-500/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={t('transactions.clearSearch')}
                  className="absolute right-2 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition-all duration-200 hover:bg-slate-200 hover:text-slate-700 active:scale-90 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  <X size={12} strokeWidth={2.4} />
                </button>
              )}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="pressable inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <RotateCcw size={12} strokeWidth={2.2} />
                {t('transactions.reset')}
              </button>
            )}
          </div>
        </div>

        {(activeCategory || account !== 'all') && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {activeCategory && (
              <button
                type="button"
                onClick={onCategoryClear}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-semibold transition-all duration-200 hover:brightness-95 active:scale-95 ${CATEGORIES[activeCategory].badgeBg} ${CATEGORIES[activeCategory].badgeText} ${CATEGORIES[activeCategory].badgeBorder}`}
              >
                {t(CATEGORIES[activeCategory].labelKey)}
                <X size={11} strokeWidth={2.5} />
              </button>
            )}
            {account !== 'all' && (
              <button
                type="button"
                onClick={onAccountReset}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600 transition-all duration-200 hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {t(ACCOUNTS[account].labelKey)}
                <X size={11} strokeWidth={2.5} />
              </button>
            )}
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
          <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <SearchX size={21} strokeWidth={1.8} />
          </span>
          <p className="text-[14px] font-semibold text-slate-800 dark:text-slate-100">
            {t('transactions.nothingFound')}
          </p>
          <p className="mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-slate-400 dark:text-slate-500">
            {t('transactions.nothingFoundDesc')}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="pressable mt-4 inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-[11px] font-semibold text-white transition-all duration-200 hover:bg-slate-800 active:scale-95 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              <RotateCcw size={12} strokeWidth={2.2} />
              {t('transactions.resetFilters')}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden lg:block">
            <table className="w-full table-fixed border-collapse">
              <colgroup>
                <col />
                <col className="w-[150px]" />
                <col className="w-[135px]" />
                <col className="w-[92px]" />
                <col className="w-[110px]" />
                <col className="w-[44px]" />
              </colgroup>
              <thead>
                <tr className="border-b border-slate-100 text-left dark:border-slate-800">
                  <th className="py-2.5 pl-6 pr-3 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                    {t('transactions.merchant')}
                  </th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                    {t('transactions.category')}
                  </th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                    {t('transactions.account')}
                  </th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                    {t('transactions.date')}
                  </th>
                  <th className="px-3 py-2.5 text-right text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                    {t('transactions.amount')}
                  </th>
                  <th className="py-2.5 pr-5">
                    <span className="sr-only">{t('transactions.actions')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((transaction) => {
                  const visual = getMerchantVisual(transaction.merchant, transaction.category);
                  const Icon = visual.icon;
                  const highlighted = transaction.id === highlightedId;

                  return (
                    <tr
                      key={transaction.id}
                      data-testid="transaction-row"
                      className={`group border-b border-slate-100/80 transition-colors last:border-b-0 dark:border-slate-800/80 ${
                        highlighted
                          ? 'animate-row-in bg-indigo-50/60 dark:bg-indigo-500/10'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="min-w-0 py-2.5 pl-6 pr-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`icon-tile h-9 w-9 ${visual.iconBg} ${visual.iconText}`}
                          >
                            <Icon size={16} strokeWidth={1.9} />
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                              <span className="truncate">{transaction.merchant}</span>
                              {transaction.oneOff && (
                                <span className="shrink-0 rounded bg-slate-100 px-1 py-0.5 text-[8.5px] font-semibold text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                  {t('transactions.oneOff')}
                                </span>
                              )}
                              {highlighted && (
                                <span className="shrink-0 rounded bg-indigo-100 px-1 py-0.5 text-[8.5px] font-semibold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                                  {t('transactions.new')}
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-slate-400 dark:text-slate-500">
                              {transaction.note}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <CategoryBadge categoryId={transaction.category} />
                      </td>
                      <td className="px-3 py-2.5">
                        <AccountInline accountId={transaction.account} />
                      </td>
                      <td className="px-3 py-2.5 text-[10.5px] font-medium text-slate-400 dark:text-slate-500">
                        {shortDate(transaction.date)}
                      </td>
                      <td className="tabular px-3 py-2.5 text-right text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                        −{money(transaction.amount)}
                      </td>
                      <td className="py-2.5 pr-5 text-right">
                        <button
                          type="button"
                          onClick={() => onDelete(transaction)}
                          aria-label={t('transactions.deleteAria', {
                            merchant: transaction.merchant,
                          })}
                          title={t('transactions.deleteTitle')}
                          className="grid h-7 w-7 place-items-center rounded-md text-slate-300 opacity-0 transition-all duration-200 hover:bg-rose-50 hover:text-rose-500 focus-visible:opacity-100 active:scale-90 group-hover:opacity-100 dark:text-slate-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                        >
                          <Trash2 size={14} strokeWidth={1.9} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="lg:hidden">
            {visible.map((transaction) => {
              const visual = getMerchantVisual(transaction.merchant, transaction.category);
              const Icon = visual.icon;
              const highlighted = transaction.id === highlightedId;

              return (
                <div
                  key={transaction.id}
                  data-testid="transaction-card"
                  className={`border-b border-slate-100 px-4 py-3.5 last:border-b-0 dark:border-slate-800 ${
                    highlighted ? 'animate-row-in bg-indigo-50/60 dark:bg-indigo-500/10' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`icon-tile mt-0.5 h-9 w-9 ${visual.iconBg} ${visual.iconText}`}
                    >
                      <Icon size={16} strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                            {transaction.merchant}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-slate-400 dark:text-slate-500">
                            {transaction.note}
                          </p>
                        </div>
                        <p className="tabular shrink-0 text-[12px] font-semibold text-slate-800 dark:text-slate-100">
                          −{money(transaction.amount)}
                        </p>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <CategoryBadge categoryId={transaction.category} />
                        <AccountInline accountId={transaction.account} />
                        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          {shortDate(transaction.date)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDelete(transaction)}
                          aria-label={t('transactions.deleteAria', {
                            merchant: transaction.merchant,
                          })}
                          className="ml-auto grid h-7 w-7 place-items-center rounded-md text-slate-300 transition-all duration-200 hover:bg-rose-50 hover:text-rose-500 active:scale-90 dark:text-slate-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                        >
                          <Trash2 size={14} strokeWidth={1.9} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800 sm:px-6">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              {t('transactions.shown', { visible: visible.length, total: filtered.length })}
            </p>
            {remaining > 0 ? (
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[10.5px] font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {t('transactions.showMore', { count: Math.min(PAGE_SIZE, remaining) })}
              </button>
            ) : (
              <span className="text-[10px] text-slate-300 dark:text-slate-600">
                {t('transactions.end')}
              </span>
            )}
          </div>
        </>
      )}
    </section>
  );
}
