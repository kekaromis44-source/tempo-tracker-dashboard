import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, Check, Plus, Repeat2, X } from 'lucide-react';
import {
  endOfDay,
  format,
  parseISO,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ACCOUNTS, ACCOUNT_ORDER, CATEGORIES, CATEGORY_ORDER } from '../config';
import type { AccountId, CategoryId, ExpenseDraft } from '../types';
import { usePreferences } from '../lib/i18n';
import type { TranslationKey } from '../lib/i18n';

interface AddExpenseModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: ExpenseDraft) => void;
  today: Date;
}

interface FormErrors {
  merchant?: TranslationKey;
  amount?: TranslationKey;
  date?: TranslationKey;
}

export function AddExpenseModal({ open, onClose, onSubmit, today }: AddExpenseModalProps) {
  const { t, currencyMeta } = usePreferences();
  const dialogRef = useRef<HTMLDivElement>(null);
  const merchantRef = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const todayIso = format(today, 'yyyy-MM-dd');
  const earliestIso = format(startOfMonth(subMonths(today, 2)), 'yyyy-MM-dd');
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryId>('food');
  const [account, setAccount] = useState<AccountId>('debit');
  const [date, setDate] = useState(todayIso);
  const [note, setNote] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!open) return;

    previousFocus.current = document.activeElement as HTMLElement | null;
    setMerchant('');
    setAmount('');
    setCategory('food');
    setAccount('debit');
    setDate(todayIso);
    setNote('');
    setRecurring(false);
    setErrors({});

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => merchantRef.current?.focus(), 80);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus.current?.focus();
    };
  }, [open, todayIso]);

  if (!open) return null;

  const handleAmountChange = (value: string) => {
    const sanitized = value
      .replace(/[^\d.,]/g, '')
      .replace(',', '.')
      .replace(/(\..*)\./g, '$1');
    setAmount(sanitized);
    if (errors.amount) setErrors((current) => ({ ...current, amount: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const numericAmount = Number.parseFloat(amount);
    const trimmedMerchant = merchant.trim();

    if (!trimmedMerchant) nextErrors.merchant = 'addExpense.merchantError';
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'addExpense.amountError';
    }
    if (!date) {
      nextErrors.date = 'addExpense.dateError';
    } else if (parseISO(date) > endOfDay(today)) {
      nextErrors.date = 'addExpense.futureError';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      merchant: trimmedMerchant,
      amount: Math.round(numericAmount * 100) / 100,
      category,
      account,
      date,
      note: note.trim() || t('addExpense.defaultNote'),
      recurring,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-slate-950/40 p-3 backdrop-blur-sm animate-overlay-in sm:items-center sm:p-6 dark:bg-black/70"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-expense-title"
        aria-describedby="add-expense-description"
        className="my-auto flex max-h-[calc(100dvh-24px)] w-full max-w-[580px] animate-modal-in flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop dark:border-slate-700 dark:bg-[#18181B] sm:max-h-[calc(100dvh-48px)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6 sm:py-5">
          <div>
            <h2
              id="add-expense-title"
              className="text-[17px] font-semibold tracking-[-0.03em] text-slate-900 dark:text-white"
            >
              {t('addExpense.title')}
            </h2>
            <p
              id="add-expense-description"
              className="mt-1 text-[11.5px] text-slate-400 dark:text-slate-500"
            >
              {t('addExpense.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('addExpense.close')}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700 active:scale-90 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={17} strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-[1.3fr_0.7fr]">
              <div>
                <label
                  htmlFor="expense-merchant"
                  className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t('addExpense.merchant')}
                </label>
                <input
                  ref={merchantRef}
                  id="expense-merchant"
                  type="text"
                  value={merchant}
                  onChange={(event) => {
                    setMerchant(event.target.value);
                    if (errors.merchant) {
                      setErrors((current) => ({ ...current, merchant: undefined }));
                    }
                  }}
                  placeholder={t('addExpense.merchantPlaceholder')}
                  autoComplete="off"
                  maxLength={60}
                  aria-required="true"
                  aria-invalid={Boolean(errors.merchant)}
                  aria-describedby={errors.merchant ? 'merchant-error' : undefined}
                  className={`input-base h-10 ${
                    errors.merchant
                      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-500/60'
                      : ''
                  }`}
                />
                {errors.merchant && (
                  <p
                    id="merchant-error"
                    className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-300"
                  >
                    <AlertCircle size={11} /> {t(errors.merchant)}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="expense-amount"
                  className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t('addExpense.amount')}
                </label>
                <div className="relative">
                  {currencyMeta.position === 'prefix' && (
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-slate-400 dark:text-slate-500">
                      {currencyMeta.symbol}
                    </span>
                  )}
                  <input
                    id="expense-amount"
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(event) => handleAmountChange(event.target.value)}
                    placeholder={t('addExpense.amountPlaceholder')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.amount)}
                    aria-describedby={errors.amount ? 'amount-error' : undefined}
                    className={`tabular input-base h-10 text-[15px] font-semibold ${
                      currencyMeta.position === 'prefix' ? 'pl-7' : 'pr-9'
                    } ${
                      errors.amount
                        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-500/60'
                        : ''
                    }`}
                  />
                  {currencyMeta.position === 'suffix' && (
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-slate-400 dark:text-slate-500">
                      {currencyMeta.symbol}
                    </span>
                  )}
                </div>
                {errors.amount && (
                  <p
                    id="amount-error"
                    className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-300"
                  >
                    <AlertCircle size={11} /> {t(errors.amount)}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t('addExpense.category')}
                </span>
                <span className="text-[9.5px] text-slate-400 dark:text-slate-500">
                  {t('common.required')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CATEGORY_ORDER.map((categoryId) => {
                  const meta = CATEGORIES[categoryId];
                  const Icon = meta.icon;
                  const selected = category === categoryId;
                  return (
                    <button
                      key={categoryId}
                      type="button"
                      onClick={() => setCategory(categoryId)}
                      aria-pressed={selected}
                      className={`relative flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition-all duration-200 active:scale-[0.97] ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/10 dark:border-indigo-400/60 dark:bg-indigo-500/10 dark:ring-indigo-400/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`icon-tile h-6 w-6 rounded-lg ${meta.softBg} ${meta.softText}`}
                      >
                        <Icon size={13} strokeWidth={2} />
                      </span>
                      <span className="text-[10px] font-semibold leading-tight text-slate-700 dark:text-slate-200">
                        {t(meta.labelKey)}
                      </span>
                      {selected && (
                        <span className="absolute right-1.5 top-1.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-indigo-600 text-white dark:bg-indigo-500">
                          <Check size={9} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-[1.4fr_0.6fr]">
              <div>
                <span className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t('addExpense.account')}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {ACCOUNT_ORDER.map((accountId) => {
                    const meta = ACCOUNTS[accountId];
                    const Icon = meta.icon;
                    const selected = account === accountId;
                    return (
                      <button
                        key={accountId}
                        type="button"
                        onClick={() => setAccount(accountId)}
                        aria-pressed={selected}
                        className={`flex h-10 items-center justify-center gap-1.5 rounded-lg border px-1 text-[10.5px] font-semibold transition-all duration-200 active:scale-95 ${
                          selected
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-400/50 dark:bg-indigo-500/10 dark:text-indigo-200'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                        }`}
                      >
                        <Icon size={13} strokeWidth={1.9} />
                        <span className="truncate">{t(meta.shortKey)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="expense-date"
                  className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t('addExpense.date')}
                </label>
                <input
                  id="expense-date"
                  type="date"
                  value={date}
                  max={todayIso}
                  min={earliestIso}
                  onChange={(event) => {
                    setDate(event.target.value);
                    if (errors.date) setErrors((current) => ({ ...current, date: undefined }));
                  }}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'date-error' : undefined}
                  className={`input-base h-10 text-[11.5px] ${
                    errors.date
                      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-500/60'
                      : ''
                  }`}
                />
                {errors.date && (
                  <p
                    id="date-error"
                    className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-300"
                  >
                    <AlertCircle size={11} /> {t(errors.date)}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="expense-note"
                className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                {t('addExpense.note')}{' '}
                <span className="font-normal text-slate-400 dark:text-slate-500">
                  — {t('common.optional')}
                </span>
              </label>
              <input
                id="expense-note"
                type="text"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={t('addExpense.notePlaceholder')}
                maxLength={80}
                className="input-base h-10"
              />
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={recurring}
              onClick={() => setRecurring((current) => !current)}
              className={`mt-5 flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.99] ${
                recurring
                  ? 'border-violet-200 bg-violet-50/60 dark:border-violet-500/30 dark:bg-violet-500/10'
                  : 'border-slate-200 bg-slate-50/40 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600'
              }`}
            >
              <span
                className={`icon-tile h-8 w-8 ${
                  recurring
                    ? 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300'
                    : 'bg-white text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                <Repeat2 size={15} strokeWidth={1.9} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                  {t('addExpense.recurring')}
                </span>
                <span className="mt-0.5 block text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                  {t('addExpense.recurringDesc')}
                </span>
              </span>
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
                  recurring ? 'bg-violet-600 dark:bg-violet-500' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    recurring ? 'translate-x-[18px]' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#18181B] sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="pressable inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[11.5px] font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              {t('addExpense.cancel')}
            </button>
            <button
              type="submit"
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-[11.5px] font-semibold text-white shadow-button transition-all duration-200 hover:bg-indigo-700 hover:shadow-[0_10px_24px_-10px_rgba(79,70,229,0.75)] active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Plus size={14} strokeWidth={2.4} />
              {t('addExpense.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
