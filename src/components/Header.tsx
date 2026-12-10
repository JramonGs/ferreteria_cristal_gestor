import { useState, useRef, useEffect } from 'react';
import { Menu, ShoppingCart, Bell, AlertTriangle, Package } from 'lucide-react';
import type { Product } from '../types';
import { getStockStatus } from '../utils/formatters';

export interface HeaderProps {
  cartCount: number;
  lowStockProducts: Product[];
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onOpenCart: () => void;
  onNavigateHome: () => void;
  onSelectLowStockProduct?: (product: Product) => void;
}

export function Header({
  cartCount,
  lowStockProducts,
  isMenuOpen,
  onToggleMenu,
  onOpenCart,
  onNavigateHome,
  onSelectLowStockProduct,
}: HeaderProps) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-15 h-[72px] w-full bg-[#0B1F3A] text-white shadow-md border-b border-[#143A63] px-4 md:px-6 flex items-center justify-between">
      {/* Izquierda: Botón Menú y Marca */}
      <div className="flex items-center gap-3 md:gap-4">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="main-side-menu-drawer"
          aria-label="Abrir menú de navegación"
          className="p-2 rounded-lg text-white hover:bg-[#143A63] focus:outline-none focus:ring-2 focus:ring-[#F6C445] transition-colors cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-[#F6C445] rounded-lg p-1 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-[#F6C445] text-[#0B1F3A] font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm">
            FC
          </div>
          <div className="leading-tight">
            <span className="block text-base md:text-lg font-bold tracking-tight text-white">
              Ferretería Cristal
            </span>
            <span className="block text-xs text-slate-300 hidden sm:block">
              Administración e inventario
            </span>
          </div>
        </button>
      </div>

      {/* Derecha: Notificaciones, Carrito y Usuario */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Panel de Notificaciones de Stock Bajo (PB-009) */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => setIsNotificationsOpen((prev) => !prev)}
            aria-expanded={isNotificationsOpen}
            aria-label={`Notificaciones de stock bajo (${lowStockProducts.length})`}
            className="relative p-2 rounded-lg text-slate-200 hover:text-white hover:bg-[#143A63] focus:outline-none focus:ring-2 focus:ring-[#F6C445] transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {lowStockProducts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#F59E0B] ring-2 ring-[#0B1F3A]" />
            )}
          </button>

          {isNotificationsOpen && (
            <div
              role="region"
              aria-label="Alertas de inventario"
              className="absolute right-0 mt-2 w-80 bg-white text-[#172033] rounded-xl shadow-xl border border-[#E5E7EB] overflow-hidden z-30"
            >
              <div className="bg-[#0B1F3A] text-white px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#F6C445]" />
                  Alertas de Stock Bajo
                </span>
                <span className="text-xs bg-[#143A63] px-2 py-0.5 rounded-full text-[#F6C445] font-medium">
                  {lowStockProducts.length}
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
                {lowStockProducts.length === 0 ? (
                  <div className="p-4 text-center text-sm text-[#64748B]">
                    No hay productos con stock bajo en este momento.
                  </div>
                ) : (
                  lowStockProducts.map((product) => {
                    const status = getStockStatus(product.stock);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          onSelectLowStockProduct?.(product);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F3F5F7] transition-colors flex items-start justify-between gap-3 cursor-pointer focus:outline-none focus:bg-[#F3F5F7]"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Package className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                          <div className="truncate">
                            <p className="text-sm font-medium text-[#172033] truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#64748B]">
                              SKU: {product.sku} · {product.location}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            status === 'Agotado'
                              ? 'bg-[#C83E4D]/15 text-[#C83E4D]'
                              : 'bg-[#F59E0B]/20 text-[#B45309]'
                          }`}
                        >
                          {status === 'Agotado' ? 'Agotado' : `${product.stock} uds`}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Botón Carrito con Badge Dinámico */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Abrir carrito con ${cartCount} unidades`}
          className="relative inline-flex items-center p-2 rounded-lg text-slate-200 hover:text-white hover:bg-[#143A63] focus:outline-none focus:ring-2 focus:ring-[#F6C445] transition-colors cursor-pointer"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="ml-1.5 inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-[#0B1F3A] bg-[#F6C445] rounded-full">
            {cartCount}
          </span>
        </button>

        {/* Bloque de Usuario AD */}
        <div className="flex items-center gap-2.5 pl-2 md:pl-4 border-l border-[#143A63]">
          <div className="w-9 h-9 rounded-full bg-[#143A63] border border-[#1D5D8F] text-[#F6C445] font-bold text-sm flex items-center justify-center shrink-0">
            AD
          </div>
          <div className="hidden lg:block leading-tight">
            <p className="text-sm font-semibold text-white">Administrador</p>
            <p className="text-xs text-slate-300">Caja principal</p>
          </div>
        </div>
      </div>
    </header>
  );
}
