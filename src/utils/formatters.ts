import type { CartItem, StockStatus } from '../types';

export const IVA_RATE = 0.16;

export interface FinancialTotals {
  subtotal: number;
  iva: number;
  total: number;
}

export const formatMXN = (amount: number): string =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);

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

export const calculateTotals = (
  items: readonly CartItem[]
): FinancialTotals => {
  const subtotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );
  const iva = subtotal * IVA_RATE;
  const total = subtotal + iva;

  return { subtotal, iva, total };
};