import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  fetchAccounts,
  updateAccount,
  fetchPersonalFinance,
  updateIncomeSource,
  updateExpenseCategory,
  fetchDebts,
  updateDebt,
  fetchAssets,
  updateAsset,
  fetchBusinesses,
  updateBusiness,
} from '../api';
import {
  Edit3,
  X,
  CheckCircle2,
  DollarSign,
  Wallet,
  Building2,
  CreditCard,
  Landmark,
  Save,
  RefreshCw,
  Sliders,
  TrendingUp
} from 'lucide-react';

interface QuickAmountsEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const QuickAmountsEditorModal: React.FC<QuickAmountsEditorProps> = ({ isOpen, onClose, onSaved }) => {
  const { formatMoney } = useFinancial();

  const [activeTab, setActiveTab] = useState<'accounts' | 'incomes' | 'expenses' | 'debts' | 'businesses' | 'assets'>('accounts');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // States
  const [accounts, setAccounts] = useState<any[]>([]);
  const [incomes, setIncomes] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [debts, setDebts] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [accRes, pfRes, dbtRes, astRes, bizRes] = await Promise.all([
        fetchAccounts(),
        fetchPersonalFinance(),
        fetchDebts(),
        fetchAssets(),
        fetchBusinesses(),
      ]);

      setAccounts(accRes || []);
      setIncomes(pfRes?.incomeSources || []);
      setExpenses(pfRes?.expenseCategories || []);
      setDebts(dbtRes || []);
      setAssets(astRes || []);
      setBusinesses(bizRes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAll();
      setSavedSuccess(false);
    }
  }, [isOpen]);

  // Account change
  const handleAccountBalanceChange = (id: string, val: number) => {
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, currentBalance: val } : a)));
  };

  // Income change
  const handleIncomeAmountChange = (id: string, val: number) => {
    setIncomes((prev) => prev.map((i) => (i.id === id ? { ...i, amount: val } : i)));
  };

  // Expense change
  const handleExpenseBudgetChange = (id: string, val: number) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, monthlyBudget: val } : e)));
  };

  // Debt change
  const handleDebtChange = (id: string, field: string, val: number) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: val } : d)));
  };

  // Business capital change
  const handleBusinessCapitalChange = (id: string, val: number) => {
    setBusinesses((prev) => prev.map((b) => (b.id === id ? { ...b, currentCapital: val } : b)));
  };

  // Asset value change
  const handleAssetValueChange = (id: string, val: number) => {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, currentEstimatedValue: val } : a)));
  };

  // Save all modifications
  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const promises: Promise<any>[] = [];

      // Accounts
      accounts.forEach((a) => promises.push(updateAccount(a.id, { currentBalance: a.currentBalance })));
      // Incomes
      incomes.forEach((i) => promises.push(updateIncomeSource(i.id, { amount: i.amount })));
      // Expenses
      expenses.forEach((e) => promises.push(updateExpenseCategory(e.id, { monthlyBudget: e.monthlyBudget })));
      // Debts
      debts.forEach((d) => promises.push(updateDebt(d.id, { currentBalance: d.currentBalance, monthlyPayment: d.monthlyPayment, interestRate: d.interestRate })));
      // Businesses
      businesses.forEach((b) => promises.push(updateBusiness(b.id, { currentCapital: b.currentCapital })));
      // Assets
      assets.forEach((a) => promises.push(updateAsset(a.id, { currentEstimatedValue: a.currentEstimatedValue })));

      await Promise.all(promises);

      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        if (onSaved) onSaved();
        onClose();
        // Reload page to re-trigger calculations across all active views
        window.location.reload();
      }, 900);
    } catch (err) {
      console.error('Error saving amounts:', err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-cyan-500/20 p-2 text-cyan-400 border border-cyan-500/30">
              <Sliders size={20} />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight text-white flex items-center gap-2">
                Editor Maestro de Cifras y Montos Reales
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  En Vivo
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Personaliza directamente cualquier monto del sistema: saldos de cuentas, salarios, deudas, capital o activos.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition p-1">
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 pb-2 text-xs">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'accounts' ? 'bg-cyan-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Landmark size={14} />
            <span>Cuentas y Bancos ({accounts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('incomes')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'incomes' ? 'bg-emerald-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp size={14} />
            <span>Ingresos Personales ({incomes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('expenses')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'expenses' ? 'bg-amber-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Wallet size={14} />
            <span>Presupuestos Gastos ({expenses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('debts')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'debts' ? 'bg-rose-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={14} />
            <span>Deudas y Pasivos ({debts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('businesses')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'businesses' ? 'bg-purple-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Building2 size={14} />
            <span>Capital Empresas ({businesses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('assets')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'assets' ? 'bg-blue-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign size={14} />
            <span>Activos Fijos ({assets.length})</span>
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <RefreshCw size={24} className="animate-spin mx-auto mb-2 text-cyan-400" />
              Cargando registros financieros...
            </div>
          ) : (
            <>
              {/* 1. Accounts */}
              {activeTab === 'accounts' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Modifica el saldo actual disponible en cada cuenta, banco o fondo de emergencia:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {accounts.map((acc) => (
                      <div key={acc.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{acc.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">{acc.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{acc.institution || 'Custodia Directa'}</p>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Saldo Actual Disponible:</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2 font-bold text-slate-400">{acc.currency === 'USD' ? '$' : 'C$'}</span>
                            <input
                              type="number"
                              step="0.01"
                              value={acc.currentBalance}
                              onChange={(e) => handleAccountBalanceChange(acc.id, Number(e.target.value))}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-9 pr-3 py-1.5 text-white font-black text-sm focus:border-cyan-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Incomes */}
              {activeTab === 'incomes' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Edita el monto mensual neto de tus fuentes de ingresos personales del titular:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {incomes.map((inc) => (
                      <div key={inc.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{inc.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">{inc.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{inc.frequency} • {inc.type}</p>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Monto Mensual Neto:</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2 font-bold text-slate-400">{inc.currency === 'USD' ? '$' : 'C$'}</span>
                            <input
                              type="number"
                              step="0.01"
                              value={inc.amount}
                              onChange={(e) => handleIncomeAmountChange(inc.id, Number(e.target.value))}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-9 pr-3 py-1.5 text-emerald-400 font-black text-sm focus:border-emerald-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Expenses */}
              {activeTab === 'expenses' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Ajusta el presupuesto mensual límite para cada rubro o categoría de gasto:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {expenses.map((exp) => (
                      <div key={exp.id} className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-2">
                        <div className="font-bold text-white text-sm">{exp.name}</div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Presupuesto Mensual (C$):</label>
                          <input
                            type="number"
                            step="0.01"
                            value={exp.monthlyBudget || 0}
                            onChange={(e) => handleExpenseBudgetChange(exp.id, Number(e.target.value))}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white font-bold text-center focus:border-amber-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Debts */}
              {activeTab === 'debts' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Actualiza el saldo adeudado, cuota mensual o tasa de interés de cada obligación:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {debts.map((d) => (
                      <div key={d.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{d.creditor}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">{d.currency}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Saldo Deuda:</label>
                            <input
                              type="number"
                              value={d.currentBalance}
                              onChange={(e) => handleDebtChange(d.id, 'currentBalance', Number(e.target.value))}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-rose-400 font-bold text-center"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Cuota Mes:</label>
                            <input
                              type="number"
                              value={d.monthlyPayment}
                              onChange={(e) => handleDebtChange(d.id, 'monthlyPayment', Number(e.target.value))}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Tasa %:</label>
                            <input
                              type="number"
                              step="0.1"
                              value={d.interestRate}
                              onChange={(e) => handleDebtChange(d.id, 'interestRate', Number(e.target.value))}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-amber-400 font-bold text-center"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Businesses */}
              {activeTab === 'businesses' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Ajusta el capital propio actual asignado a cada una de tus empresas:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {businesses.map((b) => (
                      <div key={b.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{b.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">{b.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{b.industry}</p>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Capital Actual de Trabajo:</label>
                          <input
                            type="number"
                            value={b.currentCapital}
                            onChange={(e) => handleBusinessCapitalChange(b.id, Number(e.target.value))}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-purple-400 font-black text-center focus:border-purple-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. Assets */}
              {activeTab === 'assets' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Actualiza la tasación y valor de mercado estimado de tus activos fijos:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {assets.map((a) => (
                      <div key={a.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{a.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">{a.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">Categoría: {a.category}</p>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Valor Estimado Actual:</label>
                          <input
                            type="number"
                            value={a.currentEstimatedValue}
                            onChange={(e) => handleAssetValueChange(a.id, Number(e.target.value))}
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-blue-400 font-black text-center focus:border-blue-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-3">
          <div className="flex items-center gap-2">
            {savedSuccess && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <CheckCircle2 size={16} />
                ¡Cifras guardadas y sistema actualizado!
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Cerrar
            </button>
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition disabled:opacity-50"
            >
              <Save size={15} />
              <span>{saving ? 'Guardando...' : 'Guardar y Recalcular Todo'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
