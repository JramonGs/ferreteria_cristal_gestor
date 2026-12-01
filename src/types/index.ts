export type ActiveView = 'home' | 'results' | 'pos' | 'ticket';

export type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia';

export type StockStatus = 'Disponible' | 'Bajo' | 'Agotado';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  location: string;
  stock: number;
  price: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Sale {
  folio: string;
  date: string;
  cashier: string;
  items: CartItem[];
  subtotal: number;
  iva: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  amountReceived: number;
  change: number;
}

export type NotificationType = 'info' | 'success' | 'error';

export interface ToastNotification {
  id: number;
  type: NotificationType;
  message: string;
}