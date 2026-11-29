import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchTransactions, fetchAccounts, fetchBusinesses } from '../api';
import { Transaction } from '../types';
import { ArrowLeftRight, Plus, Search, Filter, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const TransactionsView: React.FC = () => {
  const { formatMoney, selectedBusinessId, setIsNewTxModalOpen } = useFinancial();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = () => {
    fetchTransactions(selectedBusinessId).then((res) => {
      setTransactions(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, [selectedBusinessId]);

  const filtered = transactions.filter((t) => {
    const matchesType = filterType === 'ALL' || t.type === filterType;
    const matchesSearch =
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.account?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category?.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Libro de Ingresos y Egresos</h1>
          <p className="text-xs text-slate-400 mt-1">
            Registro cronológico de movimientos financieros reales, categorizados y conciliados con sus cuentas correspondientes.
          </p>
        </div>

        <button
          onClick={() => setIsNewTxModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
        >
          <Plus size={16} />
          <span>Registrar Transacción</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center rounded-xl border border-slate-800 bg-navy-900 p-1">
          <button
            onClick={() => setFilterType('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              filterType === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Todos ({transactions.length})
          </button>
          <button
            onClick={() => setFilterType('INCOME')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              filterType === 'INCOME' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Ingresos
          </button>
          <button
            onClick={() => setFilterType('EXPENSE')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              filterType === 'EXPENSE' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Egresos
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por concepto o cuenta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-3">Fecha</th>
                <th className="py-3 px-3">Descripción</th>
                <th className="py-3 px-3">Cuenta Afectada</th>
                <th className="py-3 px-3">Categoría / Negocio</th>
                <th className="py-3 px-3 text-right">Moneda Origen</th>
                <th className="py-3 px-3 text-right">Monto (C$)</th>
                <th className="py-3 px-3 text-right">Monto ($ USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((tx) => {
                const isInc = tx.type === 'INCOME';
                return (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3 text-slate-400 font-mono">
                      {new Date(tx.date).toLocaleDateString('es-NI')}
                    </td>
                    <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-lg ${
                          isInc ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {isInc ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      </div>
                      <span>{tx.description}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-300">{tx.account?.name || 'Caja / Banco'}</td>
                    <td className="py-3 px-3 text-slate-400">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium">
                        {tx.category?.name || tx.business?.name || 'General'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-400 font-mono">
                      {tx.currency} {tx.amount.toLocaleString()}
                    </td>
                    <td className={`py-3 px-3 text-right font-black ${isInc ? 'text-emerald-400' : 'text-slate-200'}`}>
                      {isInc ? '+' : '-'}C${tx.amountNIO.toLocaleString('es-NI', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-300 font-mono">
                      ${tx.amountUSD.toFixed(2)}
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
