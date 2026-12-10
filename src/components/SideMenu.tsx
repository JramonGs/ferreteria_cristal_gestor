import { useEffect } from 'react';
import type { ActiveView, ToastNotification } from '../types';
import {
  BarChart3,
  Boxes,
  FileText,
  Home,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  X,
} from 'lucide-react';

interface SideMenuProps {
  isOpen: boolean;
  activeView: ActiveView;
  onClose: () => void;
  onNavigate: (view: ActiveView) => void;
  onShowToast: (message: string, type?: ToastNotification['type']) => void;
}

interface ActiveNavItem {
  id: ActiveView;
  label: string;
  Icon: typeof Home;
}

interface PendingModuleItem {
  id: string;
  label: string;
  Icon: typeof Package;
}

const ACTIVE_NAV_ITEMS: ActiveNavItem[] = [
  { id: 'home', label: 'Inicio', Icon: Home },
  { id: 'results', label: 'Inventario', Icon: Boxes },
  { id: 'pos', label: 'Punto de venta', Icon: ShoppingCart },
  { id: 'ticket', label: 'Último ticket', Icon: Receipt },
];

const PENDING_MODULES: PendingModuleItem[] = [
  { id: 'productos', label: 'Productos', Icon: Package },
  { id: 'proveedores', label: 'Proveedores', Icon: Truck },
  { id: 'clientes', label: 'Clientes', Icon: Users },
  { id: 'reportes', label: 'Reportes', Icon: BarChart3 },
  { id: 'configuracion', label: 'Configuración', Icon: Settings },
];

export function SideMenu({
  isOpen,
  activeView,
  onClose,
  onNavigate,
  onShowToast,
}: SideMenuProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelectActiveView = (view: ActiveView) => {
    onNavigate(view);
    onClose();
  };

  const handleSelectPendingModule = (label: string) => {
    onShowToast(
      `El módulo "${label}" estará disponible en una próxima actualización.`,
      'info'
    );
    onClose();
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-40 transition-opacity duration-200 print:hidden ${
        isOpen
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Overlay oscuro (cierre al hacer clic fuera) */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#071426]/70 backdrop-blur-[1px]"
      />

      {/* Panel lateral izquierdo */}
      <aside
        id="main-side-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menú principal de navegación"
        className={`relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#0B1F3A] text-white shadow-2xl transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Cabecera institucional */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F6C445] text-sm font-extrabold text-[#071426]">
              FC
            </span>
            <div>
              <p className="text-sm font-bold leading-tight">
                Ferretería Cristal
              </p>
              <p className="text-[11px] text-white/70">Navegación del sistema</p>
            </div>
          </div>

          <button
            type="button"
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            aria-label="Cerrar menú lateral"
            className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white focus:ring-2 focus:ring-[#F6C445] focus:outline-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          <div>
            <p className="px-3 text-[11px] font-semibold tracking-wider text-[#F6C445] uppercase">
              Operación en Mostrador
            </p>
            <ul className="mt-2 space-y-1">
              {ACTIVE_NAV_ITEMS.map(({ id, label, Icon }) => {
                const isCurrent = activeView === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={() => handleSelectActiveView(id)}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors focus:ring-2 focus:ring-[#F6C445] focus:outline-none ${
                        isCurrent
                          ? 'bg-[#1D5D8F] text-white'
                          : 'text-white/85 hover:bg-[#143A63] hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isCurrent ? 'text-[#F6C445]' : 'text-white/70'
                        }`}
                      />
                      <span>{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Módulos administrativos en desarrollo */}
          <div className="border-t border-white/10 pt-4">
            <p className="px-3 text-[11px] font-semibold tracking-wider text-white/60 uppercase">
              Gestión Administrativa
            </p>
            <ul className="mt-2 space-y-1">
              {PENDING_MODULES.map(({ id, label, Icon }) => (
                <li key={id}>
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => handleSelectPendingModule(label)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white/75 transition-colors hover:bg-[#143A63] hover:text-white focus:ring-2 focus:ring-[#F6C445] focus:outline-none"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0 text-white/60" />
                      <span>{label}</span>
                    </span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/70">
                      Pronto
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Pie del menú */}
        <div className="border-t border-white/10 bg-[#071426] px-5 py-3 text-xs text-white/70">
          <div className="flex items-center gap-2">
            <FileText className="h-3.5 w-3.5 text-[#F6C445]" />
            <span>Caja Principal · v1.0.0</span>
          </div>
        </div>
      </aside>
    </div>
  );
}