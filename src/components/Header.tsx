import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Layers,
  Moon,
  Plus,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { ACCOUNTS, ACCOUNT_ORDER, PERIODS } from '../config';
import type {
  CurrencyCode,
  Language,
  PeriodId,
  Profile,
  ProfileInput,
} from '../types';
import type { AccountFilter } from '../lib/finance';
import { CURRENCIES, CURRENCY_ORDER } from '../lib/format';
import { usePreferences } from '../lib/i18n';
import type { TranslationKey } from '../lib/i18n';
import { Wordmark } from './Logo';

interface PeriodSwitcherProps {
  value: PeriodId;
  onChange: (period: PeriodId) => void;
  fullWidth?: boolean;
}

export function PeriodSwitcher({ value, onChange, fullWidth = false }: PeriodSwitcherProps) {
  const { t } = usePreferences();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ x: 0, width: 0 });

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    let cancelled = false;

    const measure = () => {
      if (cancelled) return;
      const active = wrap.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
      if (!active) return;
      const activeRect = active.getBoundingClientRect();
      const wrapRect = wrap.getBoundingClientRect();
      setThumb({ x: activeRect.left - wrapRect.left, width: activeRect.width });
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    void document.fonts?.ready.then(measure);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [value]);

  return (
    <div
      ref={wrapRef}
      className={`relative inline-flex items-center rounded-xl bg-slate-100/90 p-1 dark:bg-slate-800/80 ${
        fullWidth ? 'w-full' : ''
      }`}
      role="group"
      aria-label={t('header.periodAria')}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0.5 left-0 top-0.5 rounded-[9px] bg-blue-600 shadow-button transition-[transform,width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-indigo-500"
        style={{
          width: thumb.width,
          transform: `translateX(${thumb.x}px)`,
        }}
      />

      {PERIODS.map((period) => {
        const active = value === period.id;
        return (
          <button
            key={period.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(period.id)}
            className={`relative z-10 flex-1 whitespace-nowrap rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors duration-200 ${
              active
                ? 'text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <span className="hidden sm:inline">{t(period.labelKey)}</span>
            <span className="sm:hidden">{t(period.compactKey)}</span>
          </button>
        );
      })}
    </div>
  );
}

interface AccountMenuProps {
  value: AccountFilter;
  onChange: (account: AccountFilter) => void;
  compact?: boolean;
}

export function AccountMenu({ value, onChange, compact = false }: AccountMenuProps) {
  const { t } = usePreferences();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = value === 'all' ? null : ACCOUNTS[value];
  const SelectedIcon = selected?.icon ?? Layers;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const choose = (next: AccountFilter) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={compact ? t('header.accountAria') : undefined}
        className={
          compact
            ? 'pressable grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800'
            : 'pressable flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50/60 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/80'
        }
      >
        <span
          className={`icon-tile h-6 w-6 ${
            selected
              ? `${selected.iconBg} ${selected.iconText}`
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          <SelectedIcon size={14} strokeWidth={2} />
        </span>
        {!compact && (
          <>
            <span className="max-w-[96px] truncate">
              {selected ? (
                <>
                  <span className="hidden sm:inline">{t(selected.labelKey)}</span>
                  <span className="sm:hidden">{t(selected.shortKey)}</span>
                </>
              ) : (
                t('header.allAccounts')
              )}
            </span>
            <ChevronDown
              size={14}
              strokeWidth={2.2}
              className={`ml-0.5 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
                open ? 'rotate-180' : ''
              }`}
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-[264px] max-w-[calc(100vw-2rem)] origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-pop dark:border-slate-700 dark:bg-slate-900"
        >
          <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            {t('header.showOperations')}
          </p>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={value === 'all'}
            onClick={() => choose('all')}
            className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-all duration-200 ${
              value === 'all'
                ? 'bg-slate-50 dark:bg-slate-800'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
            }`}
          >
            <span className="icon-tile h-8 w-8 bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <Layers size={16} strokeWidth={1.9} />
            </span>
            <span className="flex-1">
              <span className="block text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                {t('header.allAccounts')}
              </span>
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                {t('account.all.detail')}
              </span>
            </span>
            {value === 'all' && (
              <Check size={16} className="text-indigo-600 dark:text-indigo-400" />
            )}
          </button>

          <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />

          {ACCOUNT_ORDER.map((accountId) => {
            const account = ACCOUNTS[accountId];
            const Icon = account.icon;
            const active = value === accountId;
            return (
              <button
                key={accountId}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(accountId)}
                className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-all duration-200 ${
                  active
                    ? 'bg-indigo-50/60 dark:bg-indigo-500/10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className={`icon-tile h-8 w-8 ${account.iconBg} ${account.iconText}`}>
                  <Icon size={16} strokeWidth={1.9} />
                </span>
                <span className="flex-1">
                  <span className="block text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                    {t(account.labelKey)}
                  </span>
                  <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                    {t(account.detailKey)}
                  </span>
                </span>
                {active && <Check size={16} className="text-indigo-600 dark:text-indigo-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const LANGUAGES: Language[] = ['en', 'ru', 'ua'];

const LANGUAGE_LABEL_KEYS: Record<Language, TranslationKey> = {
  en: 'language.en',
  ru: 'language.ru',
  ua: 'language.ua',
};

function LanguageSwitcher() {
  const { language, setLanguage, t } = usePreferences();
  const activeIndex = Math.max(0, LANGUAGES.indexOf(language));

  return (
    <div
      className="relative inline-flex h-10 items-center rounded-xl bg-slate-100/90 p-0.5 dark:bg-slate-800/80"
      role="group"
      aria-label={t('header.languageAria')}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 rounded-[9px] bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-slate-700"
        style={{
          width: 'calc((100% - 0.25rem) / 3)',
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {LANGUAGES.map((code) => {
        const active = code === language;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            title={t(LANGUAGE_LABEL_KEYS[code])}
            onClick={() => setLanguage(code)}
            className={`relative z-10 grid h-8 w-7 place-items-center rounded-[9px] text-[10px] font-bold uppercase transition-colors duration-200 ${
              active
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}

function ThemeToggle() {
  const { theme, setTheme, t } = usePreferences();
  const isDark = theme === 'dark';
  const label = isDark ? t('header.themeToLight') : t('header.themeToDark');

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className="pressable grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      <span key={theme} className="animate-scale-in">
        {isDark ? <Sun size={16} strokeWidth={2} /> : <Moon size={16} strokeWidth={2} />}
      </span>
    </button>
  );
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
}

function currencyInputClasses(currency: CurrencyCode): string {
  return CURRENCIES[currency].position === 'prefix' ? 'pl-7' : 'pr-9';
}

interface ProfileMenuProps {
  profile: Profile;
  onSave: (input: ProfileInput) => void;
  onReset: () => void;
}

function ProfileMenu({ profile, onSave, onReset }: ProfileMenuProps) {
  const { t } = usePreferences();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [budget, setBudget] = useState(String(profile.monthlyBudget));
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [errors, setErrors] = useState<{ name?: TranslationKey; budget?: TranslationKey }>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const currencyMeta = CURRENCIES[currency];

  useEffect(() => {
    if (!open) return;
    setName(profile.name);
    setBudget(String(profile.monthlyBudget));
    setCurrency(profile.currency);
    setErrors({});
    setConfirmReset(false);

    const focusTimer = window.setTimeout(() => nameRef.current?.focus(), 80);

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, profile]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const numericBudget = Number.parseFloat(budget.replace(',', '.'));
    const nextErrors: { name?: TranslationKey; budget?: TranslationKey } = {};

    if (!trimmedName) nextErrors.name = 'profile.nameError';
    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
      nextErrors.budget = 'profile.budgetError';
    }

    if (nextErrors.name || nextErrors.budget) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: trimmedName,
      currency,
      monthlyBudget: Math.round(numericBudget * 100) / 100,
    });
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('profile.openAria')}
        className="pressable flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-1.5 pr-2 text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50/60 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/80"
      >
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-[10px] font-bold text-white shadow-button">
          {initialsFor(profile.name)}
        </span>
        <span className="hidden max-w-[110px] truncate text-[12px] font-semibold xl:block">
          {profile.name}
        </span>
        <ChevronDown
          size={13}
          strokeWidth={2.2}
          className={`hidden text-slate-400 transition-transform duration-200 xl:block dark:text-slate-500 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('profile.menuTitle')}
          className="absolute right-0 z-50 mt-2 max-h-[calc(100dvh-92px)] w-[320px] max-w-[calc(100vw-2rem)] origin-top-right animate-scale-in overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-pop dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 p-4 dark:border-slate-800">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-[13px] font-bold text-white shadow-button">
              {initialsFor(profile.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-slate-900 dark:text-white">
                {profile.name}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                {t('profile.menuHint')}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-4">
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              {t('profile.nameLabel')}
            </label>
            <input
              ref={nameRef}
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
              }}
              maxLength={48}
              className={`input-base h-10 ${errors.name ? 'border-rose-300 dark:border-rose-500/60' : ''}`}
            />
            {errors.name && (
              <p className="mt-1 text-[10px] font-medium text-rose-600 dark:text-rose-300">
                {t(errors.name)}
              </p>
            )}

            <label
              htmlFor="profile-budget"
              className="mb-1.5 mt-3.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              {t('profile.budgetLabel')}
            </label>
            <div className="relative">
              {currencyMeta.position === 'prefix' && (
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-slate-400 dark:text-slate-500">
                  {currencyMeta.symbol}
                </span>
              )}
              <input
                id="profile-budget"
                type="text"
                inputMode="decimal"
                value={budget}
                onChange={(event) => {
                  setBudget(event.target.value.replace(/[^\d.,]/g, ''));
                  if (errors.budget) {
                    setErrors((current) => ({ ...current, budget: undefined }));
                  }
                }}
                className={`input-base h-10 tabular ${currencyInputClasses(currency)} ${
                  errors.budget ? 'border-rose-300 dark:border-rose-500/60' : ''
                }`}
              />
              {currencyMeta.position === 'suffix' && (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-semibold text-slate-400 dark:text-slate-500">
                  {currencyMeta.symbol}
                </span>
              )}
            </div>
            {errors.budget ? (
              <p className="mt-1 text-[10px] font-medium text-rose-600 dark:text-rose-300">
                {t(errors.budget)}
              </p>
            ) : (
              <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
                {t('profile.budgetHint')}
              </p>
            )}

            <span className="mb-1.5 mt-3.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {t('profile.currencyLabel')}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {CURRENCY_ORDER.map((code) => {
                const meta = CURRENCIES[code];
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCurrency(code)}
                    className={`pressable flex h-9 items-center justify-center gap-1 rounded-lg border text-[10.5px] font-semibold transition-all duration-200 ${
                      active
                        ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-200'
                        : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>{meta.code}</span>
                    <span className="text-[11px] opacity-70">{meta.symbol}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              className="pressable mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[11.5px] font-semibold text-white shadow-button transition-all duration-200 hover:bg-indigo-700 hover:shadow-[0_10px_24px_-10px_rgba(79,70,229,0.75)] active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Check size={14} strokeWidth={2.5} />
              {t('profile.save')}
            </button>
          </form>

          <div className="border-t border-slate-100 p-3 dark:border-slate-800">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="pressable flex w-full items-center gap-2 rounded-xl border border-transparent px-2.5 py-2 text-left text-[11px] font-semibold text-rose-600 transition-all duration-200 hover:border-rose-100 hover:bg-rose-50 active:scale-95 dark:text-rose-300 dark:hover:border-rose-500/20 dark:hover:bg-rose-500/10"
              >
                <RotateCcw size={14} strokeWidth={2} />
                {t('profile.reset')}
              </button>
            ) : (
              <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 dark:border-rose-500/20 dark:bg-rose-500/10">
                <p className="text-[11.5px] font-semibold text-rose-700 dark:text-rose-200">
                  {t('profile.resetConfirmTitle')}
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-rose-600/80 dark:text-rose-200/70">
                  {t('profile.resetConfirmText')}
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={onReset}
                    className="pressable inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-rose-600 px-2 text-[10px] font-semibold text-white transition-all duration-200 hover:bg-rose-700 active:scale-95"
                  >
                    {t('profile.resetYes')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="pressable inline-flex h-8 flex-1 items-center justify-center rounded-lg border border-rose-200 bg-white px-2 text-[10px] font-semibold text-rose-600 transition-all duration-200 hover:bg-rose-50 active:scale-95 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-200 dark:hover:bg-slate-800"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              </div>
            )}
            <p className="mt-3 px-1 text-[9.5px] leading-relaxed text-slate-400 dark:text-slate-500">
              {t('profile.localNote')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

interface HeaderProps {
  period: PeriodId;
  account: AccountFilter;
  profile: Profile | null;
  onPeriodChange: (period: PeriodId) => void;
  onAccountChange: (account: AccountFilter) => void;
  onAddExpense: () => void;
  onSaveProfile: (input: ProfileInput) => void;
  onResetProfile: () => void;
}

export function Header({
  period,
  account,
  profile,
  onPeriodChange,
  onAccountChange,
  onAddExpense,
  onSaveProfile,
  onResetProfile,
}: HeaderProps) {
  const { t } = usePreferences();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#09090B]/85">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-[68px] items-center justify-between gap-2 sm:gap-3">
          <Wordmark />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden lg:block">
              <PeriodSwitcher value={period} onChange={onPeriodChange} />
            </div>
            <div className="hidden h-6 w-px bg-slate-200 dark:bg-slate-800 lg:block" />
            <div className="hidden md:block">
              <AccountMenu value={account} onChange={onAccountChange} />
            </div>

            <button
              type="button"
              onClick={onAddExpense}
              aria-label={t('header.addExpense')}
              className="pressable inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-[13px] font-semibold text-white shadow-button transition-all duration-200 hover:bg-indigo-700 hover:shadow-[0_10px_24px_-10px_rgba(79,70,229,0.75)] active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-400 sm:gap-2 xl:px-4"
            >
              <Plus size={16} strokeWidth={2.4} />
              <span className="hidden xl:inline">{t('header.addExpense')}</span>
            </button>

            <LanguageSwitcher />
            <ThemeToggle />

            {profile && (
              <ProfileMenu
                profile={profile}
                onSave={onSaveProfile}
                onReset={onResetProfile}
              />
            )}
          </div>
        </div>

        <div className="pb-3 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <PeriodSwitcher value={period} onChange={onPeriodChange} fullWidth />
            </div>
            <div className="md:hidden">
              <AccountMenu value={account} onChange={onAccountChange} compact />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
