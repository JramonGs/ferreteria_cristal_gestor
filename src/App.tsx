import { useState } from 'react';
import type { ActiveView, CartItem, Product, Sale } from './types';
import { INITIAL_PRODUCTS as initialProducts } from './data/products';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { POSView } from './components/POSView';

export function App() {
  const [products] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales] = useState<Sale[]>([]);
  const [lastSale] = useState<Sale | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleNavigate = (nextView: ActiveView) => {
    setIsMenuOpen(false);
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

  const totalCartUnits = cart.reduce((acc, item) => acc + item.quantity, 0);
  const lowStockProducts = products.filter((product) => product.stock <= 5);

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F5F7] text-[#172033]">
      <Header
        cartCount={totalCartUnits}
        lowStockProducts={lowStockProducts}
        isMenuOpen={isMenuOpen}
        onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
        onOpenCart={() => handleNavigate('pos')}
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
            onProceedToCheckout={() => {
              // Se conectará con ConfirmationModal en el PR del Integrante 4
            }}
          />
        )}

        {activeView === 'ticket' && (
          <section className="mx-auto max-w-3xl px-4 py-12 text-center">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-8">
              <h2 className="text-lg font-bold text-[#172033]">
                {lastSale
                  ? `Ticket ${lastSale.folio}`
                  : 'Todavía no existe un ticket'}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Vista lista para integrar TicketView.tsx del Integrante 4.
              </p>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;