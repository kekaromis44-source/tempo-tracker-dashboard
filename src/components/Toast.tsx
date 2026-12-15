import { useEffect } from 'react';
import { Check, Trash2, Undo2, X } from 'lucide-react';
import { usePreferences } from '../lib/i18n';

export interface ToastData {
  id: number;
  kind: 'success' | 'delete';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const { t } = usePreferences();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, toast.duration ?? 4500);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isDelete = toast.kind === 'delete';
  const Icon = isDelete ? Trash2 : Check;

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-4 right-4 z-[60] flex justify-center sm:left-auto sm:right-5 sm:justify-end"
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        className="pointer-events-auto flex w-full max-w-[380px] animate-toast-in items-start gap-3 rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-pop backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95"
        role="status"
      >
        <span
          className={`icon-tile mt-0.5 h-8 w-8 shrink-0 ${
            isDelete
              ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-300'
              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300'
          }`}
        >
          <Icon size={15} strokeWidth={2.1} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-semibold text-slate-800 dark:text-slate-100">
            {toast.title}
          </p>
          {toast.description && (
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-400 dark:text-slate-400">
              {toast.description}
            </p>
          )}
        </div>

        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="pressable inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
          >
            <Undo2 size={11} strokeWidth={2.2} />
            {toast.actionLabel}
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('toast.close')}
          className="pressable grid h-6 w-6 shrink-0 place-items-center rounded-md text-slate-300 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
        >
          <X size={12} strokeWidth={2.3} />
        </button>
      </div>
    </div>
  );
}
