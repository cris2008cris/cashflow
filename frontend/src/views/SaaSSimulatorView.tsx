import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchSaaSSimulation, simulateSaaSCalc } from '../api';
import { Cloud, Users, DollarSign, TrendingUp, ShieldAlert, Sparkles, Sliders, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const SaaSSimulatorView: React.FC = () => {
  const { formatMoney } = useFinancial();

  const [form, setForm] = useState({
    monthlyFee: 15,
    initialCustomers: 1,
    newCustomersPerMonth: 6,
    churnRatePercent: 3.5,
    serverCosts: 60,
    adSpend: 120,
    salesCommissions: 60,
    supportCosts: 40,
    paymentFeePercent: 3.5,
    devCosts: 180,
  });

  const [simResult, setSimResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const calculate = async (updatedForm = form) => {
    setLoading(true);
    try {
      const res = await simulateSaaSCalc(updatedForm);
      setSimResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaaSSimulation().then((data) => {
      if (data?.config) {
        setForm({
          monthlyFee: data.config.monthlyFee,
          initialCustomers: data.config.initialCustomers,
          newCustomersPerMonth: data.config.newCustomersPerMonth,
          churnRatePercent: data.config.churnRate,
          serverCosts: data.config.serverCosts,
          adSpend: data.config.adSpend,
          salesCommissions: data.config.salesCommissions,
          supportCosts: data.config.supportCosts,
          paymentFeePercent: data.config.paymentFeePercent,
          devCosts: data.config.devCosts,
        });
      }
      if (data?.result) {
        setSimResult(data.result);
      }
    });
  }, []);

  const handleChange = (field: string, val: any) => {
    const next = { ...form, [field]: Number(val) || 0 };
    setForm(next);
    calculate(next);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Simulador SaaS: Pos-Code</h1>
            <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs font-bold text-indigo-400 border border-indigo-500/20">
              Métricas B2B Cloud
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Plataforma POS Cloud (US$15/mes). Simulación de escala, MRR, ARR, CAC, LTV y proyecciones de 10 a 10,000 clientes.
          </p>
        </div>
      </div>

      {/* Key SaaS Metrics Banner */}
      {simResult && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-navy-900 to-navy-900 p-4 shadow-xl glow-emerald">
            <span className="text-[10px] font-bold uppercase text-emerald-400">MRR (Ingreso Mensual)</span>
            <p className="mt-1 text-2xl font-black text-white">${simResult.mrr}</p>
            <span className="text-[10px] text-emerald-400 font-semibold">ARR: ${simResult.arr}/año</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">ARPU (Ingreso x Usuario)</span>
            <p className="mt-1 text-xl font-black text-cyan-400">${simResult.arpu}</p>
            <span className="text-[10px] text-slate-400">Tarifa mensual promedio</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">CAC (Costo Adquisición)</span>
            <p className="mt-1 text-xl font-black text-amber-400">${simResult.cac}</p>
            <span className="text-[10px] text-slate-400">Ads + Comisiones / nuevos</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">LTV (Valor de Vida)</span>
            <p className="mt-1 text-xl font-black text-indigo-400">${simResult.ltv}</p>
            <span className="text-[10px] text-slate-400 font-semibold">Ratio LTV/CAC: {simResult.ltvToCacRatio}x</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">Punto de Equilibrio</span>
            <p className="mt-1 text-xl font-black text-white">{simResult.breakEvenCustomers} Clientes</p>
            <span className="text-[10px] text-slate-400">Para cubrir fijos tech</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">Tasa de Churn</span>
            <p className="mt-1 text-xl font-black text-rose-400">{simResult.churnRatePercent}%</p>
            <span className="text-[10px] text-slate-400">Cancelaciones mensuales</span>
          </div>
        </div>
      )}

      {/* Interactive Controls & Scale Projections Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sliders & Parameters Form */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders size={18} className="text-emerald-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Variables del Modelo Pos-Code
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-slate-400 font-semibold mb-1">
                <span>Mensualidad por Cliente:</span>
                <span className="text-emerald-400 font-bold">${form.monthlyFee} USD</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={form.monthlyFee}
                onChange={(e) => handleChange('monthlyFee', e.target.value)}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 font-semibold mb-1">
                <span>Clientes Iniciales Activos:</span>
                <span className="text-white font-bold">{form.initialCustomers}</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={form.initialCustomers}
                onChange={(e) => handleChange('initialCustomers', e.target.value)}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 font-semibold mb-1">
                <span>Nuevos Clientes / Mes:</span>
                <span className="text-cyan-400 font-bold">+{form.newCustomersPerMonth} clientes</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={form.newCustomersPerMonth}
                onChange={(e) => handleChange('newCustomersPerMonth', e.target.value)}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 font-semibold mb-1">
                <span>Tasa de Cancelación (Churn):</span>
                <span className="text-rose-400 font-bold">{form.churnRatePercent}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="15"
                step="0.5"
                value={form.churnRatePercent}
                onChange={(e) => handleChange('churnRatePercent', e.target.value)}
                className="w-full accent-rose-400 cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Servidores Cloud:</span>
                <span className="text-white font-bold">${form.serverCosts}/mes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Presupuesto Ads (Marketing):</span>
                <span className="text-white font-bold">${form.adSpend}/mes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Soporte y Operaciones:</span>
                <span className="text-white font-bold">${form.supportCosts}/mes</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Desarrollo y Mejoras:</span>
                <span className="text-white font-bold">${form.devCosts}/mes</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scale Tiers Table & Chart (Section 11: 10, 50, 100, 500, 1k, 5k, 10k) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Simulación de Escala a 10, 50, 100, 500, 1k, 5k y 10k Clientes
              </h2>
              <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-400 border border-indigo-500/30">
                Apalancamiento SaaS
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              A medida que crece la base de clientes, los costos fijos se diluyen produciendo márgenes de beneficio del 70% al 85%.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-2.5 px-3">Escala Clientes</th>
                    <th className="py-2.5 px-3 text-right">MRR Mensual</th>
                    <th className="py-2.5 px-3 text-right">ARR Anual</th>
                    <th className="py-2.5 px-3 text-right">Utilidad Neta Est.</th>
                    <th className="py-2.5 px-3 text-right">Margen Neto %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {simResult?.tierProjections?.map((t: any) => (
                    <tr key={t.customerCount} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                        <Users size={14} className="text-cyan-400" />
                        <span>{t.customerCount.toLocaleString()} clientes</span>
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-emerald-400">
                        ${t.mrr.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-300">
                        ${t.arr.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-black text-cyan-400">
                        ${t.estimatedNetProfit.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-indigo-400">
                        {t.marginPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Visual Bar Chart of ARR by Tier */}
          <div className="h-44 w-full mt-4 pt-4 border-t border-slate-800">
            {simResult?.tierProjections && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={simResult.tierProjections}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="customerCount" stroke="#64748B" fontSize={10} tickFormatter={(val) => `${val}c`} />
                  <YAxis stroke="#64748B" fontSize={10} tickFormatter={(val) => `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }} />
                  <Bar dataKey="arr" name="ARR Anual ($)" fill="#10B981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="estimatedNetProfit" name="Utilidad Neta ($)" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
