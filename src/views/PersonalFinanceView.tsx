import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchPersonalFinance, updateIncomeSource, updateExpenseCategory } from '../api';
import { IncomeSource, ExpenseCategory } from '../types';
import { Wallet, Plus, TrendingUp, AlertTriangle, CheckCircle, ShieldCheck, PieChart, Layers, Edit2, Check, X, Sliders } from 'lucide-react';
import { NumericInput } from '../components/ui/NumericInput';

export const PersonalFinanceView: React.FC = () => {
  const { formatMoney, setIsAmountsEditorOpen } = useFinancial();
  const [data, setData] = useState<{ incomeSources: IncomeSource[]; expenseCategories: ExpenseCategory[] } | null>(null);
  const [loading, setLoading] = useState(true);

  // Quick edit states
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [editIncomeAmount, setEditIncomeAmount] = useState<number>(0);

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategoryBudget, setEditCategoryBudget] = useState<number>(0);
  const [editCategorySpent, setEditCategorySpent] = useState<number>(0);

  const loadData = () => {
    fetchPersonalFinance().then((res) => {
      setData(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveIncome = async (id: string) => {
    try {
      await updateIncomeSource(id, { amount: editIncomeAmount });
      setEditingIncomeId(null);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveCategoryBudget = async (id: string) => {
    try {
      await updateExpenseCategory(id, { monthlyBudget: editCategoryBudget, spent: editCategorySpent });
      setEditingCategoryId(null);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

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

        <button
          onClick={() => setIsAmountsEditorOpen(true)}
          className="flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400 transition"
        >
          <Sliders size={14} className="text-cyan-400" />
          <span>Ajustar Cifras Personales</span>
        </button>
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
            {data.incomeSources.map((src) => {
              const isEditing = editingIncomeId === src.id;
              return (
                <div
                  key={src.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-white text-sm">{src.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5">{src.frequency}</span>
                        <span>{src.type}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setEditingIncomeId(src.id);
                        setEditIncomeAmount(src.amount);
                      }}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-slate-700 transition"
                      title="Editar monto de sueldo o ingreso"
                    >
                      <Edit2 size={12} />
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-800">
                      <NumericInput
                        value={editIncomeAmount}
                        onChangeValue={(val) => setEditIncomeAmount(val)}
                        placeholder="0.00"
                        className="w-full rounded-lg border border-emerald-500 bg-slate-950 px-2 py-1 text-sm font-black text-emerald-400 focus:outline-none text-right"
                      />
                      <button
                        onClick={() => handleSaveIncome(src.id)}
                        className="p-1.5 rounded-lg bg-emerald-500 text-black font-bold"
                        title="Guardar ingreso"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => setEditingIncomeId(null)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                        title="Cancelar"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-baseline justify-between pt-1 border-t border-slate-800/80">
                      <span className="text-[10px] text-emerald-500 font-medium">Recurrente</span>
                      <p className="text-base font-black text-emerald-400">
                        {formatMoney(src.amount, src.currency as any)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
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
                  <th className="py-2.5 px-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {data.expenseCategories.map((c) => {
                  const isEditing = editingCategoryId === c.id;
                  const available = (c.monthlyBudget || 0) - (c.spent || 0);

                  return (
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
                        {isEditing ? (
                          <div className="flex items-center justify-end">
                            <NumericInput
                              value={editCategoryBudget}
                              onChangeValue={(val) => setEditCategoryBudget(val)}
                              placeholder="0.00"
                              className="w-20 rounded border border-cyan-500 bg-slate-950 px-1.5 py-0.5 text-xs text-right text-white font-bold"
                            />
                          </div>
                        ) : (
                          <span>{formatMoney(c.monthlyBudget)}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-white">
                        {isEditing ? (
                          <div className="flex items-center justify-end">
                            <NumericInput
                              value={editCategorySpent}
                              onChangeValue={(val) => setEditCategorySpent(val)}
                              placeholder="0.00"
                              className="w-20 rounded border border-amber-500 bg-slate-950 px-1.5 py-0.5 text-xs text-right text-cyan-300 font-bold"
                            />
                          </div>
                        ) : (
                          formatMoney(c.spent || 0)
                        )}
                      </td>
                      <td className={`py-2.5 px-3 text-right font-bold ${available >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formatMoney(available)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleSaveCategoryBudget(c.id)}
                              className="p-1 rounded bg-emerald-500 text-black font-bold"
                              title="Guardar presupuesto y ejecutado"
                            >
                              <Check size={11} />
                            </button>
                            <button
                              onClick={() => setEditingCategoryId(null)}
                              className="p-1 rounded bg-slate-800 text-slate-400"
                              title="Cancelar"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingCategoryId(c.id);
                              setEditCategoryBudget(c.monthlyBudget || 0);
                              setEditCategorySpent(c.spent || 0);
                            }}
                            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
                            title="Editar presupuesto y gasto ejecutado"
                          >
                            <Edit2 size={12} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
