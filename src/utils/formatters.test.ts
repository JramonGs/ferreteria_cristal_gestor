import { describe, expect, it } from 'vitest';
import type { CartItem } from '../types';
import {
  calculateTotals,
  formatCurrency,
  getStockStatus,
  normalizeText,
} from './formatters';

const cart: CartItem[] = [
  {
    product: {
      id: 'prod-001',
      sku: 'HER-TAL-001',
      name: 'Taladro',
      category: 'Herramientas',
      brand: 'Truper',
      location: 'Pasillo A',
      stock: 12,
      price: 1000,
    },
    quantity: 1,
  },
];

describe('formatCurrency', () => {
  it('formats MXN values using es-MX with two decimal places', () => {
    expect(formatCurrency(1000)).toBe('$1,000.00');
    expect(formatCurrency(160)).toBe('$160.00');
    expect(formatCurrency(1160)).toBe('$1,160.00');
  });
});

describe('calculateTotals', () => {
  it('calculates subtotal, 16% IVA, and total', () => {
    expect(calculateTotals(cart)).toEqual({
      subtotal: 1000,
      iva: 160,
      total: 1160,
    });
  });
});

describe('getStockStatus', () => {
  it.each([
    [0, 'Agotado'],
    [1, 'Bajo'],
    [5, 'Bajo'],
    [6, 'Disponible'],
  ] as const)('classifies stock %i as %s', (stock, expected) => {
    expect(getStockStatus(stock)).toBe(expected);
  });
});

describe('normalizeText', () => {
  it('ignores capitalization and accents for search matching', () => {
    expect(normalizeText('  Pintura VINÍLICA  ')).toBe('pintura vinilica');
    expect(normalizeText('VINILICA')).toBe('vinilica');
  });
});
