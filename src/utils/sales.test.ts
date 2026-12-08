import { describe, expect, it } from 'vitest';
import { calculateSaleAmounts } from './sales';
import type { CartItem } from '../types';

describe('calculateSaleAmounts', () => {
  it('calculates subtotal, IVA and total for a sale', () => {
    const items: CartItem[] = [
      {
        product: {
          id: 'prod-001',
          sku: 'HER-TAL-001',
          name: 'Taladro',
          category: 'Herramientas',
          brand: 'Truper',
          location: 'A1',
          stock: 5,
          price: 1899,
        },
        quantity: 2,
      },
    ];

    expect(calculateSaleAmounts(items)).toEqual({
      subtotal: 3798,
      iva: 607.68,
      total: 4405.68,
    });
  });

  it('rounds each financial total to cents', () => {
    const items: CartItem[] = [
      {
        product: {
          id: 'prod-002',
          sku: 'TEST',
          name: 'Producto',
          category: 'Prueba',
          brand: 'Marca',
          location: 'A1',
          stock: 1,
          price: 0.1,
        },
        quantity: 3,
      },
    ];

    expect(calculateSaleAmounts(items)).toEqual({
      subtotal: 0.3,
      iva: 0.05,
      total: 0.35,
    });
  });
});
