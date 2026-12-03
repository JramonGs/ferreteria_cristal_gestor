import { useMemo, useState } from 'react';
import { Plus, Filter, PackageSearch, RotateCcw } from 'lucide-react';
import type { Product, CartItem, StockStatus } from '../types';
import { normalizeSearchText, getStockStatus } from '../data/products';

type AvailabilityFilter = 'Todos' | StockStatus;

interface ResultsViewProps {
  products: Product[];
  searchQuery: string;
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onClearSearch?: () => void;
}

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

function renderStockBadge(stock: number) {
  const status = getStockStatus(stock);

  if (status === 'Agotado') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#C83E4D]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C83E4D]">
        Agotado (0)
      </span>
    );
  }

  if (status === 'Bajo') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#F59E0B]/20 px-2.5 py-0.5 text-xs font-semibold text-[#B45309]">
        Stock bajo ({stock})
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-[#198754]/15 px-2.5 py-0.5 text-xs font-semibold text-[#198754]">
      Disponible ({stock})
    </span>
  );
}

export function ResultsView({
  products,
  searchQuery,
  cart,
  onAddToCart,
  onClearSearch,
}: ResultsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('Todos');

  const categories = useMemo(() => {
    const uniqueCategories = new Set(products.map((p) => p.category));
    return Array.from(uniqueCategories).sort((a, b) => a.localeCompare(b, 'es'));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery);

    return products.filter((product) => {
      const matchesSearch =
        !normalizedQuery ||
        [product.name, product.sku, product.category, product.brand, product.location].some(
          (field) => normalizeSearchText(field).includes(normalizedQuery)
        );

      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;

      const status = getStockStatus(product.stock);
      const matchesAvailability =
        availabilityFilter === 'Todos' || status === availabilityFilter;

      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [products, searchQuery, selectedCategory, availabilityFilter]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setAvailabilityFilter('Todos');
    onClearSearch?.();
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {searchQuery.trim()
              ? `Resultados para "${searchQuery.trim()}"`
              : 'Catálogo e Inventario de Almacén'}
          </h1>
          <p className="text-sm text-[#64748B]">
            {filteredProducts.length}{' '}
            {filteredProducts.length === 1
              ? 'producto encontrado'
              : 'productos encontrados'}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white p-3 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-medium text-[#172033]">
          <Filter className="h-4 w-4 text-[#1D5D8F]" />
          <span>Filtros:</span>
        </div>

        <select
          aria-label="Filtrar por categoría"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-md border border-[#E5E7EB] bg-[#F3F5F7] px-3 py-1.5 text-sm text-[#172033] focus:border-[#1D5D8F] focus:outline-none"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por disponibilidad"
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
          className="rounded-md border border-[#E5E7EB] bg-[#F3F5F7] px-3 py-1.5 text-sm text-[#172033] focus:border-[#1D5D8F] focus:outline-none"
        >
          <option value="Todos">Todas las existencias</option>
          <option value="Disponible">Disponible (&gt; 5)</option>
          <option value="Bajo">Stock bajo (1-5)</option>
          <option value="Agotado">Agotado (0)</option>
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E5E7EB] bg-white px-6 py-12 text-center shadow-sm">
          <PackageSearch className="mb-3 h-12 w-12 text-[#64748B]" />
          <h2 className="text-lg font-semibold text-[#172033]">
            No encontramos productos
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#64748B]">
            No hay artículos que coincidan con los filtros seleccionados o el término de búsqueda.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#143A63]"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white shadow-sm">
          <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-sm">
            <thead className="bg-[#0B1F3A] text-white">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Producto</th>
                <th className="px-4 py-3.5 font-semibold">SKU</th>
                <th className="px-4 py-3.5 font-semibold">Categoría</th>
                <th className="px-4 py-3.5 font-semibold">Marca</th>
                <th className="px-4 py-3.5 font-semibold">Ubicación</th>
                <th className="px-4 py-3.5 font-semibold">Stock</th>
                <th className="px-4 py-3.5 font-semibold">Precio unitario</th>
                <th className="px-4 py-3.5 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] bg-white">
              {filteredProducts.map((product) => {
                const inCartQty =
                  cart.find((item) => item.product.id === product.id)?.quantity ?? 0;
                const isOut = product.stock === 0;
                const isMaxReached = inCartQty >= product.stock;
                const isDisabled = isOut || isMaxReached;

                return (
                  <tr key={product.id} className="hover:bg-[#F3F5F7]/60">
                    <td className="px-4 py-3 font-medium text-[#172033]">
                      {product.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#64748B]">
                      {product.sku}
                    </td>
                    <td className="px-4 py-3 text-[#172033]">{product.category}</td>
                    <td className="px-4 py-3 text-[#64748B]">{product.brand}</td>
                    <td className="px-4 py-3 text-[#64748B]">{product.location}</td>
                    <td className="px-4 py-3">{renderStockBadge(product.stock)}</td>
                    <td className="px-4 py-3 font-semibold text-[#172033]">
                      {currencyFormatter.format(product.price)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onAddToCart(product)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#1D5D8F] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#143A63] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {isOut
                          ? 'Sin stock'
                          : isMaxReached
                            ? 'Límite alcanzado'
                            : 'Agregar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}