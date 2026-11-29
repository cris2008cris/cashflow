import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchAssets, createAsset, updateAsset } from '../api';
import { Asset } from '../types';
import { Building2, Plus, TrendingUp, Layers, CheckCircle, ShieldCheck, Edit2, Check, X, Sliders } from 'lucide-react';
import { NumericInput } from '../components/ui/NumericInput';

export const AssetsView: React.FC = () => {
  const { formatMoney, setIsAmountsEditorOpen } = useFinancial();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Quick edit state
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<number>(0);
  const [editAcquisitionCost, setEditAcquisitionCost] = useState<number>(0);

  const [form, setForm] = useState({
    name: '',
    category: 'REAL_ESTATE',
    acquisitionCost: 100000,
    currentEstimatedValue: 120000,
    currency: 'NIO',
    acquisitionDate: new Date().toISOString().split('T')[0],
    usefulLifeYears: 10,
  });

  const loadData = () => {
    fetchAssets().then((res) => {
      setAssets(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveAssetValue = async (id: string) => {
    try {
      await updateAsset(id, { currentEstimatedValue: editValue, acquisitionCost: editAcquisitionCost });
      setEditingAssetId(null);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAsset({
        ...form,
        acquisitionCost: Number(form.acquisitionCost),
        currentEstimatedValue: Number(form.currentEstimatedValue),
        usefulLifeYears: Number(form.usefulLifeYears),
        acquisitionDate: new Date(form.acquisitionDate),
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const totalAssetValue = assets.reduce((sum, a) => sum + a.currentEstimatedValue, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Activos, Bienes y Patrimonio Neto</h1>
          <p className="text-xs text-slate-400 mt-1">
            Registro de terrenos, inmuebles, vehículos, maquinaria y equipos con depreciación y regla anti-duplicación empresarial.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAmountsEditorOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-500/10 px-3.5 py-2 text-xs font-bold text-blue-300 hover:bg-blue-500/20 hover:border-blue-400 transition"
          >
            <Sliders size={14} className="text-blue-400" />
            <span>Ajustar Activos</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
          >
            <Plus size={16} />
            <span>Registrar Activo Fijo</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-navy-900 to-navy-900 p-5 shadow-xl glow-emerald">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Total Activos Fijos Estimados</span>
          <p className="mt-2 text-3xl font-black text-white">{formatMoney(totalAssetValue)}</p>
          <span className="text-[11px] text-emerald-400 font-semibold">{assets.length} activos registrados</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Costo Histórico de Adquisición</span>
          <p className="mt-2 text-2xl font-black text-slate-200">
            {formatMoney(assets.reduce((sum, a) => sum + a.acquisitionCost, 0))}
          </p>
          <span className="text-[11px] text-slate-400">Valor contable en libros</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Apreciación / Plusvalía Neta</span>
          <p className="mt-2 text-2xl font-black text-cyan-400">
            +{formatMoney(totalAssetValue - assets.reduce((sum, a) => sum + a.acquisitionCost, 0))}
          </p>
          <span className="text-[11px] text-cyan-400 font-semibold">Ganancia de capital acumulada</span>
        </div>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((a) => {
          const isEditing = editingAssetId === a.id;

          return (
            <div key={a.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl flex flex-col justify-between hover:border-slate-700 transition">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    {a.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400">{a.currency}</span>
                    <button
                      onClick={() => {
                        setEditingAssetId(a.id);
                        setEditValue(a.currentEstimatedValue);
                      }}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-cyan-400"
                      title="Editar avalúo del activo"
                    >
                      <Edit2 size={12} />
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white">{a.name}</h3>
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Costo Adquisición:</span>
                    {isEditing ? (
                      <NumericInput
                        value={editAcquisitionCost}
                        onChangeValue={(val) => setEditAcquisitionCost(val)}
                        placeholder="0.00"
                        className="w-24 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-xs text-right text-slate-200 font-bold"
                      />
                    ) : (
                      <span className="text-slate-300 font-medium">{formatMoney(a.acquisitionCost, a.currency as any)}</span>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Vida Útil Estimada:</span>
                    <span className="text-slate-300 font-medium">{a.usefulLifeYears} años</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <span className="text-xs text-slate-400 block mb-1">Valor Estimado Actual:</span>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <NumericInput
                      value={editValue}
                      onChangeValue={(val) => setEditValue(val)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-blue-500 bg-slate-950 px-2 py-1 text-sm font-black text-blue-400 focus:outline-none text-right"
                    />
                    <button
                      onClick={() => handleSaveAssetValue(a.id)}
                      className="p-1.5 rounded-lg bg-emerald-500 text-black font-bold"
                      title="Guardar"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => setEditingAssetId(null)}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                      title="Cancelar"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-between">
                    <p className="text-xl font-black text-emerald-400">
                      {formatMoney(a.currentEstimatedValue, a.currency as any)}
                    </p>
                    <button
                      onClick={() => {
                        setEditingAssetId(a.id);
                        setEditValue(a.currentEstimatedValue);
                        setEditAcquisitionCost(a.acquisitionCost);
                      }}
                      className="text-[11px] text-cyan-400 hover:underline font-semibold"
                    >
                      Editar
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
