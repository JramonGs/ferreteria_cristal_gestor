import type { CartItem, StockStatus } from '../types';

const mxnFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return mxnFormatter.format(amount);
}

export function formatDateMX(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'full',
  }).format(date);
}

export function formatDateTimeMX(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return 'Agotado';
  if (stock <= 5) return 'Bajo';
  return 'Disponible';
}

export function calculateTotals(cart: CartItem[]) {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const iva = subtotal * 0.16;
  const total = subtotal + iva;
  return { subtotal, iva, total };
}
