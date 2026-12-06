import { useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';
import {
  Calendar,
  CreditCard,
  Hash,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';

interface POSViewProps {
  products: Product[];
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

const IVA_RATE = 0.16;

const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

const normalizeText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function POSView({
  products,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onProceedToCheckout,
}: POSViewProps) {
  const [quickQuery, setQuickQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const term = normalizeText(quickQuery.trim());
    if (!term) return products;

    return products.filter(
      (product) =>
        normalizeText(product.name).includes(term) ||
        normalizeText(product.sku).includes(term) ||
        normalizeText(product.brand).includes(term) ||
        normalizeText(product.category).includes(term)
    );
  }, [products, quickQuery]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (acc, item) => acc + item.product.price * item.quantity,
        0
      ),
    [cart]
  );

  const iva = subtotal * IVA_RATE;
  const total = subtotal + iva;

  const currentDate = new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
  }).format(new Date());

  const handleClearWithConfirm = () => {
    if (cart.length === 0) return;
    const confirmed = window.confirm(
      '¿Deseas vaciar todas las partidas del ticket actual?'
    );
    if (confirmed) {
      onClearCart();
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* PANEL IZQUIERDO: Buscador rápido y catálogo compacto */}
        <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-lg font-bold text-[#172033]">
                Punto de Venta · Mostrador
              </h1>
              <p className="text-xs text-[#64748B]">
                Selecciona artículos para agregar al ticket activo
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F3F5F7] px-2.5 py-1 text-xs font-medium text-[#172033]">
              <PackageCheck className="h-3.5 w-3.5 text-[#1D5D8F]" />
              {filteredProducts.length} artículos
            </span>
          </div>

          {/* Buscador rápido POS */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Buscar por nombre, SKU, marca o categoría..."
              aria-label="Buscador rápido de productos en punto de venta"
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F3F5F7] py-2.5 pr-9 pl-10 text-sm text-[#172033] placeholder-[#64748B] focus:border-[#1D5D8F] focus:bg-white focus:ring-2 focus:ring-[#1D5D8F]/20 focus:outline-none"
            />
            {quickQuery && (
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label="Limpiar búsqueda rápida"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] hover:text-[#172033]"
              >
                <XCircle className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Lista compacta de productos */}
          <div className="max-h-[520px] divide-y divide-[#E5E7EB] overflow-y-auto rounded-lg border border-[#E5E7EB]">
            {filteredProducts.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-[#172033]">
                  Sin coincidencias en catálogo
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Intenta buscar con otro SKU o nombre de herramienta.
                </p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const inCart =
                  cart.find((item) => item.product.id === product.id)
                    ?.quantity ?? 0;
                const availableToAdd = product.stock - inCart;
                const isDisabled = availableToAdd <= 0;

                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 bg-white p-3.5 transition-colors hover:bg-[#F3F5F7]/70"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#0B1F3A]/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0B1F3A]">
                          {product.sku}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          {product.brand}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-semibold text-[#172033]">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {product.location} ·{' '}
                        <span
                          className={
                            product.stock === 0
                              ? 'font-semibold text-[#C83E4D]'
                              : product.stock <= 5
                                ? 'font-semibold text-[#F59E0B]'
                                : 'font-semibold text-[#198754]'
                          }
                        >
                          Stock: {product.stock}
                        </span>
                        {inCart > 0 && ` (${inCart} en ticket)`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[#172033]">
                        {formatMXN(product.price)}
                      </span>
                      <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onAddToCart(product)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1D5D8F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B1F3A] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#64748B]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* PANEL DERECHO: Ticket editable y resumen financiero */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            {/* Metadatos del ticket */}
            <div className="rounded-lg bg-[#0B1F3A] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6C445]">
                  <Hash className="h-3.5 w-3.5" />
                  FOLIO PROVISIONAL: FC-2026-BORRADOR
                </span>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearWithConfirm}
                    className="text-xs font-medium text-white/80 underline hover:text-[#F6C445]"
                  >
                    Vaciar ticket
                  </button>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/85">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#F6C445]" />
                  {currentDate}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#F6C445]" />
                  Cajero: Administrador
                </span>
              </div>
            </div>

            {/* Partidas del carrito */}
            <div className="mt-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E5E7EB] bg-[#F3F5F7]/60 py-14 text-center">
                  <ShoppingCart className="h-10 w-10 text-[#64748B]/60" />
                  <p className="mt-3 text-sm font-bold text-[#172033]">
                    Ticket vacío
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#64748B]">
                    Agrega productos desde el panel izquierdo para iniciar una
                    venta en mostrador.
                  </p>
                </div>
              ) : (
                <ul className="max-h-[300px] divide-y divide-[#E5E7EB] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <li
                      key={item.product.id}
                      className="flex items-center justify-between gap-2 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#172033]">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {formatMXN(item.product.price)} c/u · Máx:{' '}
                          {item.product.stock}
                        </p>
                      </div>

                      {/* Controles de cantidad */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Disminuir cantidad de ${item.product.name}`}
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="rounded border border-[#E5E7EB] p-1 text-[#172033] hover:bg-[#F3F5F7] disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <input
                          type="number"
                          min={1}
                          max={item.product.stock}
                          value={item.quantity}
                          aria-label={`Cantidad de ${item.product.name}`}
                          onChange={(e) => {
                            const parsed = Number.parseInt(e.target.value, 10);
                            if (Number.isNaN(parsed)) return;
                            const clamped = Math.max(
                              1,
                              Math.min(item.product.stock, parsed)
                            );
                            onUpdateQuantity(item.product.id, clamped);
                          }}
                          className="w-12 rounded border border-[#E5E7EB] py-1 text-center text-xs font-semibold text-[#172033]"
                        />

                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${item.product.name}`}
                          disabled={item.quantity >= item.product.stock}
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="rounded border border-[#E5E7EB] p-1 text-[#172033] hover:bg-[#F3F5F7] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          aria-label={`Eliminar ${item.product.name} del ticket`}
                          onClick={() => onRemoveFromCart(item.product.id)}
                          className="ml-1 rounded p-1 text-[#C83E4D] hover:bg-[#C83E4D]/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Totales e impuestos (MXN) */}
          <div className="mt-6 border-t border-[#E5E7EB] pt-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <dt>Subtotal</dt>
                <dd className="font-medium text-[#172033]">
                  {formatMXN(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <dt>IVA (16%)</dt>
                <dd className="font-medium text-[#172033]">{formatMXN(iva)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-2 text-base font-bold text-[#172033]">
                <dt>Total a pagar</dt>
                <dd className="text-[#0B1F3A]">{formatMXN(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onProceedToCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#198754] px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#64748B]"
            >
              <CreditCard className="h-4 w-4" />
              Procesar cobro ({formatMXN(total)})
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}