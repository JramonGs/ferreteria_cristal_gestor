import type { CartItem } from '../types';

export interface SaleAmounts {
  subtotal: number;
  iva: number;
  total: number;
}

const roundToCents = (amount: number): number =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

export function calculateSaleAmounts(items: CartItem[]): SaleAmounts {
  const subtotal = roundToCents(
    items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )
  );
  const iva = roundToCents(subtotal * 0.16);

  return {
    subtotal,
    iva,
    total: roundToCents(subtotal + iva),
  };
}
