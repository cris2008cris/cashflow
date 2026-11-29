import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchGoals, simulateInverseGoal, createGoal } from '../api';
import { FinancialGoal } from '../types';
import { Target, Sparkles, Plus, Calendar, DollarSign, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';

export const GoalsView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [loading, setLoading] = useState(true);

  // Simulador Inverso: "¿Qué necesito para alcanzar mi meta?" (Sección 17)
  const [inverseInput, setInverseInput] = useState({
    targetAmount: 750000,
    currentAmount: 0,
    deadlineDays: 90,
    averageProfitMarginPercent: 35,
    splits: [
      { businessId: '1', name: 'Pos-Code', percentage: 40 },
      { businessId: '2', name: 'Microferretería', percentage: 35 },
      { businessId: '3', name: 'Servicios tecnológicos', percentage: 25 },
    ],
  });

  const [inverseResult, setInverseResult] = useState<any>(null);

  const loadData = () => {
    fetchGoals().then((res) => {
      setGoals(res);
      setLoading(false);
    });
  };

  const runInverseSim = async () => {
    const res = await simulateInverseGoal({
      targetAmount: inverseInput.targetAmount,
      currentAmount: inverseInput.currentAmount,
      deadlineDays: inverseInput.deadlineDays,
      averageProfitMarginPercent: inverseInput.averageProfitMarginPercent,
      businessSplits: inverseInput.splits,
    });
    setInverseResult(res);
  };

  useEffect(() => {
    loadData();
    runInverseSim();
  }, []);

  const totalSplit = inverseInput.splits.reduce((s, it) => s + it.percentage, 0);

  const updateSplit = (index: number, newPercent: number) => {
    const updated = [...inverseInput.splits];
    updated[index] = { ...updated[index], percentage: Number(newPercent) || 0 };
    setInverseInput({ ...inverseInput, splits: updated });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Metas Financieras y Simulador Inverso</h1>
          <p className="text-xs text-slate-400 mt-1">
            Metas de acumulación de capital en C$ y US$, cálculo de ahorro diario/mensual necesario y descomposición inversa por empresa.
          </p>
        </div>
      </div>

      {/* SECCIÓN 17: SIMULADOR INVERSO DE METAS */}
      <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-6 shadow-xl glow-emerald space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/20 p-2.5 text-emerald-400 border border-emerald-500/30">
              <Sparkles size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                Simulador Inverso: "¿Qué necesito para alcanzar mi meta?"
              </h2>
              <p className="text-xs text-slate-400">
                Ejemplo real: Quiero obtener C$750,000 en 90 días distribuido entre empresas
              </p>
            </div>
          </div>

          <button
            onClick={runInverseSim}
            className="mt-3 sm:mt-0 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black hover:bg-emerald-400 transition"
          >
            Recalcular Desglose
          </button>
        </div>

        {/* Form Inputs for Inverse Simulator */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Meta Monetaria Objetivo:</label>
            <input
              type="number"
              value={inverseInput.targetAmount}
              onChange={(e) => setInverseInput({ ...inverseInput, targetAmount: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-black text-sm"
            />
          </div>
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Plazo de Tiempo (Días):</label>
            <input
              type="number"
              value={inverseInput.deadlineDays}
              onChange={(e) => setInverseInput({ ...inverseInput, deadlineDays: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-cyan-400 font-black text-sm"
            />
          </div>
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Capital Ya Acumulado:</label>
            <input
              type="number"
              value={inverseInput.currentAmount}
              onChange={(e) => setInverseInput({ ...inverseInput, currentAmount: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-semibold"
            />
          </div>
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Margen Neto Promedio (%):</label>
            <input
              type="number"
              value={inverseInput.averageProfitMarginPercent}
              onChange={(e) => setInverseInput({ ...inverseInput, averageProfitMarginPercent: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-indigo-400 font-bold"
            />
          </div>
        </div>

        {/* Business Distribution Percentage Sliders */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-bold uppercase tracking-wider">
              Distribución Porcentual entre Empresas:
            </span>
            <span className={`font-black ${totalSplit === 100 ? 'text-emerald-400' : 'text-rose-400'}`}>
              Suma: {totalSplit}% {totalSplit !== 100 && '(Debe sumar exactamente 100%)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {inverseInput.splits.map((s, idx) => (
              <div key={s.businessId} className="rounded-lg bg-slate-900 p-3 space-y-2 border border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-white font-semibold">{s.name}</span>
                  <span className="text-emerald-400 font-bold">{s.percentage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={s.percentage}
                  onChange={(e) => updateSplit(idx, Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Inverse Simulation Result Cards */}
        {inverseResult && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-800/60 p-3.5">
                <span className="text-[10px] text-slate-400 uppercase">Capital Faltante</span>
                <p className="text-lg font-black text-white mt-1">{formatMoney(inverseResult.remainingCapital)}</p>
              </div>
              <div className="rounded-xl bg-slate-800/60 p-3.5">
                <span className="text-[10px] text-slate-400 uppercase">Utilidad Diaria Necesaria</span>
                <p className="text-lg font-black text-cyan-400 mt-1">{formatMoney(inverseResult.dailyRequiredProfit)}/día</p>
              </div>
              <div className="rounded-xl bg-slate-800/60 p-3.5">
                <span className="text-[10px] text-slate-400 uppercase">Utilidad Mensual Necesaria</span>
                <p className="text-lg font-black text-emerald-400 mt-1">{formatMoney(inverseResult.monthlyRequiredProfit)}/mes</p>
              </div>
              <div className="rounded-xl bg-slate-800/60 p-3.5">
                <span className="text-[10px] text-slate-400 uppercase">Facturación Bruta Requerida</span>
                <p className="text-lg font-black text-amber-400 mt-1">{formatMoney(inverseResult.estimatedRequiredRevenue)}</p>
              </div>
            </div>

            {/* Breakdown per Business Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-2.5 px-3">Negocio</th>
                    <th className="py-2.5 px-3 text-center">Aporte %</th>
                    <th className="py-2.5 px-3 text-right">Meta de Utilidad</th>
                    <th className="py-2.5 px-3 text-right">Utilidad Diaria</th>
                    <th className="py-2.5 px-3 text-right">Facturación Requerida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {inverseResult.businessRequirements.map((b: any) => (
                    <tr key={b.businessId} className="hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-bold text-white">{b.name}</td>
                      <td className="py-3 px-3 text-center font-bold text-emerald-400">{b.percentage}%</td>
                      <td className="py-3 px-3 text-right font-black text-white">{formatMoney(b.targetAmount)}</td>
                      <td className="py-3 px-3 text-right text-cyan-400 font-semibold">{formatMoney(b.dailyRequiredProfit)}</td>
                      <td className="py-3 px-3 text-right font-bold text-amber-400">{formatMoney(b.requiredRevenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* METAS FINANCIERAS CUANTITATIVAS (Sección 15) */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Metas de Crecimiento y Acumulación Patrimonial
            </h2>
            <p className="text-xs text-slate-400">Hitos de C$100k a US$1,000,000</p>
          </div>
          <span className="text-xs text-slate-400">{goals.length} metas activas</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const percent = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
            return (
              <div key={g.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white text-sm">{g.name}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Vence: {new Date(g.deadline).toLocaleDateString('es-NI')}
                    </p>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    {g.priority}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Acumulado:</span>
                    <span className="font-bold text-white">
                      {formatMoney(g.currentAmount, g.currency as any)} / {formatMoney(g.targetAmount, g.currency as any)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                      style={{ width: `${Math.min(100, percent)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Aporte mensual: {formatMoney(g.monthlyContribution, g.currency as any)}</span>
                    <span className="font-bold text-emerald-400">{percent.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
