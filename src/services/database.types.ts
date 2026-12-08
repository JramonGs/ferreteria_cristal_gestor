export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: 'admin' | 'cashier';
          active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          role?: 'admin' | 'cashier';
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          role?: 'admin' | 'cashier';
          active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          sku: string;
          name: string;
          category: string;
          brand: string;
          location: string;
          stock: number;
          price: number;
          updated_at: string;
        };
        Insert: {
          id: string;
          sku: string;
          name: string;
          category: string;
          brand: string;
          location: string;
          stock: number;
          price: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sku?: string;
          name?: string;
          category?: string;
          brand?: string;
          location?: string;
          stock?: number;
          price?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      sales: {
        Row: {
          id: string;
          folio: string;
          cashier_id: string;
          cashier_name: string;
          subtotal: number;
          iva: number;
          total: number;
          payment_method: 'Efectivo' | 'Tarjeta' | 'Transferencia';
          payment_reference: string | null;
          amount_received: number;
          change_amount: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          folio: string;
          cashier_id: string;
          cashier_name: string;
          subtotal: number;
          iva: number;
          total: number;
          payment_method: 'Efectivo' | 'Tarjeta' | 'Transferencia';
          payment_reference?: string | null;
          amount_received: number;
          change_amount: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          folio?: string;
          cashier_id?: string;
          cashier_name?: string;
          subtotal?: number;
          iva?: number;
          total?: number;
          payment_method?: 'Efectivo' | 'Tarjeta' | 'Transferencia';
          payment_reference?: string | null;
          amount_received?: number;
          change_amount?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      sale_items: {
        Row: {
          id: string;
          sale_id: string;
          product_id: string;
          sku: string;
          product_name: string;
          product_category: string;
          brand: string;
          location: string;
          quantity: number;
          unit_price: number;
          line_total: number;
        };
        Insert: {
          id?: string;
          sale_id: string;
          product_id: string;
          sku: string;
          product_name: string;
          product_category: string;
          brand: string;
          location: string;
          quantity: number;
          unit_price: number;
          line_total: number;
        };
        Update: {
          id?: string;
          sale_id?: string;
          product_id?: string;
          sku?: string;
          product_name?: string;
          product_category?: string;
          brand?: string;
          location?: string;
          quantity?: number;
          unit_price?: number;
          line_total?: number;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          user_id: string;
          product_id: string;
          quantity: number;
          product_snapshot: Json;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          product_id: string;
          quantity: number;
          product_snapshot: Json;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          product_id?: string;
          quantity?: number;
          product_snapshot?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      checkout_sale: {
        Args: {
          p_items: Json;
          p_payment_method: string;
          p_amount_received: number;
          p_payment_reference?: string | null;
        };
        Returns: Json;
      };
      save_cart: {
        Args: { p_items: Json };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
