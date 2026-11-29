import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchPersonalFinance } from '../api';
import { IncomeSource, ExpenseCategory } from '../types';
import { Wallet, Plus, TrendingUp, AlertTriangle, CheckCircle, ShieldCheck, PieChart, Layers } from 'lucide-react';

export const PersonalFinanceView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [data, setData] = useState<{ incomeSources: IncomeSource[]; expenseCategories: ExpenseCategory[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPersonalFinance().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return <div className="text-center py-12 text-slate-400">Cargando módulo de finanzas personales...</div>;
  }

  const totalMonthlyIncome = data.incomeSources.reduce((sum, inc) => sum + inc.amount, 0);
  const totalBudgetedExpenses = data.expenseCategories.reduce((sum, c) => sum + (c.monthlyBudget || 0), 0);
  const totalActualSpent = data.expenseCategories.reduce((sum, c) => sum + (c.spent || 0), 0);
  const estimatedSavings = totalMonthlyIncome - totalBudgetedExpenses;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Finanzas Personales</h1>
          <p className="text-xs text-slate-400 mt-1">
            Administración estricta de ingresos personales (Alcaldía, Universidad) y presupuestos por categorías sin incluir ingresos de terceros.
          </p>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ingresos Mensuales Fijos</span>
          <p className="mt-2 text-2xl font-black text-emerald-400">{formatMoney(totalMonthlyIncome)}</p>
          <span className="text-[11px] text-slate-400">Salario Alcaldía + Universidad</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Presupuesto Mensual de Gastos</span>
          <p className="mt-2 text-2xl font-black text-slate-200">{formatMoney(totalBudgetedExpenses)}</p>
          <span className="text-[11px] text-slate-400">Límite total asignado</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Gasto Real Ejecutado</span>
          <p className="mt-2 text-2xl font-black text-cyan-400">{formatMoney(totalActualSpent)}</p>
          <span className="text-[11px] text-slate-400">En el mes en curso</span>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-navy-900 to-navy-900 p-5 glow-emerald">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Capacidad de Ahorro / Excedente</span>
          <p className="mt-2 text-2xl font-black text-emerald-400">{formatMoney(estimatedSavings)}</p>
          <span className="text-[11px] text-emerald-300 font-semibold">Destinado a metas y fondos</span>
        </div>
      </div>

      {/* Grid: Income Sources & Categories */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Income Sources (Section 5) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Fuentes de Ingresos</h2>
            <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
              Personales
            </span>
          </div>

          <div className="space-y-3">
            {data.incomeSources.map((src) => (
              <div
                key={src.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition"
              >
                <div>
                  <h3 className="font-bold text-white text-sm">{src.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5">{src.frequency}</span>
                    <span>{src.type}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-emerald-400">
                    {formatMoney(src.amount, src.currency as any)}
                  </p>
                  <span className="text-[10px] text-emerald-500 font-medium">Recurrente</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories & Budgets Table (Section 5) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Presupuestos por Categoría (Consumo, Disponible y Exceso)
              </h2>
              <p className="text-xs text-slate-400">Diferenciando esenciales, fijos y variables</p>
            </div>
            <span className="text-xs text-slate-400">{data.expenseCategories.length} categorías</span>
          </div>

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-navy-900 z-10">
                <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-2.5 px-3">Categoría</th>
                  <th className="py-2.5 px-3">Tipo</th>
                  <th className="py-2.5 px-3 text-right">Presupuesto</th>
                  <th className="py-2.5 px-3 text-right">Ejecutado</th>
                  <th className="py-2.5 px-3 text-right">Disponible</th>
                  <th className="py-2.5 px-3 text-center">Consumo %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {data.expenseCategories.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 font-semibold text-white flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color || '#10B981' }} />
                      <span>{c.name}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${c.isEssential ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-300'}`}>
                        {c.isEssential ? 'Esencial' : 'Discrecional'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-slate-300">
                      {formatMoney(c.monthlyBudget)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-white">
                      {formatMoney(c.spent || 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-400">
                      {formatMoney(c.available || 0)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${(c.percentUsed || 0) > 100 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(100, c.percentUsed || 0)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-300 w-8 text-right">
                          {c.percentUsed || 0}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
