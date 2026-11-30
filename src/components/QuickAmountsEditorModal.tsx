import React, { useState, useEffect } from 'react';
import { useFinancial, AmountsEditorTab } from '../context/FinancialContext';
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
  fetchGoals,
  updateGoal,
  fetchProducts,
  updateProduct,
} from '../api';
import {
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
  TrendingUp,
  Target,
  Package,
  Layers,
  ArrowRight
} from 'lucide-react';
import { NumericInput } from './ui/NumericInput';

interface QuickAmountsEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const QuickAmountsEditorModal: React.FC<QuickAmountsEditorProps> = ({ isOpen, onClose, onSaved }) => {
  const { formatMoney, amountsEditorTab, setAmountsEditorTab } = useFinancial();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // States for all financial entities
  const [accounts, setAccounts] = useState<any[]>([]);
  const [incomes, setIncomes] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [debts, setDebts] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [accRes, pfRes, dbtRes, astRes, bizRes, goalRes, prodRes] = await Promise.all([
        fetchAccounts(),
        fetchPersonalFinance(),
        fetchDebts(),
        fetchAssets(),
        fetchBusinesses(),
        fetchGoals(),
        fetchProducts(),
      ]);

      setAccounts(accRes || []);
      setIncomes(pfRes?.incomeSources || []);
      setExpenses(pfRes?.expenseCategories || []);
      setDebts(dbtRes || []);
      setAssets(astRes || []);
      setBusinesses(bizRes || []);
      setGoals(goalRes || []);
      setProducts(prodRes || []);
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

