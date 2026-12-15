import { usePreferences } from '../lib/i18n';

export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-indigo-600 shadow-[0_10px_22px_-12px_rgba(79,70,229,0.95)] ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.34),transparent_55%)]" />
      <svg viewBox="0 0 24 24" fill="none" className="relative h-5 w-5">
        <path
          d="M6.7 18.2 10.05 6.2h3.9l3.35 12"
          stroke="white"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.94"
        />
        <path d="M8.9 13.2h6.2" stroke="white" strokeWidth="1.55" strokeLinecap="round" opacity="0.7" />
        <circle cx="12" cy="9.5" r="1.25" fill="white" />
      </svg>
    </div>
  );
}

export function Wordmark() {
  const { language } = usePreferences();

  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <div className="flex flex-col justify-center">
        <span className="text-[20px] font-[750] leading-none tracking-[-0.055em] text-slate-900 dark:text-white">
          tempo<span className="text-indigo-500 dark:text-indigo-400">.</span>
        </span>
        <span className="mt-1 hidden text-[9.5px] font-semibold leading-none tracking-[0.08em] text-slate-400 dark:text-slate-500 sm:block">
          {language === 'en'
            ? 'personal finance'
            : language === 'ua'
              ? 'особисті фінанси'
              : 'личные финансы'}
        </span>
      </div>
    </div>
  );
}
