import { describe, expect, it } from 'vitest';
import { INITIAL_PRODUCTS } from './data/products';
import type { CartItem, PaymentMethod, Product } from './types';
import { calculateTotals, formatMXN } from './utils/formatters'

const normalizeSearchText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const getStockStatus = (
  stock: number
): 'available' | 'low_stock' | 'out_of_stock' => {
  if (stock <= 0) return 'out_of_stock';
  if (stock <= 5) return 'low_stock';
  return 'available';
};

const addProductRespectingStock = (
  cart: CartItem[],
  product: Product
): CartItem[] => {
  if (product.stock <= 0) return cart;

  const existingIndex = cart.findIndex(
    (item) => item.product.id === product.id
  );

  if (existingIndex === -1) {
    return [...cart, { product, quantity: 1 }];
  }

  const current = cart[existingIndex];
  if (current.quantity >= product.stock) {
    return cart;
  }

  const next = [...cart];
  next[existingIndex] = { ...current, quantity: current.quantity + 1 };
  return next;
};

const isPaymentAuthorized = (
  method: PaymentMethod,
  total: number,
  cashReceived: number,
  reference: string
): boolean => {
  if (total <= 0) return false;
  if (method === 'Efectivo') return cashReceived + 0.001 >= total;
  if (method === 'Transferencia') return reference.trim().length > 0;
  return true;
};

describe('Ferretería Cristal POS — Pruebas Integrales de Negocio', () => {
  it('mantiene el catálogo inicial completo de 8 productos ferreteros', () => {
    expect(INITIAL_PRODUCTS).toHaveLength(8);
    expect(INITIAL_PRODUCTS.some((p) => p.sku === 'HER-TAL-001')).toBe(true);
    expect(INITIAL_PRODUCTS.some((p) => p.sku === 'FIJ-TOR-005')).toBe(true);
  });

  it('calcula correctamente Subtotal, IVA (16%) y Total en formato MXN', () => {
    const taladro = INITIAL_PRODUCTS.find((p) => p.sku === 'HER-TAL-001')!;
    const martillo = INITIAL_PRODUCTS.find((p) => p.sku === 'HER-MAR-002')!;

    const cart: CartItem[] = [
      { product: taladro, quantity: 1 }, // 1,899
      { product: martillo, quantity: 2 }, // 438
    ];

    const { subtotal, iva, total } = calculateTotals(cart);

    expect(subtotal).toBe(2337);
    expect(iva).toBeCloseTo(373.92, 2);
    expect(total).toBeCloseTo(2710.92, 2);
  });

  it('calcula correctamente Subtotal, IVA (16%) y Total en formato MXN', () => {
    const taladro = INITIAL_PRODUCTS.find((p) => p.sku === 'HER-TAL-001')!;
    const martillo = INITIAL_PRODUCTS.find((p) => p.sku === 'HER-MAR-002')!;

    const cart: CartItem[] = [
      { product: taladro, quantity: 1 }, // 1,899
      { product: martillo, quantity: 2 }, // 438
    ];

    const { subtotal, iva, total } = calculateTotals(cart);

    expect(subtotal).toBe(2337);
    expect(iva).toBeCloseTo(373.92, 2);
    expect(total).toBeCloseTo(2710.92, 2);
    expect(formatMXN(total)).toContain('2,710.92');
  });

  it('bloquea agregar productos agotados o exceder el stock disponible', () => {
    const agotado = INITIAL_PRODUCTS.find((p) => p.stock === 0)!;
    const llaveStock3 = INITIAL_PRODUCTS.find((p) => p.sku === 'HER-LLA-008')!;

    let cart: CartItem[] = [];
    cart = addProductRespectingStock(cart, agotado);
    expect(cart).toHaveLength(0);

    for (let i = 0; i < 5; i += 1) {
      cart = addProductRespectingStock(cart, llaveStock3);
    }

    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(llaveStock3.stock);
  });

  it('clasifica correctamente la disponibilidad en Disponible (>5), Stock bajo (1-5) y Agotado (0)', () => {
    expect(getStockStatus(12)).toBe('available');
    expect(getStockStatus(6)).toBe('available');
    expect(getStockStatus(5)).toBe('low_stock');
    expect(getStockStatus(1)).toBe('low_stock');
    expect(getStockStatus(0)).toBe('out_of_stock');
  });

  it('normaliza búsquedas sin distinguir mayúsculas ni acentos en nombre, SKU, marca y ubicación', () => {
    const filterProducts = (query: string) => {
      const term = normalizeSearchText(query);
      return INITIAL_PRODUCTS.filter(
        (p) =>
          normalizeSearchText(p.name).includes(term) ||
          normalizeSearchText(p.sku).includes(term) ||
          normalizeSearchText(p.category).includes(term) ||
          normalizeSearchText(p.brand).includes(term) ||
          normalizeSearchText(p.location).includes(term)
      );
    };

    expect(filterProducts('vinilica')).toHaveLength(1);
    expect(filterProducts('CINTA METRICA')).toHaveLength(1);
    expect(filterProducts('her-pin-006')).toHaveLength(1);
    expect(filterProducts('tarima 04')).toHaveLength(1);
  });

  it('valida restricciones estrictas de cobro para Efectivo, Tarjeta y Transferencia', () => {
    expect(isPaymentAuthorized('Efectivo', 500, 499.99, '')).toBe(false);
    expect(isPaymentAuthorized('Efectivo', 500, 500, '')).toBe(true);
    expect(isPaymentAuthorized('Transferencia', 500, 0, '   ')).toBe(false);
    expect(isPaymentAuthorized('Transferencia', 500, 0, 'SPEI-99812')).toBe(true);
    expect(isPaymentAuthorized('Tarjeta', 500, 0, '')).toBe(true);
  });
});