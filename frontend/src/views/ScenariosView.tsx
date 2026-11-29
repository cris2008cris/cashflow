import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchScenarios } from '../api';
import { FinancialScenario } from '../types';
import { TrendingUp, Layers, Sliders, ArrowUpRight, ArrowDownRight, ShieldAlert, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const ScenariosView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [scenarios, setScenarios] = useState<FinancialScenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScenarios().then((res) => {
      setScenarios(res);
      setLoading(false);
    });
  }, []);

  // Base factual numbers (Realista)
  const baseRevenue = 150000;
  const baseCOGS = 95000;
  const baseExpenses = 30000;

  const comparisonData = scenarios.map((s) => {
    const rev = baseRevenue * s.salesMultiplier * s.priceMultiplier;
    const cogs = baseCOGS * s.costMultiplier;
    const exp = baseExpenses * s.expenseMultiplier;
    const grossProfit = rev - cogs;
    const netProfit = grossProfit - exp;
    const margin = rev > 0 ? (netProfit / rev) * 100 : 0;

    return {
      name: s.name,
      type: s.type,
      revenue: Math.round(rev),
      expenses: Math.round(cogs + exp),
      netProfit: Math.round(netProfit),
      margin: Math.round(margin * 10) / 10,
      inflation: s.inflationRate,
      notes: s.notes,
    };
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Escenarios Financieros Estratégicos</h1>
          <p className="text-xs text-slate-400 mt-1">
            Simula escenarios independientes (Pesimista, Conservador, Realista, Optimista, Crecimiento Acelerado, Crisis Económica) sin modificar registros contables reales.
          </p>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Comparativa de Facturación vs Utilidad Neta por Escenario
            </h2>
            <p className="text-xs text-slate-400">Resiliencia del flujo ante variaciones de mercado e inflación</p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Facturación
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Utilidad Neta
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickFormatter={(val) => `${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              />
              <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }} />
              <Bar dataKey="revenue" name="Facturación" fill="#10B981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="netProfit" name="Utilidad Neta" fill="#06B6D4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Scenarios Table */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-3">Escenario</th>
                <th className="py-3 px-3 text-right">Facturación Estimada</th>
                <th className="py-3 px-3 text-right">Egresos Totales</th>
                <th className="py-3 px-3 text-right">Utilidad Neta</th>
                <th className="py-3 px-3 text-right">Margen Neto %</th>
                <th className="py-3 px-3 text-center">Inflación Proyectada</th>
                <th className="py-3 px-3">Supuesto Clave</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {comparisonData.map((s) => (
                <tr key={s.name} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-bold text-white">{s.name}</td>
                  <td className="py-3 px-3 text-right font-semibold text-slate-200">{formatMoney(s.revenue)}</td>
                  <td className="py-3 px-3 text-right text-rose-400">{formatMoney(s.expenses)}</td>
                  <td className={`py-3 px-3 text-right font-black ${s.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatMoney(s.netProfit)}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-cyan-400">{s.margin}%</td>
                  <td className="py-3 px-3 text-center font-mono text-amber-400">{s.inflation}%</td>
                  <td className="py-3 px-3 text-slate-400 max-w-xs truncate">{s.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
