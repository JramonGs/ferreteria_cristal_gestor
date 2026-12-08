import { useState, type FormEvent } from 'react';
import type { CartItem, PaymentMethod } from '../types';
import { calculateSaleAmounts } from '../utils/sales';
import type { CheckoutPayment } from '../services/supabase-data';

interface CheckoutModalProps {
  cart: CartItem[];
  isSubmitting: boolean;
  errorMessage: string;
  onCancel: () => void;
  onConfirm: (payment: CheckoutPayment) => Promise<void>;
}

const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

export function CheckoutModal({
  cart,
  isSubmitting,
  errorMessage,
  onCancel,
  onConfirm,
}: CheckoutModalProps) {
  const { total } = calculateSaleAmounts(cart);
  const [method, setMethod] = useState<PaymentMethod>('Efectivo');
  const [customAmountText, setCustomAmountText] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState('');
  const amountText = customAmountText ?? total.toFixed(2);
  const amountReceived =
    method === 'Efectivo' ? Number(amountText) : total;
  const isPaymentValid =
    Number.isFinite(amountReceived) && amountReceived >= total;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isPaymentValid) return;

    await onConfirm({
      method,
      amountReceived,
      ...(paymentReference.trim()
        ? { paymentReference: paymentReference.trim() }
        : {}),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onCancel();
      }}
    >
      <section
        aria-labelledby="checkout-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
        role="dialog"
      >
        <h2 id="checkout-title" className="text-xl font-bold text-[#172033]">
          Confirmar cobro
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          El inventario se descontará al confirmar la transacción.
        </p>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <p className="rounded-lg bg-[#F3F5F7] p-3 text-lg font-bold">
            Total: {formatMXN(total)}
          </p>

          <label className="block text-sm font-medium">
            Método de pago
            <select
              value={method}
              onChange={(event) => {
                const selectedMethod = event.target.value;
                if (
                  selectedMethod === 'Efectivo' ||
                  selectedMethod === 'Tarjeta' ||
                  selectedMethod === 'Transferencia'
                ) {
                  setMethod(selectedMethod);
                }
              }}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5"
            >
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta">Tarjeta</option>
              <option value="Transferencia">Transferencia</option>
            </select>
          </label>

          {method === 'Efectivo' ? (
            <label className="block text-sm font-medium">
              Efectivo recibido
              <input
                type="number"
                min={total}
                step="0.01"
                required
                value={amountText}
                onChange={(event) => setCustomAmountText(event.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5"
              />
            </label>
          ) : (
            <label className="block text-sm font-medium">
              Referencia de pago (opcional)
              <input
                value={paymentReference}
                onChange={(event) => setPaymentReference(event.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5"
              />
            </label>
          )}

          {method === 'Efectivo' && isPaymentValid && (
            <p className="text-sm text-[#198754]">
              Cambio: {formatMXN(amountReceived - total)}
            </p>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg bg-[#C83E4D]/10 p-3 text-sm text-[#A52A38]"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onCancel}
              className="rounded-lg border border-[#E5E7EB] px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isPaymentValid}
              className="rounded-lg bg-[#198754] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Registrando...' : 'Confirmar venta'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
