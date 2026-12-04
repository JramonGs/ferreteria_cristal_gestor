import type { Product, StockStatus } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    sku: 'HER-TAL-001',
    name: 'Taladro percutor 1/2"',
    category: 'Herramientas Eléctricas',
    brand: 'Truper',
    location: 'Pasillo A Estante 03 Nivel 2',
    stock: 12,
    price: 1899,
  },
  {
    id: 'prod-002',
    sku: 'HER-MAR-002',
    name: 'Martillo uña 16 oz',
    category: 'Herramientas Manuales',
    brand: 'Pretul',
    location: 'Pasillo A Estante 01 Nivel 1',
    stock: 25,
    price: 219,
  },
  {
    id: 'prod-003',
    sku: 'MAT-CEM-003',
    name: 'Cemento gris 50 kg',
    category: 'Materiales de Construcción',
    brand: 'Cruz Azul',
    location: 'Patio Zona C Tarima 04',
    stock: 4,
    price: 249,
  },
  {
    id: 'prod-004',
    sku: 'PIN-VIN-004',
    name: 'Pintura vinílica blanca 19 L',
    category: 'Pinturas y Acabados',
    brand: 'Comex',
    location: 'Pasillo C Estante 06 Nivel 1',
    stock: 7,
    price: 1690,
  },
  {
    id: 'prod-005',
    sku: 'FIJ-TOR-005',
    name: 'Caja de tornillos 1"',
    category: 'Fijaciones',
    brand: 'Fiero',
    location: 'Pasillo B Gaveta 12 Nivel 3',
    stock: 0,
    price: 145,
  },
  {
    id: 'prod-006',
    sku: 'HER-PIN-006',
    name: 'Pinzas de electricista 8"',
    category: 'Herramientas Manuales',
    brand: 'Klein Tools',
    location: 'Pasillo A Estante 04 Nivel 2',
    stock: 9,
    price: 385,
  },
  {
    id: 'prod-007',
    sku: 'MED-CIN-007',
    name: 'Cinta métrica 5 m',
    category: 'Medición',
    brand: 'Stanley',
    location: 'Pasillo A Estante 05 Nivel 1',
    stock: 18,
    price: 179,
  },
  {
    id: 'prod-008',
    sku: 'HER-LLA-008',
    name: 'Llave ajustable 10"',
    category: 'Herramientas Manuales',
    brand: 'Urrea',
    location: 'Pasillo A Estante 02 Nivel 2',
    stock: 3,
    price: 429,
  },
];

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return 'Agotado';
  if (stock <= 5) return 'Bajo';
  return 'Disponible';
}