import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchAccounts, transferFunds, createAccount, updateAccount } from '../api';
import { FinancialAccount } from '../types';
import { Landmark, ArrowRightLeft, Plus, CheckCircle, Shield, Wallet, CreditCard, PiggyBank, Edit2, Check, X, Sliders } from 'lucide-react';
import { NumericInput } from '../components/ui/NumericInput';

export const AccountsView: React.FC = () => {
  const { formatMoney, setIsAmountsEditorOpen } = useFinancial();
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState<number>(0);
  const [transferForm, setTransferForm] = useState({
    sourceAccountId: '',
    destinationAccountId: '',
    amount: '',
    notes: '',
  });
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = () => {
    fetchAccounts().then((res) => {
      setAccounts(res);
      setLoading(false);
      if (res.length >= 2) {
        setTransferForm((prev) => ({
          ...prev,
          sourceAccountId: res[0].id,
          destinationAccountId: res[1].id,
        }));
      }
    });
  };

  const handleSaveBalance = async (accountId: string) => {
    try {
      await updateAccount(accountId, { currentBalance: editBalance });
      setEditingAccountId(null);
      loadData();
      setStatusMsg('Saldo actualizado correctamente en el sistema.');
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const res = await transferFunds({
        sourceAccountId: transferForm.sourceAccountId,
        destinationAccountId: transferForm.destinationAccountId,
        amount: Number(transferForm.amount),
        notes: transferForm.notes,
      });
      if (res.error) {
        setStatusMsg(`Error: ${res.error}`);
      } else {
        setStatusMsg('Transferencia interna completada exitosamente sin duplicar ingresos/egresos.');
        loadData();
        setIsTransferModalOpen(false);
        setTransferForm((prev) => ({ ...prev, amount: '', notes: '' }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'PERSONAL_CASH':
      case 'BUSINESS_CASH':
        return <Wallet className="text-emerald-400" size={20} />;
      case 'BANK':
      case 'SAVINGS':
        return <Landmark className="text-cyan-400" size={20} />;
      case 'WALLET':
        return <CreditCard className="text-amber-400" size={20} />;
      case 'EMERGENCY_FUND':
        return <PiggyBank className="text-indigo-400" size={20} />;
      default:
        return <Landmark className="text-slate-400" size={20} />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Cuentas Financieras y Bóvedas</h1>
          <p className="text-xs text-slate-400 mt-1">
            Administración multimoneda (NIO / USD) de efectivo, bancos, billeteras digitales y transferencias internas auditadas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAmountsEditorOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400 transition"
          >
            <Sliders size={15} className="text-cyan-400" />
            <span>Ajustar Todos los Saldos</span>
          </button>

          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
          >
            <ArrowRightLeft size={16} />
            <span>Transferencia Entre Cuentas</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-400 flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((acc) => {
          const isEditing = editingAccountId === acc.id;
          return (
            <div
              key={acc.id}
              className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg flex flex-col justify-between hover:border-slate-700 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="rounded-xl bg-slate-800/80 p-2.5">{getAccountIcon(acc.type)}</div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      {acc.currency}
                    </span>
                    <button
                      onClick={() => {
                        setEditingAccountId(acc.id);
                        setEditBalance(acc.currentBalance);
                      }}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-cyan-300 hover:bg-slate-700 transition"
                      title="Editar saldo de esta cuenta"
                    >
                      <Edit2 size={12} />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-white text-base">{acc.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{acc.institution || 'Custodia Directa'}</p>
                {acc.accountNumber && (
                  <p className="text-[11px] text-slate-500 font-mono mt-1">No: {acc.accountNumber}</p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80">
                <span className="text-xs text-slate-400 block mb-1">Saldo Disponible:</span>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <NumericInput
                      value={editBalance}
                      onChangeValue={(val) => setEditBalance(val)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-cyan-500 bg-slate-950 px-2 py-1 text-sm font-black text-white focus:outline-none text-right"
                    />
                    <button
                      onClick={() => handleSaveBalance(acc.id)}
                      className="p-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 font-bold"
                      title="Guardar saldo"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => setEditingAccountId(null)}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                      title="Cancelar"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-between">
                    <p className="text-2xl font-black text-emerald-400">
                      {formatMoney(acc.currentBalance, acc.currency as any)}
                    </p>
                    <button
                      onClick={() => {
                        setEditingAccountId(acc.id);
                        setEditBalance(acc.currentBalance);
                      }}
                      className="text-[11px] text-cyan-400 hover:underline font-semibold"
                    >
                      Modificar
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Transfer Modal (Section 6 Requirement: no duplication of P&L) */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="text-emerald-400" size={18} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Transferencia Interna
                </h3>
              </div>
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Regla obligatoria de auditoría: Este movimiento reasigna liquidez entre cuentas sin computarse como ingreso o egreso nuevo.
            </p>

            <form onSubmit={handleTransfer} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Cuenta de Origen:</label>
                <select
                  value={transferForm.sourceAccountId}
                  onChange={(e) => setTransferForm({ ...transferForm, sourceAccountId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatMoney(a.currentBalance, a.currency as any)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Cuenta de Destino:</label>
                <select
                  value={transferForm.destinationAccountId}
                  onChange={(e) => setTransferForm({ ...transferForm, destinationAccountId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatMoney(a.currentBalance, a.currency as any)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Monto a Transferir:</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={transferForm.amount}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-black text-sm text-right"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Motivo / Notas de Conciliación:</label>
                <input
                  type="text"
                  placeholder="Ej: Fondeo de caja chica o retiro personal de utilidades"
                  value={transferForm.notes}
                  onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
                >
                  Ejecutar Transferencia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
