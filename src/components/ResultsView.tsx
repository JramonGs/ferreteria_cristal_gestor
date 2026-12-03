import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { Product, CartItem } from '../types';
import { normalizeSearchText } from '../data/products';

interface ResultsViewProps {
  products: Product[];
  searchQuery: string;
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
}

const currencyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
});

export function ResultsView({
  products,
  searchQuery,
  cart,
  onAddToCart,
}: ResultsViewProps) {
  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery);
    if (!normalizedQuery) return products;

    return products.filter((product) => {
      const searchableFields = [
        product.name,
        product.sku,
        product.category,
        product.brand,
        product.location,
      ];
      return searchableFields.some((field) =>
        normalizeSearchText(field).includes(normalizedQuery)
      );
    });
  }, [products, searchQuery]);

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
              const isDisabled = product.stock === 0 || inCartQty >= product.stock;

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
                  <td className="px-4 py-3 font-medium text-[#172033]">
                    {product.stock} uds.
                  </td>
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
                      Agregar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}