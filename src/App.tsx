import { useState } from 'react';
import type { ActiveView, CartItem, Product, Sale } from './types';
import { INITIAL_PRODUCTS as initialProducts } from './data/products';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { POSView } from './components/POSView';
import { ConfirmationModal } from './components/ConfirmationModal';
import { TicketView } from './components/TicketView';
import { CartDrawer } from './components/CartDrawer';

export function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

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

    setSales((prevSales) => [sale, ...prevSales]);
    setLastSale(sale);
    setCart([]);
    setIsCheckoutOpen(false);
    setActiveView('ticket');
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
    </div>
  );
}

export default App;