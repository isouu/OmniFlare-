import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export function ToastContainer() {
  const { toasts, dismissToast, t } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 ltr:right-4 rtl:left-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-22 sm:ltr:right-6 sm:rtl:left-6"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'error'
            ? AlertCircle
            : toast.variant === 'info'
              ? Info
              : CheckCircle2;

        const iconColor =
          toast.variant === 'error'
            ? 'text-red-500 dark:text-red-400'
            : 'text-blue-600 dark:text-[#38BDF8]';

        return (
          <div
            key={toast.id}
            role="status"
            className="glass-panel flex items-start gap-3 bg-white/95 dark:bg-[#111827]/95 p-4 shadow-xl"
          >
            <Icon size={18} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#94A3B8]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label={t.footer.dismissToast}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            >
              <X size={14} strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;
