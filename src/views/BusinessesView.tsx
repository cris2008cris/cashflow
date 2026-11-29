import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchBusinesses, createBusiness, updateBusiness } from '../api';
import { Business } from '../types';
import { Building2, Plus, Users, Layers, TrendingUp, DollarSign, CheckCircle2, Edit2, Check, X, Sliders } from 'lucide-react';
import { NumericInput } from '../components/ui/NumericInput';

export const BusinessesView: React.FC = () => {
  const { formatMoney, isNewBusinessModalOpen, setIsNewBusinessModalOpen, setSelectedBusinessId, setActiveTab, setIsAmountsEditorOpen } = useFinancial();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick edit state
  const [editingBizId, setEditingBizId] = useState<string | null>(null);
  const [editCapital, setEditCapital] = useState<number>(0);
  const [editInitialCapital, setEditInitialCapital] = useState<number>(0);

  const [form, setForm] = useState({
    name: '',
    commercialName: '',
    industry: 'Comercio General',
    businessModel: 'Venta de Productos y Servicios',
    currency: 'NIO',
    initialCapital: 0,
    description: '',
  });

  const loadData = () => {
    fetchBusinesses().then((res) => {
      setBusinesses(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveCapital = async (id: string) => {
    try {
      await updateBusiness(id, { currentCapital: editCapital, initialCapital: editInitialCapital });
      setEditingBizId(null);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createBusiness(form);
      setIsNewBusinessModalOpen(false);
      setForm({
        name: '',
        commercialName: '',
        industry: 'Comercio General',
        businessModel: 'Venta de Productos y Servicios',
        currency: 'NIO',
        initialCapital: 0,
        description: '',
      });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Mis Empresas y Unidades de Negocio</h1>
          <p className="text-xs text-slate-400 mt-1">
            Gestión independiente de negocios ilimitados con balance, productos, servicios y utilidades auditadas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAmountsEditorOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-500/10 px-3.5 py-2 text-xs font-bold text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 transition"
          >
            <Sliders size={14} className="text-purple-400" />
            <span>Ajustar Capital de Empresas</span>
          </button>

          <button
            onClick={() => setIsNewBusinessModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
          >
            <Building2 size={16} />
            <span>Nuevo negocio</span>
          </button>
        </div>
      </div>

      {/* Businesses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {businesses.map((b) => {
          const isEditing = editingBizId === b.id;

          return (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl flex flex-col justify-between hover:border-emerald-500/30 transition group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    {b.status}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono text-slate-400">{b.currency}</span>
                    <button
                      onClick={() => {
                        setEditingBizId(b.id);
                        setEditCapital(b.currentCapital);
                        setEditInitialCapital(b.initialCapital);
                      }}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-purple-400"
                      title="Editar capital de la empresa"
                    >
                      <Edit2 size={12} />
                    </button>
                  </div>
                </div>

                <h2 className="text-xl font-black text-white group-hover:text-emerald-400 transition">{b.name}</h2>
                <p className="text-xs text-slate-300 font-semibold mt-0.5">{b.commercialName}</p>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2">{b.description || 'Sin descripción'}</p>

                <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Rubro Económico:</span>
                    <span className="text-white font-medium">{b.industry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Modelo:</span>
                    <span className="text-white font-medium">{b.businessModel}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Capital Inicial:</span>
                    {isEditing ? (
                      <NumericInput
                        value={editInitialCapital}
                        onChangeValue={(val) => setEditInitialCapital(val)}
                        placeholder="0.00"
                        className="w-24 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-xs text-right text-slate-200 font-bold"
                      />
                    ) : (
                      <span className="text-white font-bold">{formatMoney(b.initialCapital, b.currency as any)}</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-800/60">
                    <span className="text-slate-400">Capital Actual:</span>
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <NumericInput
                          value={editCapital}
                          onChangeValue={(val) => setEditCapital(val)}
                          placeholder="0.00"
                          className="w-24 rounded border border-purple-500 bg-slate-950 px-1.5 py-0.5 text-xs text-right text-purple-400 font-bold"
                        />
                        <button
                          onClick={() => handleSaveCapital(b.id)}
                          className="p-1 rounded bg-emerald-500 text-black font-bold"
                          title="Guardar"
                        >
                          <Check size={11} />
                        </button>
                        <button
                          onClick={() => setEditingBizId(null)}
                          className="p-1 rounded bg-slate-800 text-slate-400"
                          title="Cancelar"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-purple-400 font-black">{formatMoney(b.currentCapital, b.currency as any)}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedBusinessId(b.id);
                    setActiveTab('dashboard');
                  }}
                  className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>Ver Dashboard Propio</span>
                  <span>→</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedBusinessId(b.id);
                    setActiveTab('products');
                  }}
                  className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-200 hover:bg-slate-700 font-bold"
                >
                  Catálogo
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Nuevo Negocio */}
      {isNewBusinessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="text-emerald-400" size={18} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Crear Nuevo Negocio o Empresa
                </h3>
              </div>
              <button
                onClick={() => setIsNewBusinessModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Nombre Interno:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Pos-Code, Microferretería"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Razón o Nombre Comercial:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Comercial S.A."
                    value={form.commercialName}
                    onChange={(e) => setForm({ ...form, commercialName: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Rubro Económico:</label>
                  <select
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  >
                    <option value="Software / SaaS">Software / SaaS</option>
                    <option value="Ferretería">Ferretería</option>
                    <option value="Minisúper / Pulpería">Minisúper / Pulpería</option>
                    <option value="Restaurante / Alimentos">Restaurante / Alimentos</option>
                    <option value="Agricultura / Ganadería">Agricultura / Ganadería</option>
                    <option value="Transporte y Logística">Transporte y Logística</option>
                    <option value="Construcción">Construcción</option>
                    <option value="Servicios Profesionales">Servicios Profesionales</option>
                    <option value="Comercio Electrónico">Comercio Electrónico</option>
                    <option value="Bienes Raíces">Bienes Raíces</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Moneda de Operación:</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                  >
                    <option value="NIO">Córdoba nicaragüense (NIO)</option>
                    <option value="USD">Dólar estadounidense (USD)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Capital Inicial Aportado:</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.initialCapital}
                  onChange={(e) => setForm({ ...form, initialCapital: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-black"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Descripción y Propósito:</label>
                <textarea
                  rows={2}
                  placeholder="Describe el modelo de negocio, ubicación y canales de venta..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewBusinessModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
                >
                  Guardar y Activar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
