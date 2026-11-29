import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchDebts, createDebt, updateDebt } from '../api';
import { Debt } from '../types';
import { CreditCard, Plus, AlertTriangle, ShieldCheck, TrendingDown, DollarSign, Sparkles, Edit2, Check, X, Sliders } from 'lucide-react';
import { NumericInput } from '../components/ui/NumericInput';

export const DebtsView: React.FC = () => {
  const { formatMoney, setIsAmountsEditorOpen } = useFinancial();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [strategy, setStrategy] = useState<'SNOWBALL' | 'AVALANCHE'>('AVALANCHE');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Quick edit state
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState<number>(0);
  const [editPayment, setEditPayment] = useState<number>(0);
  const [editRate, setEditRate] = useState<number>(0);
  const [editOriginalAmount, setEditOriginalAmount] = useState<number>(0);

  const [form, setForm] = useState({
    creditor: '',
    originalAmount: 20000,
    currentBalance: 15000,
    interestRate: 18.0,
    ratePeriod: 'ANNUAL',
    interestType: 'COMPOUND',
    monthlyPayment: 1200,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
    collateral: '',
    currency: 'NIO',
  });

  const loadData = () => {
    fetchDebts().then((res) => {
      setDebts(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveDebtEdit = async (id: string) => {
    try {
      await updateDebt(id, {
        currentBalance: editBalance,
        originalAmount: editOriginalAmount,
        monthlyPayment: editPayment,
        interestRate: editRate,
      });
      setEditingDebtId(null);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDebt({
        ...form,
        originalAmount: Number(form.originalAmount),
        currentBalance: Number(form.currentBalance),
        interestRate: Number(form.interestRate),
        monthlyPayment: Number(form.monthlyPayment),
        startDate: new Date(form.startDate),
        endDate: new Date(form.endDate),
      });
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const totalDebtBalance = debts.reduce((sum, d) => sum + d.currentBalance, 0);
  const totalMonthlyCommitment = debts.reduce((sum, d) => sum + d.monthlyPayment, 0);

  // Sorting according to strategy:
  // Bola de Nieve: Menor saldo primero (Snowball)
  // Avalancha: Mayor tasa de interés primero (Avalanche)
  const sortedDebts = [...debts].sort((a, b) => {
    if (strategy === 'SNOWBALL') {
      return a.currentBalance - b.currentBalance;
    } else {
      return b.interestRate - a.interestRate;
    }
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Deudas, Créditos y Financiamiento</h1>
          <p className="text-xs text-slate-400 mt-1">
            Control de pasivos personales y empresariales, tablas de amortización, alerta de interés impago y simulación Bola de Nieve vs Avalancha.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAmountsEditorOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20 hover:border-rose-400 transition"
          >
            <Sliders size={14} className="text-rose-400" />
            <span>Ajustar Pasivos</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
          >
            <Plus size={16} />
            <span>Registrar Deuda / Crédito</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-rose-500/30 bg-navy-900 p-5 shadow-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">Total Pasivos / Saldo Deuda</span>
          <p className="mt-2 text-2xl font-black text-rose-400">{formatMoney(totalDebtBalance)}</p>
          <span className="text-[11px] text-slate-400">{debts.length} obligaciones activas</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Compromiso Mensual de Cuotas</span>
          <p className="mt-2 text-2xl font-black text-white">{formatMoney(totalMonthlyCommitment)}/mes</p>
          <span className="text-[11px] text-slate-400">Amortización de principal + intereses</span>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 shadow-lg glow-emerald">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Estrategia Activa de Desendeudamiento</span>
          <p className="mt-2 text-xl font-black text-white">
            {strategy === 'AVALANCHE' ? 'Avalancha Financiera' : 'Bola de Nieve Psicológica'}
          </p>
          <span className="text-[11px] text-emerald-400 font-semibold">
            {strategy === 'AVALANCHE' ? 'Mayor ahorro matemático en intereses' : 'Victorias rápidas en liquidación'}
          </span>
        </div>
      </div>

      {/* Strategy Toggle */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-navy-900 p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-400 border border-indigo-500/20">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Simulador de Desendeudamiento Acelerado
            </h2>
            <p className="text-xs text-slate-400">
              Selecciona el algoritmo de priorización para aplicar abonos extraordinarios
            </p>
          </div>
        </div>

        <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950 p-1">
          <button
            onClick={() => setStrategy('AVALANCHE')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              strategy === 'AVALANCHE' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Avalancha (Mayor Tasa)
          </button>
          <button
            onClick={() => setStrategy('SNOWBALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              strategy === 'SNOWBALL' ? 'bg-emerald-500 text-black shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bola de Nieve (Menor Saldo)
          </button>
        </div>
      </div>

      {/* Debts Table */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-3">Prioridad</th>
                <th className="py-3 px-3">Acreedor / Entidad</th>
                <th className="py-3 px-3 text-right">Saldo Actual</th>
                <th className="py-3 px-3 text-right">Tasa Anual</th>
                <th className="py-3 px-3 text-right">Cuota Mensual</th>
                <th className="py-3 px-3 text-right">Intereses Restantes</th>
                <th className="py-3 px-3 text-center">Meses Estimados</th>
                <th className="py-3 px-3 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {sortedDebts.map((d, idx) => {
                const isEditing = editingDebtId === d.id;

                return (
                  <tr key={d.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 font-bold text-white text-xs">
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-white">
                      {d.creditor}
                      <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                        {isEditing ? (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-[9px] uppercase text-slate-500">Orig:</span>
                            <NumericInput
                              value={editOriginalAmount}
                              onChangeValue={(val) => setEditOriginalAmount(val)}
                              placeholder="0.00"
                              className="w-20 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-[10px] text-slate-200"
                            />
                          </div>
                        ) : (
                          `Original: ${formatMoney(d.originalAmount, d.currency as any)}`
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-black text-rose-400">
                      {isEditing ? (
                        <NumericInput
                          value={editBalance}
                          onChangeValue={(val) => setEditBalance(val)}
                          placeholder="0.00"
                          className="w-24 rounded border border-rose-500 bg-slate-950 px-2 py-0.5 text-xs text-right text-rose-400 font-bold"
                        />
                      ) : (
                        formatMoney(d.currentBalance, d.currency as any)
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-amber-400">
                      {isEditing ? (
                        <NumericInput
                          value={editRate}
                          onChangeValue={(val) => setEditRate(val)}
                          step="0.1"
                          placeholder="0.0"
                          className="w-16 rounded border border-amber-500 bg-slate-950 px-2 py-0.5 text-xs text-right text-amber-400 font-bold"
                        />
                      ) : (
                        `${d.interestRate}% anual`
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-white">
                      {isEditing ? (
                        <NumericInput
                          value={editPayment}
                          onChangeValue={(val) => setEditPayment(val)}
                          placeholder="0.00"
                          className="w-20 rounded border border-cyan-500 bg-slate-950 px-2 py-0.5 text-xs text-right text-white font-bold"
                        />
                      ) : (
                        formatMoney(d.monthlyPayment, d.currency as any)
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-300">
                      {d.totalInterestRemaining ? formatMoney(d.totalInterestRemaining, d.currency as any) : 'N/A'}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-cyan-400">
                      {d.monthsToPayoff || 'N/A'} m
                    </td>
                    <td className="py-3 px-3 text-center">
                      {isEditing ? (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleSaveDebtEdit(d.id)}
                            className="p-1 rounded bg-emerald-500 text-black font-bold"
                            title="Guardar cambios"
                          >
                            <Check size={12} />
                          </button>
                          <button
                            onClick={() => setEditingDebtId(null)}
                            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
                            title="Cancelar"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingDebtId(d.id);
                            setEditBalance(d.currentBalance);
                            setEditOriginalAmount(d.originalAmount);
                            setEditPayment(d.monthlyPayment);
                            setEditRate(d.interestRate);
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
                          title="Editar deuda"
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
  );
};
