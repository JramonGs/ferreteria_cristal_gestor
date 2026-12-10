import { useCallback, useEffect, useState } from 'react';
import type { ActiveView, CartItem, Product, Sale ,ToastNotification } from './types';
import { INITIAL_PRODUCTS as initialProducts } from './data/products';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { POSView } from './components/POSView';
import { ConfirmationModal } from './components/ConfirmationModal';
import { TicketView } from './components/TicketView';
import { CartDrawer } from './components/CartDrawer';
import { Toast } from './components/Toast';
import { SideMenu } from './components/SideMenu';

const CART_STORAGE_KEY = 'fc_pos_cart_v1';
const LAST_SALE_STORAGE_KEY = 'fc_pos_last_sale_v1';

function loadCartFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CartItem[];
  } catch {
    return [];
  }
}

function loadLastSaleFromStorage(): Sale | null {
  try {
    const raw = window.localStorage.getItem(LAST_SALE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || !('folio' in parsed)) {
      return null;
    }
    return parsed as Sale;
  } catch {
    return null;
  }
}

export function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>(loadCartFromStorage);
  const [sales, setSales] = useState<Sale[]>([]);
  const [lastSale, setLastSale] = useState<Sale | null>(loadLastSaleFromStorage);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastNotification | null>(null);

const showToast = useCallback(
    (message: string, type: ToastNotification['type'] = 'info') => {
      setToast({
        id: Date.now(),
        message,
        type,
      });
    },
    []
  );

const dismissToast = useCallback(() => {
  setToast(null);
}, []);

useEffect(() => {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignorar fallos de cuota o modo privado restringido
  }
}, [cart]);

useEffect(() => {
  try {
    if (lastSale) {
      window.localStorage.setItem(LAST_SALE_STORAGE_KEY, JSON.stringify(lastSale));
    } else {
      window.localStorage.removeItem(LAST_SALE_STORAGE_KEY);
    }
  } catch {
    // Ignorar fallos de almacenamiento local
  }
}, [lastSale]);

  const handleNavigate = (nextView: ActiveView) => {
  setIsMenuOpen(false);
  setIsCartOpen(false);
  if (nextView === activeView) return;
  setActiveView(nextView);
};

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id
      );

      if (existingIndex === -1) {
        return [...prevCart, { product, quantity: 1 }];
      }

      const currentItem = prevCart[existingIndex];
      if (currentItem.quantity >= product.stock) {
        return prevCart;
      }

      const updatedCart = [...prevCart];
      updatedCart[existingIndex] = {
        ...currentItem,
        quantity: currentItem.quantity + 1,
      };
      return updatedCart;
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product.id !== productId) return item;
        const clampedQuantity = Math.max(
          1,
          Math.min(item.product.stock, quantity)
        );
        return { ...item, quantity: clampedQuantity };
      })
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.product.id !== productId)
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

const handleConfirmSale = (sale: Sale) => {
  // 1. Descontar existencias vendidas del inventario actual
  setProducts((prevProducts) =>
    prevProducts.map((product) => {
      const soldItem = sale.items.find(
        (item) => item.product.id === product.id
      );
      if (!soldItem) return product;

      return {
        ...product,
        stock: Math.max(0, product.stock - soldItem.quantity),
      };
    })
  );

  // 2. Registrar la operación en el turno y guardar como último comprobante
  setSales((prevSales) => [sale, ...prevSales]);
  setLastSale(sale);

  // 3. Vaciar el carrito y cerrar el modal de confirmación
  setCart([]);
  setIsCheckoutOpen(false);

  // 4. Redirigir a la vista de ticket y notificar éxito
  setActiveView('ticket');
  showToast('La venta se registró correctamente', 'success');
};

  const totalCartUnits = cart.reduce((acc, item) => acc + item.quantity, 0);
  const lowStockProducts = products.filter((product) => product.stock <= 5);

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F5F7] text-[#172033]">
      <Header
        cartCount={totalCartUnits}
        lowStockProducts={lowStockProducts}
        isMenuOpen={isMenuOpen}
        onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateHome={() => handleNavigate('home')}
        onSelectLowStockProduct={(product) => {
          setSearchQuery(product.sku);
          handleNavigate('results');
        }}
      />

      <SideMenu
  isOpen={isMenuOpen}
  activeView={activeView}
  onClose={() => setIsMenuOpen(false)}
  onNavigate={handleNavigate}
  onShowToast={showToast}
/>

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            products={products}
            sales={sales}
            lastSale={lastSale}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'results' && (
          <ResultsView
            products={products}
            cart={cart}
            searchQuery={searchQuery}
            onAddToCart={handleAddToCart}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {activeView === 'pos' && (
          <POSView
            products={products}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onProceedToCheckout={() => setIsCheckoutOpen(true)}
          />
        )}

        {activeView === 'ticket' && (
          <TicketView sale={lastSale} onNavigate={handleNavigate} />
        )}
      </main>

      <ConfirmationModal
        isOpen={isCheckoutOpen}
        cart={cart}
        products={products}
        onClose={() => setIsCheckoutOpen(false)}
        onConfirmSale={handleConfirmSale}
      />

      <CartDrawer
        isOpen={isCartOpen}
        cart={cart}
        products={products}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        onNavigateToPOS={() => handleNavigate('pos')}
      />

      <Footer />

      <Toast toast={toast} onClose={dismissToast} />
    
    </div>
  );
}

export default App;