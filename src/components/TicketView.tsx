import type { ActiveView, Sale } from '../types';
import {
  CheckCircle2,
  Home,
  PlusCircle,
  Printer,
  ReceiptText,
} from 'lucide-react';

interface TicketViewProps {
  sale: Sale | null;
  onNavigate: (view: ActiveView) => void;
}

const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

export function TicketView({ sale, onNavigate }: TicketViewProps) {
  if (!sale) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F5F7] text-[#64748B]">
            <ReceiptText className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#172033]">
            Todavía no existe un ticket
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
            Registra una venta desde el Punto de Venta para generar su
            comprobante institucional y descontar existencias del almacén.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('pos')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143A63]"
            >
              <PlusCircle className="h-4 w-4 text-[#F6C445]" />
              Nueva venta
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-semibold text-[#172033] transition-colors hover:bg-[#F3F5F7]"
            >
              <Home className="h-4 w-4" />
              Volver al inicio
            </button>
          </div>
        </div>
      </section>
    );
  }

  const formattedDateTime = new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(sale.date));

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* Barra superior de acciones (oculta al imprimir) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="inline-flex items-center gap-2 rounded-lg bg-[#198754]/10 px-3 py-1.5 text-xs font-semibold text-[#198754]">
          <CheckCircle2 className="h-4 w-4" />
          La venta se registró correctamente
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#143A63]"
          >
            <Printer className="h-4 w-4 text-[#F6C445]" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#198754] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
          >
            <PlusCircle className="h-4 w-4" />
            Nueva venta
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#172033] transition-colors hover:bg-[#F3F5F7]"
          >
            <Home className="h-4 w-4" />
            Volver al inicio
          </button>
        </div>
      </div>

      {/* Comprobante Institucional */}
      <article className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs print:rounded-none print:border-none print:shadow-none">
        {/* Encabezado del ticket */}
        <header className="border-b border-[#E5E7EB] bg-[#0B1F3A] px-6 py-5 text-white print:bg-white print:text-[#172033]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F6C445] text-base font-extrabold text-[#071426]">
                FC
              </span>
              <div>
                <h1 className="text-lg font-bold">
                  Ferretería Cristal S.A. de C.V.
                </h1>
                <p className="text-xs text-white/80 print:text-[#64748B]">
                  Mostrador, Almacén y Punto de Venta
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="block text-[11px] font-semibold tracking-wider text-[#F6C445] uppercase print:text-[#64748B]">
                Folio de Venta
              </span>
              <span className="font-mono text-sm font-bold">{sale.folio}</span>
            </div>
          </div>
        </header>

        {/* Metadatos de la operación */}
        <div className="grid grid-cols-1 gap-3 border-b border-[#E5E7EB] bg-[#F3F5F7]/60 px-6 py-4 text-xs sm:grid-cols-2 print:bg-white">
          <div>
            <span className="text-[#64748B]">Fecha y hora: </span>
            <span className="font-semibold text-[#172033]">
              {formattedDateTime}
            </span>
          </div>
          <div>
            <span className="text-[#64748B]">Cajero: </span>
            <span className="font-semibold text-[#172033]">{sale.cashier}</span>
          </div>
          <div>
            <span className="text-[#64748B]">Método de pago: </span>
            <span className="font-semibold text-[#172033]">
              {sale.paymentMethod}
            </span>
          </div>
          {sale.paymentReference && (
            <div>
              <span className="text-[#64748B]">Referencia / Rastreo: </span>
              <span className="font-mono font-semibold text-[#172033]">
                {sale.paymentReference}
              </span>
            </div>
          )}
        </div>

        {/* Desglose de partidas */}
        <div className="px-6 py-5">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[#64748B] uppercase">
                <th className="pb-2.5 font-semibold">Artículo</th>
                <th className="pb-2.5 text-center font-semibold">Cant.</th>
                <th className="pb-2.5 text-right font-semibold">P. Unit.</th>
                <th className="pb-2.5 text-right font-semibold">Importe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {sale.items.map((item) => (
                <tr key={item.product.id}>
                  <td className="py-3 pr-2">
                    <p className="font-semibold text-[#172033]">
                      {item.product.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#64748B]">
                      {item.product.sku}
                    </p>
                  </td>
                  <td className="py-3 text-center font-medium text-[#172033]">
                    {item.quantity}
                  </td>
                  <td className="py-3 text-right text-[#64748B]">
                    {formatMXN(item.product.price)}
                  </td>
                  <td className="py-3 text-right font-semibold text-[#172033]">
                    {formatMXN(item.product.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totales financieros */}
          <div className="mt-5 border-t border-[#E5E7EB] pt-4">
            <dl className="ml-auto max-w-xs space-y-1.5 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-[#172033]">
                  {formatMXN(sale.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <dt>IVA (16%)</dt>
                <dd className="font-semibold text-[#172033]">
                  {formatMXN(sale.iva)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E5E7EB] pt-2 text-sm font-extrabold text-[#172033]">
                <dt>Total MXN</dt>
                <dd className="text-[#0B1F3A]">{formatMXN(sale.total)}</dd>
              </div>
              <div className="flex justify-between pt-1.5 text-[#64748B]">
                <dt>Pago recibido</dt>
                <dd className="font-semibold text-[#172033]">
                  {formatMXN(sale.amountReceived)}
                </dd>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <dt>Cambio</dt>
                <dd className="font-bold text-[#198754]">
                  {formatMXN(sale.change)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <footer className="border-t border-[#E5E7EB] bg-[#F3F5F7] px-6 py-3 text-center text-[11px] text-[#64748B] print:bg-white">
          Gracias por su compra · Conserve este ticket para cualquier aclaración.
        </footer>
      </article>
    </section>
  );
}