  // Handlers for Accounts
  const handleAccountChange = (id: string, field: string, val: number) => {
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: val } : a)));
  };

  // Handlers for Incomes
  const handleIncomeAmountChange = (id: string, val: number) => {
    setIncomes((prev) => prev.map((i) => (i.id === id ? { ...i, amount: val } : i)));
  };

  // Handlers for Expenses
  const handleExpenseChange = (id: string, field: string, val: number) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, [field]: val } : e)));
  };

  // Handlers for Debts
  const handleDebtChange = (id: string, field: string, val: number) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: val } : d)));
  };

  // Handlers for Businesses
  const handleBusinessChange = (id: string, field: string, val: number) => {
    setBusinesses((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: val } : b)));
  };

  // Handlers for Assets
  const handleAssetChange = (id: string, field: string, val: number) => {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: val } : a)));
  };

  // Handlers for Goals
  const handleGoalChange = (id: string, field: string, val: number) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, [field]: val } : g)));
  };

  // Handlers for Products
  const handleProductChange = (id: string, field: string, val: number) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: val } : p)));
  };

  // Save all modifications
  const handleSaveAll = async () => {
    setSaving(true);
    setSavedSuccess(false);
    try {
      const promises: Promise<any>[] = [];

      // Accounts
      accounts.forEach((a) => {
        promises.push(updateAccount(a.id, { currentBalance: a.currentBalance, initialBalance: a.initialBalance }));
      });

      // Incomes
      incomes.forEach((i) => {
        promises.push(updateIncomeSource(i.id, { amount: i.amount }));
      });

      // Expenses
      expenses.forEach((e) => {
        promises.push(updateExpenseCategory(e.id, { monthlyBudget: e.monthlyBudget, spent: e.spent }));
      });

      // Debts
      debts.forEach((d) => {
        promises.push(
          updateDebt(d.id, {
            currentBalance: d.currentBalance,
            originalAmount: d.originalAmount,
            monthlyPayment: d.monthlyPayment,
            interestRate: d.interestRate,
          })
        );
      });

      // Businesses
      businesses.forEach((b) => {
        promises.push(updateBusiness(b.id, { currentCapital: b.currentCapital, initialCapital: b.initialCapital }));
      });

      // Assets
      assets.forEach((a) => {
        promises.push(
          updateAsset(a.id, {
            currentEstimatedValue: a.currentEstimatedValue,
            acquisitionCost: a.acquisitionCost,
            usefulLifeYears: a.usefulLifeYears,
          })
        );
      });

      // Goals
      goals.forEach((g) => {
        promises.push(
          updateGoal(g.id, {
            targetAmount: g.targetAmount,
            currentAmount: g.currentAmount,
            monthlyContribution: g.monthlyContribution,
          })
        );
      });

      // Products
      products.forEach((p) => {
        promises.push(
          updateProduct(p.id, {
            purchasePrice: p.purchasePrice,
            retailPrice: p.retailPrice,
            wholesalePrice: p.wholesalePrice,
            stock: p.stock,
            minStock: p.minStock,
          })
        );
      });

      await Promise.all(promises);
      setSavedSuccess(true);
      if (onSaved) onSaved();

      setTimeout(() => {
        onClose();
      }, 900);
    } catch (e) {
      console.error('Error guardando montos:', e);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-navy-900 p-3.5 sm:p-6 shadow-2xl space-y-3 sm:space-y-4 max-h-[95vh] sm:max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-cyan-500/20 p-2 text-cyan-400 border border-cyan-500/30">
              <Sliders size={22} />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight text-white flex items-center gap-2">
                Editor Maestro de Montos Reales
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  Sin Ceros Antepuestos · 100% Editable
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Ajusta de forma directa cualquier cifra visible de la plataforma. Modifica saldos, presupuestos, ingresos, deudas, capital y activos.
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
            onClick={() => setAmountsEditorTab('accounts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'accounts' ? 'bg-cyan-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Landmark size={13} />
            <span>Cuentas & Cajas ({accounts.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('incomes')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'incomes' ? 'bg-emerald-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp size={13} />
            <span>Ingresos Personales ({incomes.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('expenses')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'expenses' ? 'bg-amber-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Wallet size={13} />
            <span>Presupuestos Gastos ({expenses.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('debts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'debts' ? 'bg-rose-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard size={13} />
            <span>Deudas & Pasivos ({debts.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('businesses')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'businesses' ? 'bg-purple-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Building2 size={13} />
            <span>Capital Empresas ({businesses.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('assets')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'assets' ? 'bg-blue-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign size={13} />
            <span>Activos Fijos ({assets.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('goals')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'goals' ? 'bg-indigo-500 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Target size={13} />
            <span>Metas Financieras ({goals.length})</span>
          </button>

          <button
            onClick={() => setAmountsEditorTab('products')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              amountsEditorTab === 'products' ? 'bg-teal-500 text-black shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Package size={13} />
            <span>Productos & Stock ({products.length})</span>
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <RefreshCw size={26} className="animate-spin mx-auto mb-2 text-cyan-400" />
              Cargando todos los registros financieros...
            </div>
          ) : (
            <>
              {/* 1. Accounts */}
              {amountsEditorTab === 'accounts' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Modifica el saldo actual disponible o el saldo inicial de apertura de cada cuenta bancaria o caja:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {accounts.map((acc) => (
                      <div key={acc.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{acc.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">{acc.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{acc.institution || 'Custodia Directa'} • Tipo: {acc.type}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Saldo Actual:</label>
                            <NumericInput
                              value={acc.currentBalance}
                              onChangeValue={(val) => handleAccountChange(acc.id, 'currentBalance', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white font-black text-sm text-right focus:border-cyan-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Saldo Apertura:</label>
                            <NumericInput
                              value={acc.initialBalance}
                              onChangeValue={(val) => handleAccountChange(acc.id, 'initialBalance', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-300 font-bold text-sm text-right focus:border-slate-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Incomes */}
              {amountsEditorTab === 'incomes' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Edita el sueldo o monto mensual neto de tus fuentes de ingresos personales:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {incomes.map((inc) => (
                      <div key={inc.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{inc.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">{inc.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{inc.frequency} • {inc.type}</p>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Monto Mensual Neto:</label>
                          <NumericInput
                            value={inc.amount}
                            onChangeValue={(val) => handleIncomeAmountChange(inc.id, val)}
                            placeholder="0.00"
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-emerald-400 font-black text-sm text-right focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Expenses */}
              {amountsEditorTab === 'expenses' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Ajusta tanto el presupuesto límite mensual como el monto real ejecutado de cada rubro de gasto:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {expenses.map((exp) => (
                      <div key={exp.id} className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-2">
                        <div className="font-bold text-white text-sm flex items-center justify-between">
                          <span>{exp.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">C$</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Presupuesto (C$):</label>
                            <NumericInput
                              value={exp.monthlyBudget}
                              onChangeValue={(val) => handleExpenseChange(exp.id, 'monthlyBudget', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-right focus:border-amber-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Gasto Real (C$):</label>
                            <NumericInput
                              value={exp.spent}
                              onChangeValue={(val) => handleExpenseChange(exp.id, 'spent', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-cyan-400 font-bold text-right focus:border-cyan-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Debts */}
              {amountsEditorTab === 'debts' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Actualiza saldo adeudado, cuota mensual fijada, tasa anual y monto original de cada crédito:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {debts.map((d) => (
                      <div key={d.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{d.creditor}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">{d.currency}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-rose-400 block mb-1">Saldo Insoluto:</label>
                            <NumericInput
                              value={d.currentBalance}
                              onChangeValue={(val) => handleDebtChange(d.id, 'currentBalance', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-rose-400 font-black text-right"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Monto Original:</label>
                            <NumericInput
                              value={d.originalAmount}
                              onChangeValue={(val) => handleDebtChange(d.id, 'originalAmount', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-300 font-bold text-right"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Cuota Mensual:</label>
                            <NumericInput
                              value={d.monthlyPayment}
                              onChangeValue={(val) => handleDebtChange(d.id, 'monthlyPayment', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white font-bold text-right"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-amber-400 block mb-1">Tasa Interés Anual %:</label>
                            <NumericInput
                              value={d.interestRate}
                              onChangeValue={(val) => handleDebtChange(d.id, 'interestRate', val)}
                              placeholder="0.0"
                              step="0.1"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-amber-400 font-black text-right"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Businesses */}
              {amountsEditorTab === 'businesses' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Ajusta el capital actual de trabajo y el capital de inversión inicial de cada empresa:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {businesses.map((b) => (
                      <div key={b.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{b.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">{b.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{b.industry}</p>
                        <div className="space-y-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-purple-400 block mb-1">Capital Actual de Trabajo:</label>
                            <NumericInput
                              value={b.currentCapital}
                              onChangeValue={(val) => handleBusinessChange(b.id, 'currentCapital', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-purple-500/40 bg-slate-900 px-3 py-1.5 text-purple-400 font-black text-sm text-right focus:border-purple-400 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Capital Inicial Invertido:</label>
                            <NumericInput
                              value={b.initialCapital}
                              onChangeValue={(val) => handleBusinessChange(b.id, 'initialCapital', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 font-bold text-sm text-right focus:border-slate-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. Assets */}
              {amountsEditorTab === 'assets' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Actualiza la tasación de mercado estimada, costo de adquisición original y años de vida útil:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {assets.map((a) => (
                      <div key={a.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{a.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">{a.currency}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">Categoría: {a.category}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-blue-400 block mb-1">Valor de Mercado:</label>
                            <NumericInput
                              value={a.currentEstimatedValue}
                              onChangeValue={(val) => handleAssetChange(a.id, 'currentEstimatedValue', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-blue-500/40 bg-slate-900 px-2.5 py-1.5 text-blue-400 font-black text-right focus:border-blue-400 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Costo Adquisición:</label>
                            <NumericInput
                              value={a.acquisitionCost}
                              onChangeValue={(val) => handleAssetChange(a.id, 'acquisitionCost', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200 font-bold text-right focus:border-slate-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. Goals */}
              {amountsEditorTab === 'goals' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Modifica el monto objetivo a alcanzar y la cantidad actualmente ahorrada en tus metas financieras:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {goals.map((g) => (
                      <div key={g.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{g.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-400 font-bold">Meta</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">Monto Objetivo Meta:</label>
                            <NumericInput
                              value={g.targetAmount}
                              onChangeValue={(val) => handleGoalChange(g.id, 'targetAmount', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-emerald-400 font-black text-right"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-cyan-400 block mb-1">Ahorro Actual Acumulado:</label>
                            <NumericInput
                              value={g.currentAmount}
                              onChangeValue={(val) => handleGoalChange(g.id, 'currentAmount', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-cyan-400 font-black text-right"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. Products */}
              {amountsEditorTab === 'products' && (
                <div className="space-y-3">
                  <p className="text-slate-400 text-xs">
                    Edita precios de venta, costos de compra y existencias de stock de cualquier producto o servicio:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {products.map((p) => (
                      <div key={p.id} className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-sm">{p.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-teal-400 font-bold">{p.currency}</span>
                        </div>
                        <p className="text-[10px] text-slate-400">SKU: {p.sku || p.id} • {p.unit}</p>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Costo Compra:</label>
                            <NumericInput
                              value={p.purchasePrice}
                              onChangeValue={(val) => handleProductChange(p.id, 'purchasePrice', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 font-bold text-right"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">Precio Venta:</label>
                            <NumericInput
                              value={p.retailPrice}
                              onChangeValue={(val) => handleProductChange(p.id, 'retailPrice', val)}
                              placeholder="0.00"
                              className="w-full rounded-lg border border-emerald-500/40 bg-slate-900 px-2 py-1 text-emerald-400 font-black text-right"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-cyan-400 block mb-1">Stock Actual:</label>
                            <NumericInput
                              value={p.stock}
                              onChangeValue={(val) => handleProductChange(p.id, 'stock', val)}
                              placeholder="0"
                              className="w-full rounded-lg border border-cyan-500/40 bg-slate-900 px-2 py-1 text-cyan-400 font-black text-right"
                            />
                          </div>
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
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 animate-pulse">
                <CheckCircle2 size={16} />
                ¡Todas las cifras fueron actualizadas y guardadas con éxito!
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
              <span>{saving ? 'Guardando en Base de Datos...' : 'Guardar y Recalcular Todo'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
