import { useEffect } from 'react';
import type { ToastNotification } from '../types';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';

interface ToastProps {
  toast: ToastNotification | null;
  onClose: () => void;
}

const TOAST_DURATION_MS = 3000;

export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      onClose();
    }, TOAST_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const variantStyles: Record<
    ToastNotification['type'],
    { border: string; badgeBg: string; iconColor: string; Icon: typeof Info }
  > = {
    success: {
      border: 'border-[#198754]',
      badgeBg: 'bg-[#198754]/10',
      iconColor: 'text-[#198754]',
      Icon: CheckCircle2,
    },
    info: {
      border: 'border-[#1D5D8F]',
      badgeBg: 'bg-[#1D5D8F]/10',
      iconColor: 'text-[#1D5D8F]',
      Icon: Info,
    },
    warning: {
      border: 'border-[#F59E0B]',
      badgeBg: 'bg-[#F59E0B]/15',
      iconColor: 'text-[#F59E0B]',
      Icon: AlertTriangle,
    },
    error: {
      border: 'border-[#C83E4D]',
      badgeBg: 'bg-[#C83E4D]/10',
      iconColor: 'text-[#C83E4D]',
      Icon: AlertCircle,
    },
  };

  const currentVariant = variantStyles[toast.type] ?? variantStyles.info;
  const { Icon } = currentVariant;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 w-full max-w-sm print:hidden"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border-l-4 ${currentVariant.border} border border-[#E5E7EB] bg-white p-4 shadow-lg`}
      >
        <span
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${currentVariant.badgeBg} ${currentVariant.iconColor}`}
        >
          <Icon className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#172033]">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar notificación"
          className="rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#F3F5F7] hover:text-[#172033]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}