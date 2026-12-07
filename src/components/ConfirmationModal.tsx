import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { CartItem, PaymentMethod, Product, Sale } from '../types';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  X,
} from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onConfirmSale: (sale: Sale) => void;
}

const IVA_RATE = 0.16;

const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

const generateSaleFolio = (): string => {
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `FC-2026-${(timePart + randomPart).padEnd(8, '0')}`;
};

export function ConfirmationModal({
  isOpen,
  cart,
  products,
  onClose,
  onConfirmSale,
}: ConfirmationModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [cashReceivedInput, setCashReceivedInput] = useState<string>('');
  const [referenceInput, setReferenceInput] = useState<string>('');
  const [stockError, setStockError] = useState<string | null>(null);

  const subtotal = useMemo(
    () =>
      cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );
  const iva = subtotal * IVA_RATE;
  const total = subtotal + iva;

  const parsedCashReceived = useMemo(() => {
    const parsed = Number.parseFloat(cashReceivedInput);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [cashReceivedInput]);

  const changeAmount = useMemo(() => {
    if (paymentMethod !== 'Efectivo') return 0;
    return Math.max(0, parsedCashReceived - total);
  }, [paymentMethod, parsedCashReceived, total]);

  const isPaymentValid = useMemo(() => {
    if (cart.length === 0 || total <= 0) return false;
    if (paymentMethod === 'Efectivo') {
      return parsedCashReceived + 0.001 >= total;
    }
    if (paymentMethod === 'Transferencia') {
      return referenceInput.trim().length > 0;
    }
    return true;
  }, [cart.length, total, paymentMethod, parsedCashReceived, referenceInput]);

  const resetFormAndClose = () => {
    setPaymentMethod('Efectivo');
    setCashReceivedInput('');
    setReferenceInput('');
    setStockError(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPaymentMethod('Efectivo');
        setCashReceivedInput('');
        setReferenceInput('');
        setStockError(null);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleConfirmSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isPaymentValid) return;

    // Revalidación estricta de stock actual antes de confirmar
    for (const item of cart) {
      const currentProduct = products.find((p) => p.id === item.product.id);
      if (!currentProduct || currentProduct.stock < item.quantity) {
        setStockError(
          `Stock insuficiente para "${item.product.name}". Disponible: ${currentProduct?.stock ?? 0}.`
        );
        return;
      }
    }

    const amountReceived =
      paymentMethod === 'Efectivo' ? parsedCashReceived : total;

    const newSale: Sale = {
      folio: generateSaleFolio(),
      date: new Date().toISOString(),
      cashier: 'Administrador',
      items: cart.map((item) => ({
        product: { ...item.product },
        quantity: item.quantity,
      })),
      subtotal,
      iva,
      total,
      paymentMethod,
      paymentReference: referenceInput.trim() || undefined,
      amountReceived,
      change: paymentMethod === 'Efectivo' ? changeAmount : 0,
    };

    setPaymentMethod('Efectivo');
    setCashReceivedInput('');
    setReferenceInput('');
    setStockError(null);
    onConfirmSale(newSale);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/70 p-4 backdrop-blur-[1px]"
      onClick={resetFormAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
      >
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#F6C445]" />
            <h2 id="confirmation-modal-title" className="text-base font-bold">
              Confirmar Cobro en Mostrador
            </h2>
          </div>
          <button
            type="button"
            onClick={resetFormAndClose}
            aria-label="Cerrar ventana de cobro"
            className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleConfirmSubmit} className="space-y-5 p-6">
          {/* Resumen de importes */}
          <div className="rounded-lg border border-[#E5E7EB] bg-[#F3F5F7] p-4">
            <div className="flex justify-between text-xs text-[#64748B]">
              <span>Subtotal ({cart.length} partida/s)</span>
              <span className="font-medium text-[#172033]">
                {formatMXN(subtotal)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-xs text-[#64748B]">
              <span>IVA (16%)</span>
              <span className="font-medium text-[#172033]">
                {formatMXN(iva)}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between border-t border-[#E5E7EB] pt-2.5">
              <span className="text-sm font-bold text-[#172033]">
                Total a cobrar
              </span>
              <span className="text-xl font-extrabold text-[#0B1F3A]">
                {formatMXN(total)}
              </span>
            </div>
          </div>

          {/* Selector de Método de Pago */}
          <div>
            <span className="block text-xs font-bold tracking-wide text-[#172033] uppercase">
              Método de pago
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'Efectivo', label: 'Efectivo', Icon: Banknote },
                  { id: 'Tarjeta', label: 'Tarjeta', Icon: CreditCard },
                  {
                    id: 'Transferencia',
                    label: 'Transferencia',
                    Icon: Landmark,
                  },
                ] as const
              ).map(({ id, label, Icon }) => {
                const isSelected = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(id);
                      setStockError(null);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                        : 'border-[#E5E7EB] bg-white text-[#172033] hover:bg-[#F3F5F7]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${isSelected ? 'text-[#F6C445]' : 'text-[#1D5D8F]'}`}
                    />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campos condicionales por método de pago */}
          {paymentMethod === 'Efectivo' && (
            <div className="space-y-3 rounded-lg border border-[#E5E7EB] p-4">
              <div>
                <label
                  htmlFor="cash-received-input"
                  className="block text-xs font-semibold text-[#172033]"
                >
                  Cantidad recibida (MXN)
                </label>
                <input
                  id="cash-received-input"
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={cashReceivedInput}
                  onChange={(e) => setCashReceivedInput(e.target.value)}
                  placeholder={total.toFixed(2)}
                  className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#1D5D8F] focus:ring-2 focus:ring-[#1D5D8F]/20 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between rounded-md bg-[#F3F5F7] px-3 py-2">
                <span className="text-xs font-medium text-[#64748B]">
                  Cambio a entregar:
                </span>
                <span className="text-base font-extrabold text-[#198754]">
                  {formatMXN(changeAmount)}
                </span>
              </div>

              {cashReceivedInput !== '' && parsedCashReceived + 0.001 < total && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#C83E4D]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  El efectivo recibido es menor al total a pagar.
                </p>
              )}
            </div>
          )}

          {paymentMethod === 'Tarjeta' && (
            <div className="rounded-lg border border-[#E5E7EB] p-4">
              <label
                htmlFor="card-reference-input"
                className="block text-xs font-semibold text-[#172033]"
              >
                Número de autorización / referencia (opcional)
              </label>
              <input
                id="card-reference-input"
                type="text"
                value={referenceInput}
                onChange={(e) => setReferenceInput(e.target.value)}
                placeholder="Ej. AUT-849201"
                className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#172033] focus:border-[#1D5D8F] focus:ring-2 focus:ring-[#1D5D8F]/20 focus:outline-none"
              />
            </div>
          )}

          {paymentMethod === 'Transferencia' && (
            <div className="rounded-lg border border-[#E5E7EB] p-4">
              <label
                htmlFor="transfer-reference-input"
                className="block text-xs font-semibold text-[#172033]"
              >
                Folio o clave de rastreo SPEI{' '}
                <span className="text-[#C83E4D]">*</span>
              </label>
              <input
                id="transfer-reference-input"
                type="text"
                required
                value={referenceInput}
                onChange={(e) => setReferenceInput(e.target.value)}
                placeholder="Ingresa la clave de rastreo bancaria"
                className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#172033] focus:border-[#1D5D8F] focus:ring-2 focus:ring-[#1D5D8F]/20 focus:outline-none"
              />
              {referenceInput.trim().length === 0 && (
                <p className="mt-1.5 text-xs text-[#64748B]">
                  Campo obligatorio para autorizar ventas por transferencia.
                </p>
              )}
            </div>
          )}

          {stockError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[#C83E4D]/30 bg-[#C83E4D]/10 p-3 text-xs font-semibold text-[#C83E4D]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{stockError}</span>
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={resetFormAndClose}
              className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] transition-colors hover:bg-[#F3F5F7]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isPaymentValid}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#198754] px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#64748B]"
            >
              <CheckCircle2 className="h-4 w-4" />
              Procesar venta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}