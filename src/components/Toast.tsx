import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast, dismissToast, view } = useStore();
  if (!toast) return null;

  const bottomPosition =
    view.name === 'product'
      ? 'bottom-20 lg:bottom-5'
      : 'bottom-4 sm:bottom-5';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed left-4 right-4 sm:left-auto sm:right-5 ${bottomPosition} z-50 sm:max-w-sm rounded-md bg-[#1C1B19] text-[#F6F3EC] px-4 py-3 shadow-xl border border-[#F6F3EC]/12 flex items-center gap-3 text-sm`}
    >
      <span className="flex-1 leading-snug">{toast.message}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          onClick={() => {
            toast.onAction?.();
            dismissToast();
          }}
          className="text-xs font-semibold text-[#D9C7A3] hover:text-[#F6F3EC] underline underline-offset-4 whitespace-nowrap cursor-pointer"
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="text-[#B8B2A6] hover:text-[#F6F3EC] p-0.5 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
