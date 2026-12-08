import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { ActiveView, CartItem, Product, Sale } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { POSView } from './components/POSView';
import { CheckoutModal } from './components/CheckoutModal';
import { LoginView } from './components/LoginView';
import { isSupabaseConfigured, supabase } from './services/supabase';
import {
  createSale,
  loadCart,
  saveCart,
  seedInitialCatalog,
  subscribeProducts,
  subscribeTodaySales,
  type CheckoutPayment,
} from './services/supabase-data';

type StaffRole = 'admin' | 'cashier';

interface StaffProfile {
  role: StaffRole;
}

export function App() {
  if (!isSupabaseConfigured || !supabase) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] p-6 text-[#172033]">
        <section className="max-w-xl rounded-xl border border-[#E5E7EB] bg-white p-8">
          <h1 className="text-xl font-bold">Configura Supabase</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.local.
            Consulta la sección Supabase del README para desplegar el esquema y
            crear la cuenta administradora.
          </p>
        </section>
      </main>
    );
  }

  return <AuthenticationGate />;
}

function AuthenticationGate() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StaffProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [accessError, setAccessError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setProfile(null);
      setAccessError('');
      setAuthLoading(false);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAccessError(error.message);
        }
        setUser(data.session?.user ?? null);
        setAuthLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setAccessError(
          error instanceof Error
            ? error.message
            : 'No se pudo restaurar la sesión.'
        );
        setAuthLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || !supabase) return;
    const client = supabase;
    let active = true;

    const loadProfile = async () => {
      try {
        const { data, error } = await client
          .from('profiles')
          .select('role, active')
          .eq('id', user.id)
          .maybeSingle();
        if (!active) return;
        if (error) {
          setAccessError(error.message);
          setProfile(null);
          return;
        }
        if (
          !data ||
          !data.active ||
          (data.role !== 'admin' && data.role !== 'cashier')
        ) {
          setAccessError(
            'Tu cuenta no tiene un perfil activo de administrador o cajero.'
          );
          setProfile(null);
          return;
        }

        setProfile({ role: data.role });
      } catch (error: unknown) {
        if (active) {
          setAccessError(
            error instanceof Error
              ? error.message
              : 'No se pudo validar el perfil de usuario.'
          );
        }
      }
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading || (user && !profile && !accessError)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] text-sm text-[#64748B]">
        Conectando con Supabase...
      </main>
    );
  }

  if (!user) return <LoginView />;

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F3F5F7] p-6 text-[#172033]">
        <section className="max-w-md rounded-xl border border-[#E5E7EB] bg-white p-8 text-center">
          <h1 className="text-lg font-bold">Acceso no autorizado</h1>
          <p className="mt-2 text-sm text-[#A52A38]" role="alert">
            {accessError || 'No se pudo validar el perfil de usuario.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (supabase) void supabase.auth.signOut();
            }}
            className="mt-5 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Cerrar sesión
          </button>
        </section>
      </main>
    );
  }

  return (
    <POSApplication
      user={user}
      profile={profile}
      onSignOut={async () => {
        if (!supabase) return;
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      }}
    />
  );
}

interface POSApplicationProps {
  user: User;
  profile: StaffProfile;
  onSignOut: () => Promise<void>;
}

