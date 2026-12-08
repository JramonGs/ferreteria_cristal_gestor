import type { User } from '@supabase/supabase-js';
import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_PRODUCTS } from '../data/products';
import type { CartItem, Product, Sale } from '../types';
import type { Database, Json } from './database.types';
import { supabase } from './supabase';

export interface CheckoutPayment {
  method: Sale['paymentMethod'];
  amountReceived: number;
  paymentReference?: string;
}

type Client = SupabaseClient<Database>;
type ProductRow = Database['public']['Tables']['products']['Row'];
type SaleRow = Database['public']['Tables']['sales']['Row'];
type SaleItemRow = Database['public']['Tables']['sale_items']['Row'];

let cartOperationQueue: Promise<void> = Promise.resolve();

function enqueueCartOperation<T>(operation: () => Promise<T>): Promise<T> {
  const result = cartOperationQueue.then(operation);
  cartOperationQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

function getClient(): Client {
  if (!supabase) {
    throw new Error('Supabase no está configurado para este entorno.');
  }
  return supabase;
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    brand: row.brand,
    location: row.location,
    stock: row.stock,
    price: Number(row.price),
  };
}

function toSale(row: SaleRow, rows: SaleItemRow[]): Sale {
  return {
    folio: row.folio,
    date: row.created_at,
    cashier: row.cashier_name,
    items: rows.map((item) => ({
      product: {
        id: item.product_id,
        sku: item.sku,
        name: item.product_name,
        category: item.product_category,
        brand: item.brand,
        location: item.location,
        stock: item.quantity,
        price: Number(item.unit_price),
      },
      quantity: item.quantity,
    })),
    subtotal: Number(row.subtotal),
    iva: Number(row.iva),
    total: Number(row.total),
    paymentMethod: row.payment_method,
    ...(row.payment_reference
      ? { paymentReference: row.payment_reference }
      : {}),
    amountReceived: Number(row.amount_received),
    change: Number(row.change_amount),
  };
}

function isJsonObject(
  value: Json
): value is { [key: string]: Json | undefined } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readSaleResult(value: Json, userId: string): Sale {
  if (!isJsonObject(value) || !Array.isArray(value.items)) {
    throw new Error('Supabase devolvió una venta con formato inválido.');
  }

  const { folio, cashier_id, cashier_name, created_at, payment_method } = value;
  const { subtotal, iva, total, amount_received, change_amount } = value;
  if (
    typeof folio !== 'string' ||
    cashier_id !== userId ||
    typeof cashier_name !== 'string' ||
    typeof created_at !== 'string' ||
    (payment_method !== 'Efectivo' &&
      payment_method !== 'Tarjeta' &&
      payment_method !== 'Transferencia') ||
    typeof subtotal !== 'number' ||
    !Number.isFinite(subtotal) ||
    typeof iva !== 'number' ||
    !Number.isFinite(iva) ||
    typeof total !== 'number' ||
    !Number.isFinite(total) ||
    typeof amount_received !== 'number' ||
    !Number.isFinite(amount_received) ||
    typeof change_amount !== 'number' ||
    !Number.isFinite(change_amount)
  ) {
    throw new Error('Supabase devolvió campos de venta inválidos.');
  }

  const items = value.items.map((item): CartItem => {
    if (
      typeof item !== 'object' ||
      item === null ||
      Array.isArray(item) ||
      typeof item.product_id !== 'string' ||
      typeof item.sku !== 'string' ||
      typeof item.product_name !== 'string' ||
      typeof item.product_category !== 'string' ||
      typeof item.brand !== 'string' ||
      typeof item.location !== 'string' ||
      typeof item.quantity !== 'number' ||
      typeof item.unit_price !== 'number'
    ) {
      throw new Error('Supabase devolvió una partida de venta inválida.');
    }

    return {
      product: {
        id: item.product_id,
        sku: item.sku,
        name: item.product_name,
        category: item.product_category,
        brand: item.brand,
        location: item.location,
        stock: item.quantity,
        price: item.unit_price,
      },
      quantity: item.quantity,
    };
  });

  return {
    folio,
    date: created_at,
    cashier: cashier_name,
    items,
    subtotal,
    iva,
    total,
    paymentMethod: payment_method,
    ...(typeof value.payment_reference === 'string'
      ? { paymentReference: value.payment_reference }
      : {}),
    amountReceived: amount_received,
    change: change_amount,
  };
}

function readProductSnapshot(value: Json): Product {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    typeof value.id !== 'string' ||
    typeof value.sku !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.category !== 'string' ||
    typeof value.brand !== 'string' ||
    typeof value.location !== 'string' ||
    typeof value.stock !== 'number' ||
    typeof value.price !== 'number'
  ) {
    throw new Error('El carrito guardado contiene un producto inválido.');
  }

  return {
    id: value.id,
    sku: value.sku,
    name: value.name,
    category: value.category,
    brand: value.brand,
    location: value.location,
    stock: value.stock,
    price: value.price,
  };
}

