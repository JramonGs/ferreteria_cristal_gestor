import type { ActiveView, Product, Sale } from '../types';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  PlusCircle,
  Receipt,
  Search,
  TrendingUp,
} from 'lucide-react';

interface HomeViewProps {
  products: Product[];
  sales: Sale[];
  lastSale: Sale | null;
  onNavigate: (view: ActiveView) => void;
}

const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

export function HomeView({
  products,
  sales,
  lastSale,
  onNavigate,
}: HomeViewProps) {
  const formattedDate = new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const totalSalesAmount = sales.reduce((acc, sale) => acc + sale.total, 0);
  const lowStockProducts = products.filter(
    (product) => product.stock >= 1 && product.stock <= 5
  );
  const outOfStockProducts = products.filter((product) => product.stock === 0);
  const totalInventoryUnits = products.reduce(
    (acc, product) => acc + product.stock,
    0
  );

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Encabezado del Dashboard */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#1D5D8F] uppercase">
            Panel Operativo · Mostrador y Almacén
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#172033]">
            Buen día, Administrador
          </h1>
          <p className="mt-1 text-sm text-[#64748B] capitalize">
            {formattedDate}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('pos')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143A63] focus:ring-2 focus:ring-[#F6C445] focus:outline-none"
        >
          <PlusCircle className="h-5 w-5 text-[#F6C445]" />
          Nueva venta
        </button>
      </div>

      {/* 4 Tarjetas de Métricas Operativas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">
              Ventas del día
            </span>
            <span className="rounded-lg bg-[#198754]/10 p-2 text-[#198754]">
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {formatMXN(totalSalesAmount)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#198754]">
            {sales.length > 0
              ? `+${sales.length} operación(es) en turno`
              : 'Sin ventas registradas aún'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">
              Productos con bajo stock
            </span>
            <span className="rounded-lg bg-[#F59E0B]/15 p-2 text-[#F59E0B]">
              <AlertTriangle className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {lowStockProducts.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Existencia entre 1 y 5 unidades ({outOfStockProducts.length} agotado)
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">
              Unidades en inventario
            </span>
            <span className="rounded-lg bg-[#1D5D8F]/10 p-2 text-[#1D5D8F]">
              <Package className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {totalInventoryUnits}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Distribuidas en {products.length} SKU activos
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">
              Tickets generados
            </span>
            <span className="rounded-lg bg-[#0B1F3A]/10 p-2 text-[#0B1F3A]">
              <Receipt className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#172033]">
            {sales.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {lastSale ? `Último folio: ${lastSale.folio}` : 'Turno sin folios'}
          </p>
        </div>
      </div>

      {/* Accesos Rápidos y Actividad Reciente */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Accesos rápidos */}
        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#172033]">
            Accesos rápidos
          </h2>
          <p className="text-xs text-[#64748B]">
            Flujos operativos principales de mostrador
          </p>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('pos')}
              className="flex w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F3F5F7] px-4 py-3 text-left text-sm font-semibold text-[#172033] transition-colors hover:border-[#1D5D8F] hover:bg-white"
            >
              <span className="flex items-center gap-2.5">
                <PlusCircle className="h-4 w-4 text-[#1D5D8F]" />
                Abrir Punto de Venta
              </span>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="flex w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F3F5F7] px-4 py-3 text-left text-sm font-semibold text-[#172033] transition-colors hover:border-[#1D5D8F] hover:bg-white"
            >
              <span className="flex items-center gap-2.5">
                <Search className="h-4 w-4 text-[#1D5D8F]" />
                Consultar Inventario
              </span>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ticket')}
              className="flex w-full items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F3F5F7] px-4 py-3 text-left text-sm font-semibold text-[#172033] transition-colors hover:border-[#1D5D8F] hover:bg-white"
            >
              <span className="flex items-center gap-2.5">
                <Receipt className="h-4 w-4 text-[#1D5D8F]" />
                Ver Último Ticket
              </span>
              <ArrowRight className="h-4 w-4 text-[#64748B]" />
            </button>
          </div>
        </div>

        {/* Actividad reciente derivada del estado real */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#172033]">
                Actividad reciente e inventario crítico
              </h2>
              <p className="text-xs text-[#64748B]">
                Eventos en tiempo real de ventas y existencias en almacén
              </p>
            </div>
            <Clock className="h-4 w-4 text-[#64748B]" />
          </div>

          <ul className="mt-4 divide-y divide-[#E5E7EB]">
            {lastSale && (
              <li className="flex items-center justify-between py-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#198754]" />
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Venta registrada · {lastSale.folio}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {lastSale.items.length} partida(s) · Método:{' '}
                      {lastSale.paymentMethod}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#198754]">
                  {formatMXN(lastSale.total)}
                </span>
              </li>
            )}

            {outOfStockProducts.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C83E4D]" />
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Producto agotado: {product.name}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      SKU: {product.sku} · {product.location}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#C83E4D]/10 px-2.5 py-0.5 text-xs font-semibold text-[#C83E4D]">
                  0 disp.
                </span>
              </li>
            ))}

            {lowStockProducts.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <div>
                    <p className="text-sm font-semibold text-[#172033]">
                      Stock bajo: {product.name}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      SKU: {product.sku} · {product.location}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F59E0B]/15 px-2.5 py-0.5 text-xs font-semibold text-[#172033]">
                  {product.stock} disp.
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}