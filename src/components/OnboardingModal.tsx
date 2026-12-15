import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Eraser,
  Moon,
  Sparkles,
  Sun,
  UserRound,
} from 'lucide-react';
import type { CurrencyCode, DataMode, OnboardingInput } from '../types';
import { CURRENCIES, CURRENCY_ORDER } from '../lib/format';
import { usePreferences } from '../lib/i18n';
import type { TranslationKey } from '../lib/i18n';
import { LogoMark } from './Logo';

interface OnboardingModalProps {
  onComplete: (input: OnboardingInput) => void;
}

const LANGUAGES = [
  { code: 'en', labelKey: 'language.en' },
  { code: 'ru', labelKey: 'language.ru' },
  { code: 'ua', labelKey: 'language.ua' },
] as const;

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const { t, language, setLanguage, theme, setTheme } = usePreferences();
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [budget, setBudget] = useState('3500');
  const [dataMode, setDataMode] = useState<DataMode>('demo');
  const [errors, setErrors] = useState<{ name?: TranslationKey; budget?: TranslationKey }>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const currencyMeta = CURRENCIES[currency];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      nameRef.current?.focus({ preventScroll: true });
    }, 180);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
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
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const numericBudget = Number.parseFloat(budget.replace(',', '.'));
    const nextErrors: { name?: TranslationKey; budget?: TranslationKey } = {};

    if (!trimmedName) nextErrors.name = 'onboarding.nameError';
    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
      nextErrors.budget = 'onboarding.budgetError';
    }

    if (nextErrors.name || nextErrors.budget) {
      setErrors(nextErrors);
      return;
    }

    onComplete({
      name: trimmedName,
      currency,
      monthlyBudget: Math.round(numericBudget * 100) / 100,
      dataMode,
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-center overflow-y-auto bg-slate-950/45 p-3 backdrop-blur-md animate-overlay-in sm:p-6 dark:bg-black/65">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        aria-describedby="onboarding-description"
        className="relative my-auto flex max-h-[calc(100dvh-24px)] w-full max-w-[560px] flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/95 shadow-[0_40px_120px_-40px_rgba(15,23,42,0.55)] animate-modal-in dark:border-slate-700/80 dark:bg-[#18181B] sm:max-h-[calc(100dvh-48px)]"
      >
        <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />

        <div className="relative flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-7 sm:py-5">
          <div className="flex items-center gap-3">
            <LogoMark className="h-10 w-10 rounded-xl" />
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-indigo-500 dark:text-indigo-400">
                {t('onboarding.step')}
              </p>
              <p className="mt-0.5 text-[13px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-white">
                tempo<span className="text-indigo-500 dark:text-indigo-400">.</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div
              className="relative inline-flex h-9 items-center rounded-xl bg-slate-100/90 p-0.5 dark:bg-slate-800/80"
              role="group"
              aria-label={t('onboarding.languageLabel')}
            >
              {LANGUAGES.map((item) => {
                const active = item.code === language;
                return (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={active}
                    title={t(item.labelKey)}
                    onClick={() => setLanguage(item.code)}
                    className={`grid h-7 w-7 place-items-center rounded-[9px] text-[9.5px] font-bold uppercase transition-all duration-200 ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.code}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={
                theme === 'dark' ? t('header.themeToLight') : t('header.themeToDark')
              }
              title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
              className="pressable grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-slate-300 hover:text-slate-800 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
            >
              {theme === 'dark' ? (
                <Sun size={15} strokeWidth={2} />
              ) : (
                <Moon size={15} strokeWidth={2} />
              )}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            <h1
              id="onboarding-title"
              className="text-[24px] font-[750] leading-[1.1] tracking-[-0.045em] text-slate-900 dark:text-white sm:text-[28px]"
            >
              {t('onboarding.title')}
            </h1>
            <p
              id="onboarding-description"
              className="mt-2 max-w-[420px] text-[12px] leading-relaxed text-slate-500 dark:text-slate-400"
            >
              {t('onboarding.subtitle')}
            </p>

            <div className="mt-5">
              <label
                htmlFor="onboarding-name"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                <UserRound size={12} strokeWidth={2} className="text-slate-400 dark:text-slate-500" />
                {t('onboarding.nameLabel')}
              </label>
              <input
                ref={nameRef}
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
                }}
                placeholder={t('onboarding.namePlaceholder')}
                autoComplete="given-name"
                maxLength={48}
                aria-required="true"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'onboarding-name-error' : undefined}
                className={`input-base h-11 ${
                  errors.name
                    ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-500/60'
                    : ''
                }`}
              />
              {errors.name && (
                <p
                  id="onboarding-name-error"
                  className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-300"
                >
                  <AlertCircle size={11} /> {t(errors.name)}
                </p>
              )}
            </div>

            <div className="mt-4">
              <span className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {t('onboarding.currencyLabel')}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {CURRENCY_ORDER.map((code) => {
                  const meta = CURRENCIES[code];
                  const active = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCurrency(code)}
                      className={`pressable flex h-11 items-center justify-center gap-1.5 rounded-xl border text-[11.5px] font-semibold transition-all duration-200 ${
                        active
                          ? 'border-indigo-400 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/10 dark:border-indigo-400/60 dark:bg-indigo-500/10 dark:text-indigo-200 dark:ring-indigo-400/20'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="text-[13px]">{meta.symbol}</span>
                      <span>{meta.code}</span>
                      {active && <Check size={12} strokeWidth={2.6} className="text-indigo-500" />}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
                {t('onboarding.currencyHint')}
              </p>
            </div>

            <div className="mt-4">
              <label
                htmlFor="onboarding-budget"
                className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                {t('onboarding.budgetLabel')}
              </label>
              <div className="relative">
                {currencyMeta.position === 'prefix' && (
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-slate-400 dark:text-slate-500">
                    {currencyMeta.symbol}
                  </span>
                )}
                <input
                  id="onboarding-budget"
                  type="text"
                  inputMode="decimal"
                  value={budget}
                  onChange={(event) => {
                    setBudget(event.target.value.replace(/[^\d.,]/g, ''));
                    if (errors.budget) {
                      setErrors((current) => ({ ...current, budget: undefined }));
                    }
                  }}
                  aria-required="true"
                  aria-invalid={Boolean(errors.budget)}
                  aria-describedby={errors.budget ? 'onboarding-budget-error' : undefined}
                  className={`tabular input-base h-11 text-[14px] font-semibold ${
                    currencyMeta.position === 'prefix' ? 'pl-8' : 'pr-10'
                  } ${
                    errors.budget
                      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-500/60'
                      : ''
                  }`}
                />
                {currencyMeta.position === 'suffix' && (
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-slate-400 dark:text-slate-500">
                    {currencyMeta.symbol}
                  </span>
                )}
              </div>
              {errors.budget ? (
                <p
                  id="onboarding-budget-error"
                  className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-300"
                >
                  <AlertCircle size={11} /> {t(errors.budget)}
                </p>
              ) : (
                <p className="mt-1.5 text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
                  {t('onboarding.budgetHint')}
                </p>
              )}
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t('onboarding.dataLabel')}
                </span>
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-indigo-500 dark:bg-indigo-500/10 dark:text-indigo-300">
                  {t('onboarding.recommended')}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={dataMode === 'demo'}
                  onClick={() => setDataMode('demo')}
                  className={`relative flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.98] ${
                    dataMode === 'demo'
                      ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-500/10 dark:border-indigo-400/60 dark:bg-indigo-500/10 dark:ring-indigo-400/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'
                  }`}
                >
                  <span className="icon-tile h-8 w-8 bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                    <Sparkles size={15} strokeWidth={2} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11.5px] font-semibold text-slate-800 dark:text-slate-100">
                      {t('onboarding.demoTitle')}
                    </span>
                    <span className="mt-0.5 block text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
                      {t('onboarding.demoDesc')}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={dataMode === 'empty'}
                  onClick={() => setDataMode('empty')}
                  className={`relative flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.98] ${
                    dataMode === 'empty'
                      ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-500/10 dark:border-indigo-400/60 dark:bg-indigo-500/10 dark:ring-indigo-400/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'
                  }`}
                >
                  <span className="icon-tile h-8 w-8 bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    <Eraser size={15} strokeWidth={2} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11.5px] font-semibold text-slate-800 dark:text-slate-100">
                      {t('onboarding.emptyTitle')}
                    </span>
                    <span className="mt-0.5 block text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
                      {t('onboarding.emptyDesc')}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative shrink-0 border-t border-slate-100 bg-white/80 px-5 py-4 backdrop-blur dark:border-slate-800 dark:bg-[#18181B]/90 sm:px-7">
            <button
              type="submit"
              className="pressable flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-[12.5px] font-semibold text-white shadow-button transition-all duration-200 hover:bg-indigo-700 hover:shadow-[0_14px_30px_-12px_rgba(79,70,229,0.8)] active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {t('onboarding.submit')}
            </button>
            <p className="mt-2.5 text-center text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
              {t('onboarding.localNote')}
            </p>
            <p className="mt-0.5 text-center text-[9.5px] font-medium text-indigo-500/80 dark:text-indigo-300/80">
              {t('onboarding.tip')}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
