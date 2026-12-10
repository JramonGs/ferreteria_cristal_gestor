import { useEffect, useMemo } from 'react';
import type { CartItem, Product } from '../types';
import {
  ArrowRight,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  onNavigateToPOS: () => void;
}

const IVA_RATE = 0.16;

const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

export function CartDrawer({
  isOpen,
  cart,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onProceedToCheckout,
  onNavigateToPOS,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const totalUnits = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );

  const iva = subtotal * IVA_RATE;
  const total = subtotal + iva;

  if (!isOpen) return null;

  const handleClearWithConfirm = () => {
    if (cart.length === 0) return;
    const confirmed = window.confirm(
      '¿Deseas vaciar todos los artículos del carrito actual?'
    );
    if (confirmed) {
      onClearCart();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#071426]/60 backdrop-blur-[1px] print:hidden"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        {/* Cabecera del Drawer */}
        <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#F6C445]" />
            <div>
              <h2 id="cart-drawer-title" className="text-base font-bold">
                Ticket en Curso
              </h2>
              <p className="text-xs text-white/80">
                {totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'} en
                carrito
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel del carrito"
            className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra de acción secundaria */}
        {cart.length > 0 && (
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F3F5F7] px-5 py-2.5 text-xs">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateToPOS();
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#1D5D8F] hover:underline"
            >
              Ir a vista completa POS
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleClearWithConfirm}
              className="font-semibold text-[#C83E4D] hover:underline"
            >
              Vaciar ticket
            </button>
          </div>
        )}

        {/* Contenido / Lista de partidas */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[#E5E7EB] bg-[#F3F5F7]/60 p-8 text-center">
              <ShoppingCart className="h-11 w-11 text-[#64748B]/60" />
              <p className="mt-3 text-base font-bold text-[#172033]">
                Ticket vacío
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Aún no has agregado herramientas o materiales al carrito de
                mostrador.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToPOS();
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143A63]"
              >
                Abrir Punto de Venta
                <ArrowRight className="h-4 w-4 text-[#F6C445]" />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB]">
              {cart.map((item) => {
                const liveStock =
                  products.find((p) => p.id === item.product.id)?.stock ??
                  item.product.stock;

                return (
                  <li key={item.product.id} className="py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[11px] font-semibold text-[#64748B]">
                          {item.product.sku}
                        </span>
                        <p className="truncate text-sm font-semibold text-[#172033]">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {formatMXN(item.product.price)} c/u · Disp:{' '}
                          {liveStock}
                        </p>
                      </div>

                      <span className="text-sm font-bold text-[#172033]">
                        {formatMXN(item.product.price * item.quantity)}
                      </span>
                    </div>

                    {/* Controles de cantidad */}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Disminuir cantidad de ${item.product.name}`}
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="rounded-md border border-[#E5E7EB] p-1.5 text-[#172033] hover:bg-[#F3F5F7] disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, liveStock)}
                          value={item.quantity}
                          aria-label={`Cantidad de ${item.product.name}`}
                          onChange={(e) => {
                            const parsed = Number.parseInt(e.target.value, 10);
                            if (Number.isNaN(parsed)) return;
                            const clamped = Math.max(
                              1,
                              Math.min(Math.max(1, liveStock), parsed)
                            );
                            onUpdateQuantity(item.product.id, clamped);
                          }}
                          className="w-14 rounded-md border border-[#E5E7EB] py-1 text-center text-xs font-semibold text-[#172033]"
                        />

                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${item.product.name}`}
                          disabled={item.quantity >= liveStock}
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="rounded-md border border-[#E5E7EB] p-1.5 text-[#172033] hover:bg-[#F3F5F7] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Quitar ${item.product.name} del carrito`}
                        onClick={() => onRemoveFromCart(item.product.id)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#C83E4D] hover:bg-[#C83E4D]/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Quitar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Pie financiero y botón de cobro */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5E7EB] bg-[#F3F5F7] px-5 py-4">
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-[#172033]">
                  {formatMXN(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <dt>IVA (16%)</dt>
                <dd className="font-semibold text-[#172033]">
                  {formatMXN(iva)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-2 text-base font-extrabold text-[#172033]">
                <dt>Total MXN</dt>
                <dd className="text-[#0B1F3A]">{formatMXN(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#198754] px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-95"
            >
              <CreditCard className="h-4 w-4" />
              Cobrar ({formatMXN(total)})
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}