function POSApplication({ user, profile, onSignOut }: POSApplicationProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isCartLoaded, setIsCartLoaded] = useState(false);
  const [cartLoadingError, setCartLoadingError] = useState('');
  const [dataError, setDataError] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [isSeedingCatalog, setIsSeedingCatalog] = useState(false);
  const lastPersistedCart = useRef<string | null>(null);
  const pendingCartSave = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribeProducts = subscribeProducts(
      (nextProducts) => {
        setProducts(nextProducts);
        setIsLoadingProducts(false);
        setDataError('');
        setCart((currentCart) =>
          currentCart.flatMap((item) => {
            const currentProduct = nextProducts.find(
              (product) => product.id === item.product.id
            );
            if (!currentProduct || currentProduct.stock <= 0) return [];
            return [
              {
                product: currentProduct,
                quantity: Math.min(item.quantity, currentProduct.stock),
              },
            ];
          })
        );
      },
      (error) => {
        setDataError(error.message);
        setIsLoadingProducts(false);
      }
    );
    const unsubscribeSales = subscribeTodaySales(
      (nextSales) => {
        setSales(nextSales);
        setLastSale(nextSales[0] ?? null);
      },
      (error) => setDataError(error.message)
    );

    return () => {
      unsubscribeProducts();
      unsubscribeSales();
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadCart(user)
      .then((savedCart) => {
        if (!active) return;
        setCart(savedCart);
        lastPersistedCart.current = JSON.stringify(savedCart);
        setCartLoadingError('');
        setIsCartLoaded(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error
            ? error.message
            : 'No se pudo cargar el carrito desde Supabase.';
        setDataError(message);
        setCartLoadingError(message);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!isCartLoaded) return;

    const serializedCart = JSON.stringify(cart);
    if (lastPersistedCart.current === serializedCart) return;
    lastPersistedCart.current = serializedCart;

    pendingCartSave.current = window.setTimeout(() => {
      pendingCartSave.current = null;
      saveCart(cart).catch((error: unknown) => {
        lastPersistedCart.current = null;
        setDataError(
          error instanceof Error
            ? error.message
            : 'No se pudo guardar el carrito en Supabase.'
        );
      });
    }, 250);

    return () => {
      if (pendingCartSave.current !== null) {
        window.clearTimeout(pendingCartSave.current);
        pendingCartSave.current = null;
      }
    };
  }, [cart, isCartLoaded]);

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
      if (currentItem.quantity >= product.stock) return prevCart;

      const updatedCart = [...prevCart];
      updatedCart[existingIndex] = {
        ...currentItem,
        product,
        quantity: currentItem.quantity + 1,
      };
      return updatedCart;
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product.id !== productId) return item;
        const currentProduct =
          products.find((product) => product.id === productId) ?? item.product;
        const clampedQuantity = Math.max(
          1,
          Math.min(currentProduct.stock, quantity)
        );
        return { product: currentProduct, quantity: clampedQuantity };
      })
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.product.id !== productId)
    );
  };

  const handleCheckout = async (payment: CheckoutPayment) => {
    if (pendingCartSave.current !== null) {
      window.clearTimeout(pendingCartSave.current);
      pendingCartSave.current = null;
    }
    setIsSubmittingSale(true);
    setCheckoutError('');
    try {
      const sale = await createSale(cart, user, payment);
      setLastSale(sale);
      setSales((currentSales) => [sale, ...currentSales]);
      setCart([]);
      setIsCheckoutOpen(false);
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : 'No se pudo registrar la venta.'
      );
    } finally {
      setIsSubmittingSale(false);
    }
  };

  const handleSeedCatalog = async () => {
    setIsSeedingCatalog(true);
    setDataError('');
    try {
      await seedInitialCatalog();
    } catch (error) {
      setDataError(
        error instanceof Error
          ? error.message
          : 'No se pudo cargar el catálogo inicial.'
      );
    } finally {
      setIsSeedingCatalog(false);
    }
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

      <div className="flex items-center justify-end gap-3 border-b border-[#E5E7EB] bg-white px-4 py-2 text-xs text-[#64748B] sm:px-6 lg:px-8">
        <span>{user.email}</span>
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="font-semibold text-[#1D5D8F] hover:underline"
        >
          Cerrar sesión
        </button>
      </div>

      {dataError && (
        <div
          className="mx-auto mt-4 w-full max-w-7xl rounded-lg bg-[#C83E4D]/10 px-4 py-3 text-sm text-[#A52A38]"
          role="alert"
        >
          Error de Supabase: {dataError}
        </div>
      )}

      <main className="flex-1">
        {cartLoadingError ? (
          <section className="mx-auto max-w-3xl px-4 py-12">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center">
              <h1 className="text-lg font-bold">No se pudo cargar el carrito</h1>
              <p className="mt-2 text-sm text-[#A52A38]" role="alert">
                {cartLoadingError}
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Reintentar
              </button>
            </div>
          </section>
        ) : isLoadingProducts || !isCartLoaded ? (
          <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-[#64748B]">
            Cargando datos desde Supabase...
          </div>
        ) : products.length === 0 ? (
          <section className="mx-auto max-w-3xl px-4 py-12 text-center">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-8">
              <h1 className="text-lg font-bold">Catálogo vacío</h1>
              <p className="mt-2 text-sm text-[#64748B]">
                No hay productos en Supabase todavía.
              </p>
              {profile.role === 'admin' && (
                <button
                  type="button"
                  disabled={isSeedingCatalog}
                  onClick={() => void handleSeedCatalog()}
                  className="mt-5 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {isSeedingCatalog
                    ? 'Cargando catálogo...'
                    : 'Cargar catálogo inicial'}
                </button>
              )}
            </div>
          </section>
        ) : (
          <>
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
                onClearCart={() => setCart([])}
                onProceedToCheckout={() => {
                  setCheckoutError('');
                  setIsCheckoutOpen(true);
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
                  {lastSale ? (
                    <p className="mt-2 text-sm text-[#64748B]">
                      {lastSale.items.length} partida(s) ·{' '}
                      {lastSale.paymentMethod} ·{' '}
                      {new Intl.NumberFormat('es-MX', {
                        style: 'currency',
                        currency: 'MXN',
                      }).format(lastSale.total)}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-[#64748B]">
                      Las ventas confirmadas se guardan en Supabase.
                    </p>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
      {isCheckoutOpen && (
        <CheckoutModal
          cart={cart}
          isSubmitting={isSubmittingSale}
          errorMessage={checkoutError}
          onCancel={() => setIsCheckoutOpen(false)}
          onConfirm={handleCheckout}
        />
      )}
    </div>
  );
}

export default App;
