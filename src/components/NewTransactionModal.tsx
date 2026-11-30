import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchAccounts, fetchBusinesses, fetchPersonalFinance, createTransaction } from '../api';
import { FinancialAccount, Business, ExpenseCategory } from '../types';
import { PlusCircle, ArrowLeftRight, CheckCircle2 } from 'lucide-react';

export const NewTransactionModal: React.FC = () => {
  const { isNewTxModalOpen, setIsNewTxModalOpen, selectedBusinessId } = useFinancial();
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);

  const [form, setForm] = useState({
    type: 'INCOME',
    description: '',
    amount: '',
    currency: 'NIO',
    accountId: '',
    categoryId: '',
    businessId: selectedBusinessId !== 'ALL' ? selectedBusinessId : '',
    isRecurring: false,
    isExtraordinary: false,
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (isNewTxModalOpen) {
      Promise.all([fetchAccounts(), fetchBusinesses(), fetchPersonalFinance()]).then(
        ([accs, bsns, pers]) => {
          setAccounts(accs);
          setBusinesses(bsns);
          setCategories(pers.expenseCategories || []);
          if (accs.length > 0 && !form.accountId) {
            setForm((prev) => ({ ...prev, accountId: accs[0].id }));
          }
        }
      );
    }
  }, [isNewTxModalOpen]);

  if (!isNewTxModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTransaction({
        ...form,
        amount: Number(form.amount),
        businessId: form.businessId || undefined,
        categoryId: form.categoryId || undefined,
      });
      setIsNewTxModalOpen(false);
      window.location.reload(); // Simple reload or query invalidation
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-navy-900 p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle className="text-emerald-400" size={18} />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Registrar Movimiento Real
            </h3>
          </div>
          <button onClick={() => setIsNewTxModalOpen(false)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Tipo: Ingreso o Egreso */}
          <div className="flex rounded-xl border border-slate-700 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setForm({ ...form, type: 'INCOME' })}
              className={`flex-1 rounded-lg py-1.5 font-bold transition ${
                form.type === 'INCOME' ? 'bg-emerald-500 text-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              + Ingreso
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, type: 'EXPENSE' })}
              className={`flex-1 rounded-lg py-1.5 font-bold transition ${
                form.type === 'EXPENSE' ? 'bg-rose-500 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              - Egreso
            </button>
          </div>

          <div>
            <label className="text-slate-300 font-semibold mb-1 block">Descripción o Concepto:</label>
            <input
              type="text"
              required
              placeholder="Ej: Cobro de factura cliente, Compra de suministros"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-300 font-semibold mb-1 block">Monto:</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                placeholder="0.00"
                value={form.amount}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-black text-sm text-right"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold mb-1 block">Moneda:</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
              >
                <option value="NIO">Córdoba (C$)</option>
                <option value="USD">Dólar ($)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold mb-1 block">Cuenta Receptora / Pagadora:</label>
            <select
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-semibold"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.currency})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-300 font-semibold mb-1 block">Asignar a Empresa (Opcional):</label>
            <select
              value={form.businessId}
              onChange={(e) => setForm({ ...form, businessId: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            >
              <option value="">Personal / Sin empresa asignada</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {form.type === 'EXPENSE' && (
            <div>
              <label className="text-slate-300 font-semibold mb-1 block">Categoría de Gasto:</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="">Selecciona categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isRecurring}
                onChange={(e) => setForm({ ...form, isRecurring: e.target.checked })}
                className="accent-emerald-500 rounded"
              />
              <span>Recurrente Mensual</span>
            </label>
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isExtraordinary}
                onChange={(e) => setForm({ ...form, isExtraordinary: e.target.checked })}
                className="accent-emerald-500 rounded"
              />
              <span>Extraordinario</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsNewTxModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
            >
              Guardar Movimiento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
