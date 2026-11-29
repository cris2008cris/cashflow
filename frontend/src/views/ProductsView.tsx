import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchProducts, createProduct } from '../api';
import { Product } from '../types';
import { Package, Plus, Search, Filter, AlertTriangle, TrendingUp, DollarSign, Layers } from 'lucide-react';

export const ProductsView: React.FC = () => {
  const { formatMoney, selectedBusinessId } = useFinancial();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'General',
    unit: 'UNIDAD',
    currency: 'NIO',
    purchasePrice: 100,
    retailPrice: 150,
    transportCost: 5,
    importTax: 0,
    packagingCost: 0,
    otherCosts: 0,
    stock: 50,
    minStock: 10,
    maxStock: 200,
    estDailySales: 3,
    businessId: selectedBusinessId !== 'ALL' ? selectedBusinessId : '',
  });

  const loadData = () => {
    fetchProducts(selectedBusinessId).then((res) => {
      setProducts(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, [selectedBusinessId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct({
        ...form,
        businessId: form.businessId || (products[0]?.businessId || ''),
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Catálogo de Productos y Servicios</h1>
          <p className="text-xs text-slate-400 mt-1">
            Costos desglosados (compra, flete, importación, empaque), cálculo en vivo de Margen vs Recargo Markup y alertas de stock.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
        >
          <Plus size={16} />
          <span>Registrar Producto</span>
        </button>
      </div>

      {/* KPI Metrics Strip (X-Inventory style) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
          <span className="text-[10px] font-bold uppercase text-slate-400">Total Productos</span>
          <p className="mt-1 text-2xl font-black text-white">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
          <span className="text-[10px] font-bold uppercase text-slate-400">En Existencia (Stock)</span>
          <p className="mt-1 text-2xl font-black text-emerald-400">
            {products.reduce((sum, p) => sum + p.stock, 0)} u
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
          <span className="text-[10px] font-bold uppercase text-slate-400">Stock Bajo Alerta</span>
          <p className="mt-1 text-2xl font-black text-amber-400">
            {products.filter((p) => p.stock <= p.minStock).length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
          <span className="text-[10px] font-bold uppercase text-slate-400">Valor Total Inventario</span>
          <p className="mt-1 text-2xl font-black text-cyan-400">
            {formatMoney(products.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0))}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, SKU o categoría..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Table (X-Inventory layout) */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-3">Producto / SKU</th>
                <th className="py-3 px-3">Categoría</th>
                <th className="py-3 px-3 text-right">Costo Unit. Total</th>
                <th className="py-3 px-3 text-right">Precio Venta</th>
                <th className="py-3 px-3 text-right">Ganancia Unitaria</th>
                <th className="py-3 px-3 text-right">Margen Bruto</th>
                <th className="py-3 px-3 text-right">Markup %</th>
                <th className="py-3 px-3 text-center">Stock</th>
                <th className="py-3 px-3 text-right">P.E. Unidades</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((p) => {
                const m = p.metrics;
                const isLowStock = p.stock <= p.minStock;
                return (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{p.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        SKU: {p.sku || 'N/A'} • {p.business?.name || 'General'}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-300">
                      {formatMoney(m?.totalUnitCost || p.purchasePrice, p.currency as any)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white">
                      {formatMoney(p.retailPrice, p.currency as any)}
                    </td>
                    <td className="py-3 px-3 text-right font-black text-emerald-400">
                      {formatMoney(m?.unitGrossProfit || p.retailPrice - p.purchasePrice, p.currency as any)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-cyan-400">
                      {m?.grossMarginPercent?.toFixed(2) || 0}%
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-indigo-400">
                      {m?.markupPercent?.toFixed(2) || 0}%
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isLowStock
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}
                      >
                        {isLowStock && <AlertTriangle size={10} />}
                        {p.stock} {p.unit}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-300">
                      {m?.breakEvenUnits || 'N/A'} u
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nuevo Producto */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Package className="text-emerald-400" size={18} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Registrar Producto o Servicio
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Nombre del Producto:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Varilla de Acero 3/8"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Código / SKU:</label>
                  <input
                    type="text"
                    placeholder="FER-VAR-01"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Costo Compra:</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.purchasePrice}
                    onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Precio Venta:</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.retailPrice}
                    onChange={(e) => setForm({ ...form, retailPrice: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-emerald-400 font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Flete / Transporte:</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.transportCost}
                    onChange={(e) => setForm({ ...form, transportCost: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Stock Inicial:</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Stock Mínimo (Alerta):</label>
                  <input
                    type="number"
                    min="0"
                    value={form.minStock}
                    onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Venta Diaria Est.:</label>
                  <input
                    type="number"
                    min="0"
                    value={form.estDailySales}
                    onChange={(e) => setForm({ ...form, estDailySales: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-cyan-400 font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
