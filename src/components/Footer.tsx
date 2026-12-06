import type { MouseEvent } from 'react';

export interface FooterProps {
  onShowInfo?: (title: string) => void;
}

export function Footer({ onShowInfo }: FooterProps) {
  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    label: string
  ) => {
    if (onShowInfo) {
      event.preventDefault();
      onShowInfo(label);
    }
  };

  return (
    <footer className="w-full bg-[#071426] text-slate-300 border-t border-[#143A63] mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
        {/* Aviso institucional */}
        <div className="text-center md:text-left">
          <p className="font-semibold text-white">Ferretería Cristal SA de CV 2026</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Sistema Administrativo, Inventario y Punto de Venta
          </p>
        </div>

        {/* Enlaces legales y soporte */}
        <nav
          aria-label="Enlaces institucionales"
          className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-xs md:text-sm"
        >
          <a
            href="#aviso-privacidad"
            onClick={(e) => handleLinkClick(e, 'Aviso de privacidad')}
            className="text-slate-300 hover:text-[#F6C445] focus:outline-none focus:underline transition-colors"
          >
            Aviso de privacidad
          </a>
          <a
            href="#terminos"
            onClick={(e) => handleLinkClick(e, 'Términos y condiciones')}
            className="text-slate-300 hover:text-[#F6C445] focus:outline-none focus:underline transition-colors"
          >
            Términos
          </a>
          <a
            href="#soporte"
            onClick={(e) => handleLinkClick(e, 'Soporte técnico')}
            className="text-slate-300 hover:text-[#F6C445] focus:outline-none focus:underline transition-colors"
          >
            Soporte
          </a>
        </nav>

        {/* Redes sociales */}
        <div className="flex items-center gap-3">
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook de Ferretería Cristal"
            className="px-3 py-1.5 rounded-md bg-[#0B1F3A] hover:bg-[#143A63] text-xs font-medium text-slate-200 hover:text-white border border-[#143A63] focus:outline-none focus:ring-2 focus:ring-[#F6C445] transition-colors"
          >
            Facebook
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de Ferretería Cristal"
            className="px-3 py-1.5 rounded-md bg-[#0B1F3A] hover:bg-[#143A63] text-xs font-medium text-slate-200 hover:text-white border border-[#143A63] focus:outline-none focus:ring-2 focus:ring-[#F6C445] transition-colors"
          >
            Instagram
          </a>
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp de Ferretería Cristal"
            className="px-3 py-1.5 rounded-md bg-[#198754]/20 hover:bg-[#198754]/30 text-xs font-medium text-emerald-300 hover:text-white border border-[#198754]/40 focus:outline-none focus:ring-2 focus:ring-[#F6C445] transition-colors"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