async function loadProducts(client: Client): Promise<Product[]> {
  const { data, error } = await client
    .from('products')
    .select('*')
    .order('sku');
  if (error) throw error;
  return data.map(toProduct);
}

export function subscribeProducts(
  onProducts: (products: Product[]) => void,
  onError: (error: Error) => void
): () => void {
  const client = getClient();
  let active = true;
  const refresh = async () => {
    try {
      const products = await loadProducts(client);
      if (active) onProducts(products);
    } catch (error) {
      if (active) {
        onError(
          error instanceof Error ? error : new Error('No se pudo leer el catálogo.')
        );
      }
    }
  };

  const channel: RealtimeChannel = client
    .channel('products-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'products' },
      () => void refresh()
    )
    .subscribe((status, error) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError(error ?? new Error('No fue posible conectar con Supabase Realtime.'));
      }
    });

  void refresh();
  return () => {
    active = false;
    void client.removeChannel(channel);
  };
}

async function loadTodaySales(client: Client): Promise<Sale[]> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const { data: sales, error: salesError } = await client
    .from('sales')
    .select('*')
    .gte('created_at', startOfDay.toISOString())
    .order('created_at', { ascending: false });
  if (salesError) throw salesError;
  if (sales.length === 0) return [];

  const { data: saleItems, error: itemsError } = await client
    .from('sale_items')
    .select('*')
    .in(
      'sale_id',
      sales.map((sale) => sale.id)
    );
  if (itemsError) throw itemsError;

  return sales.map((sale) =>
    toSale(
      sale,
      saleItems.filter((item) => item.sale_id === sale.id)
    )
  );
}

export function subscribeTodaySales(
  onSales: (sales: Sale[]) => void,
  onError: (error: Error) => void
): () => void {
  const client = getClient();
  let active = true;
  let refreshing = false;
  let refreshAgain = false;
  const refresh = async () => {
    if (refreshing) {
      refreshAgain = true;
      return;
    }

    refreshing = true;
    do {
      refreshAgain = false;
      try {
        const sales = await loadTodaySales(client);
        if (active) onSales(sales);
      } catch (error) {
        if (active) {
          onError(
            error instanceof Error
              ? error
              : new Error('No se pudo leer el historial.')
          );
        }
      }
    } while (active && refreshAgain);
    refreshing = false;
  };

  const channel: RealtimeChannel = client
    .channel('sales-changes')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'sales' },
      () => void refresh()
    )
    .subscribe((status, error) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError(error ?? new Error('No fue posible conectar con Supabase Realtime.'));
      }
    });

  void refresh();
  return () => {
    active = false;
    void client.removeChannel(channel);
  };
}

export async function loadCart(user: User): Promise<CartItem[]> {
  const { data, error } = await getClient()
    .from('cart_items')
    .select('quantity, product_snapshot')
    .eq('user_id', user.id)
    .order('product_id');
  if (error) throw error;

  return data.map((item) => ({
    product: readProductSnapshot(item.product_snapshot),
    quantity: item.quantity,
  }));
}

async function writeCart(cart: CartItem[]): Promise<void> {
  const items = cart.map((item) => ({
    product_id: item.product.id,
    quantity: item.quantity,
  })) satisfies Json[];
  const { error } = await getClient().rpc('save_cart', { p_items: items });
  if (error) throw error;
}

export function saveCart(cart: CartItem[]): Promise<void> {
  return enqueueCartOperation(() => writeCart(cart));
}

export async function createSale(
  cart: CartItem[],
  user: User,
  payment: CheckoutPayment
): Promise<Sale> {
  if (cart.length === 0) {
    throw new Error('Agrega al menos un producto antes de cobrar.');
  }

  const client = getClient();
  return enqueueCartOperation(async () => {
    await writeCart(cart);
    const { data: saleData, error: checkoutError } = await client.rpc(
      'checkout_sale',
      {
        p_items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        p_payment_method: payment.method,
        p_amount_received: payment.amountReceived,
        p_payment_reference: payment.paymentReference ?? null,
      }
    );
    if (checkoutError) throw checkoutError;
    if (!saleData) {
      throw new Error('Supabase no devolvió el resultado de la venta.');
    }

    return readSaleResult(saleData, user.id);
  });
}

export async function seedInitialCatalog(): Promise<void> {
  const client = getClient();
  const { count, error: countError } = await client
    .from('products')
    .select('id', { count: 'exact', head: true });
  if (countError) throw countError;
  if (count !== 0) {
    throw new Error('El catálogo ya tiene productos; no se aplicó la carga inicial.');
  }

  const { error } = await client.from('products').insert(
    INITIAL_PRODUCTS.map((product) => ({
      ...product,
    }))
  );
  if (error) throw error;
}
