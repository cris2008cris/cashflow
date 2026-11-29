import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  AccountingAccount,
  JournalEntry,
  defaultChartOfAccounts,
  createBalancedJournalEntry,
  generateTrialBalance,
  generateGeneralLedger
} from '../common/accounting';
import {
  BookOpen,
  Scale,
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  AlertTriangle,
  FolderTree,
  Filter,
  DollarSign,
  ArrowRightLeft
} from 'lucide-react';

export const AccountingView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [activeSubTab, setActiveSubTab] = useState<'TRIAL_BALANCE' | 'JOURNAL' | 'LEDGER' | 'CHART'>('TRIAL_BALANCE');

  const [accounts, setAccounts] = useState<AccountingAccount[]>(defaultChartOfAccounts);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [selectedLedgerAccountCode, setSelectedLedgerAccountCode] = useState<string>('1.1.01');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');

  // Formulario de nuevo asiento contable
  const [newEntryForm, setNewEntryForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    reference: '',
    isPersonal: true,
    lines: [
      { accountId: 'acc-1101', accountCode: '1.1.01', accountName: 'Caja y Bóvedas de Efectivo', debit: 0, credit: 0, memo: '' },
      { accountId: 'acc-4101', accountCode: '4.1.01', accountName: 'Salario Alcaldía de Managua', debit: 0, credit: 0, memo: '' },
    ],
  });

  // Cargar datos iniciales
  useEffect(() => {
    // Asiento demostrativo inicial verificado
    try {
      const demoEntry = createBalancedJournalEntry({
        entryNumber: 1,
        date: new Date().toISOString().split('T')[0],
        description: 'Asiento Inicial de Apertura y Conciliación de Saldos',
        reference: 'AST-APERTURA-001',
        isPersonal: true,
        lines: [
          { accountId: 'acc-1101', accountCode: '1.1.01', accountName: 'Caja y Bóvedas de Efectivo', debit: 40500, credit: 0 },
          { accountId: 'acc-1102', accountCode: '1.1.02', accountName: 'Bancos y Billeteras Digitales', debit: 98360.75, credit: 0 },
          { accountId: 'acc-1103', accountCode: '1.1.03', accountName: 'Fondo de Emergencia Líquido', debit: 45000, credit: 0 },
          { accountId: 'acc-3101', accountCode: '3.1.01', accountName: 'Capital Personal Acumulado', debit: 0, credit: 183860.75 },
        ],
      });
      setJournalEntries([demoEntry]);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const trialBalance = generateTrialBalance(accounts, journalEntries);

  const selectedLedgerAccount = accounts.find((a) => a.code === selectedLedgerAccountCode) || accounts[0];
  const ledger = selectedLedgerAccount ? generateGeneralLedger(selectedLedgerAccount, journalEntries) : null;

  const totalModalDebit = newEntryForm.lines.reduce((s, l) => s + Number(l.debit || 0), 0);
  const totalModalCredit = newEntryForm.lines.reduce((s, l) => s + Number(l.credit || 0), 0);
  const modalDifference = Math.abs(totalModalDebit - totalModalCredit);

  const handleAddLine = () => {
    setNewEntryForm((prev) => ({
      ...prev,
      lines: [
        ...prev.lines,
        { accountId: accounts[0].id, accountCode: accounts[0].code, accountName: accounts[0].name, debit: 0, credit: 0, memo: '' },
      ],
    }));
  };

  const handleLineChange = (index: number, field: string, val: any) => {
    const updated = [...newEntryForm.lines];
    if (field === 'accountCode') {
      const acc = accounts.find((a) => a.code === val);
      if (acc) {
        updated[index] = { ...updated[index], accountId: acc.id, accountCode: acc.code, accountName: acc.name };
      }
    } else {
      updated[index] = { ...updated[index], [field]: val };
    }
    setNewEntryForm((prev) => ({ ...prev, lines: updated }));
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    try {
      const entry = createBalancedJournalEntry({
        entryNumber: journalEntries.length + 1,
        date: newEntryForm.date,
        description: newEntryForm.description,
        reference: newEntryForm.reference || undefined,
        isPersonal: newEntryForm.isPersonal,
        lines: newEntryForm.lines.map((l) => ({
          ...l,
          debit: Number(l.debit || 0),
          credit: Number(l.credit || 0),
        })),
      });

      setJournalEntries((prev) => [entry, ...prev]);
      setIsModalOpen(false);
      setNewEntryForm({
        date: new Date().toISOString().split('T')[0],
        description: '',
        reference: '',
        isPersonal: true,
        lines: [
          { accountId: 'acc-1101', accountCode: '1.1.01', accountName: 'Caja y Bóvedas de Efectivo', debit: 0, credit: 0, memo: '' },
          { accountId: 'acc-4101', accountCode: '4.1.01', accountName: 'Salario Alcaldía de Managua', debit: 0, credit: 0, memo: '' },
        ],
      });
    } catch (err: any) {
      setModalError(err.message || 'Error al validar el asiento');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Contabilidad y Partida Doble</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Motor de integridad financiera: Catálogo de Cuentas, Libro Diario, Libro Mayor y Balanza de Comprobación con estricto balance Debe = Haber.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
        >
          <Plus size={16} />
          <span>Nuevo Asiento Contable</span>
        </button>
      </div>

      {/* Navegación por Pestañas Contables */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('TRIAL_BALANCE')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeSubTab === 'TRIAL_BALANCE'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scale size={15} />
          <span>Balanza de Comprobación</span>
        </button>

        <button
          onClick={() => setActiveSubTab('JOURNAL')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeSubTab === 'JOURNAL'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen size={15} />
          <span>Libro Diario ({journalEntries.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('LEDGER')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeSubTab === 'LEDGER'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileSpreadsheet size={15} />
          <span>Libro Mayor</span>
        </button>

        <button
          onClick={() => setActiveSubTab('CHART')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeSubTab === 'CHART'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FolderTree size={15} />
          <span>Catálogo de Cuentas ({accounts.length})</span>
        </button>
      </div>

      {/* Contenido: Balanza de Comprobación */}
      {activeSubTab === 'TRIAL_BALANCE' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-navy-900/60 p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${trialBalance.isBalanced ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {trialBalance.isBalanced ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {trialBalance.isBalanced ? 'Balanza Cuadrada y Equilibrada' : 'Descuadre Contable Detectado'}
                </h3>
                <p className="text-xs text-slate-400">
                  Total Débitos: {formatMoney(trialBalance.totalDebitSum)} | Total Créditos: {formatMoney(trialBalance.totalCreditSum)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Diferencia Neta</span>
              <p className={`text-base font-black ${trialBalance.isBalanced ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatMoney(Math.abs(trialBalance.totalDebitSum - trialBalance.totalCreditSum))}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-navy-900">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-navy-950/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Cuenta Contable</th>
                  <th className="px-4 py-3 text-right">Saldo Inicial</th>
                  <th className="px-4 py-3 text-right">Débitos (Debe)</th>
                  <th className="px-4 py-3 text-right">Créditos (Haber)</th>
                  <th className="px-4 py-3 text-right">Saldo Final</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {trialBalance.items.map((it) => (
                  <tr key={it.code} className="hover:bg-slate-800/20 transition">
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-400">{it.code}</td>
                    <td className="px-4 py-2.5 font-medium text-white">{it.name}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-300">{formatMoney(it.initialBalance)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-emerald-400">{it.totalDebit > 0 ? formatMoney(it.totalDebit) : '-'}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-cyan-400">{it.totalCredit > 0 ? formatMoney(it.totalCredit) : '-'}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-white">{formatMoney(it.finalBalance)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-slate-700 bg-navy-950 font-bold text-white">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-right uppercase text-slate-400">Totales Cuadrados:</td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-400">{formatMoney(trialBalance.totalDebitSum)}</td>
                  <td className="px-4 py-3 text-right font-mono text-cyan-400">{formatMoney(trialBalance.totalCreditSum)}</td>
                  <td className="px-4 py-3 text-right font-mono text-white">
                    {trialBalance.isBalanced ? '✓ OK' : '✗ DESCUADRE'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Contenido: Libro Diario */}
      {activeSubTab === 'JOURNAL' && (
        <div className="space-y-4">
          {journalEntries.map((entry) => (
            <div key={entry.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                      Asiento #{entry.entryNumber}
                    </span>
                    <span className="text-xs text-slate-400">{entry.date}</span>
                    {entry.reference && (
                      <span className="text-xs text-slate-400 bg-navy-950 px-2 py-0.5 rounded border border-slate-800">
                        Ref: {entry.reference}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">{entry.description}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400 border border-emerald-500/20">
                    POSTED (Asentado)
                  </span>
                </div>
              </div>

              {/* Líneas del asiento */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800/80">
                    <tr>
                      <th className="py-2">Código</th>
                      <th className="py-2">Cuenta</th>
                      <th className="py-2 text-right">Debe (Débito)</th>
                      <th className="py-2 text-right">Haber (Crédito)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {entry.lines.map((line) => (
                      <tr key={line.id}>
                        <td className="py-2 font-mono text-slate-400">{line.accountCode}</td>
                        <td className="py-2 text-slate-200">{line.accountName}</td>
                        <td className="py-2 text-right font-mono text-emerald-400 font-semibold">
                          {line.debit > 0 ? formatMoney(line.debit) : '-'}
                        </td>
                        <td className="py-2 text-right font-mono text-cyan-400 font-semibold">
                          {line.credit > 0 ? formatMoney(line.credit) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-slate-700/80 font-bold text-slate-200">
                    <tr>
                      <td colSpan={2} className="py-2 text-right text-[11px] uppercase text-slate-400">Total:</td>
                      <td className="py-2 text-right font-mono text-emerald-400">{formatMoney(entry.totalDebit)}</td>
                      <td className="py-2 text-right font-mono text-cyan-400">{formatMoney(entry.totalCredit)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Contenido: Libro Mayor */}
      {activeSubTab === 'LEDGER' && ledger && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-slate-800 bg-navy-900/60 p-4 gap-3">
            <div>
              <span className="text-xs text-slate-400">Seleccionar Cuenta Contable:</span>
              <select
                value={selectedLedgerAccountCode}
                onChange={(e) => setSelectedLedgerAccountCode(e.target.value)}
                className="mt-1 block rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-xs font-semibold text-white focus:border-emerald-500 focus:outline-none"
              >
                {accounts.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} — {a.name} ({a.accountClass})
                  </option>
                ))}
              </select>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase text-slate-500">Saldo Final en Mayor</span>
              <p className="text-xl font-black text-emerald-400">{formatMoney(ledger.finalBalance)}</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <h4 className="text-sm font-bold text-white mb-3">
              Extracto de Movimientos: {ledger.account.code} - {ledger.account.name}
            </h4>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-navy-950/60 text-[10px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="px-3 py-2">Fecha</th>
                  <th className="px-3 py-2">Asiento #</th>
                  <th className="px-3 py-2">Descripción</th>
                  <th className="px-3 py-2 text-right">Debe</th>
                  <th className="px-3 py-2 text-right">Haber</th>
                  <th className="px-3 py-2 text-right">Saldo Progresivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                <tr className="bg-slate-800/10">
                  <td colSpan={5} className="px-3 py-2 font-semibold text-slate-400">Saldo Inicial</td>
                  <td className="px-3 py-2 text-right font-mono font-bold text-white">{formatMoney(ledger.initialBalance)}</td>
                </tr>
                {ledger.entries.map((e, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/20">
                    <td className="px-3 py-2 text-slate-300">{e.date}</td>
                    <td className="px-3 py-2 font-mono text-emerald-400">#{e.entryNumber}</td>
                    <td className="px-3 py-2 text-slate-200">{e.description}</td>
                    <td className="px-3 py-2 text-right font-mono text-emerald-400">{e.debit > 0 ? formatMoney(e.debit) : '-'}</td>
                    <td className="px-3 py-2 text-right font-mono text-cyan-400">{e.credit > 0 ? formatMoney(e.credit) : '-'}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-white">{formatMoney(e.runningBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Contenido: Catálogo de Cuentas */}
      {activeSubTab === 'CHART' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-navy-900">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-navy-950/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Nombre de Cuenta</th>
                <th className="px-4 py-3">Clase Contable</th>
                <th className="px-4 py-3">Naturaleza</th>
                <th className="px-4 py-3">Ámbito</th>
                <th className="px-4 py-3 text-right">Saldo Base</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {accounts.map((acc) => (
                <tr key={acc.code} className="hover:bg-slate-800/20 transition">
                  <td className="px-4 py-2.5 font-mono font-bold text-slate-300">{acc.code}</td>
                  <td className="px-4 py-2.5 font-medium text-white" style={{ paddingLeft: `${(acc.level - 1) * 20 + 16}px` }}>
                    {acc.level > 1 && <span className="text-slate-600 mr-2">└</span>}
                    {acc.name}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      {acc.accountClass}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-400">{acc.normalBalance === 'DEBIT' ? 'Débito' : 'Crédito'}</td>
                  <td className="px-4 py-2.5">
                    {acc.isPersonal ? (
                      <span className="text-emerald-400 font-semibold">Personal</span>
                    ) : (
                      <span className="text-cyan-400 font-semibold">Empresarial</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-white">{formatMoney(acc.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de Nuevo Asiento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Scale className="text-emerald-400" size={18} />
                <span>Registrar Asiento Contable Balanceado</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {modalError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveEntry} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-slate-400">Fecha del Asiento</label>
                  <input
                    type="date"
                    value={newEntryForm.date}
                    onChange={(e) => setNewEntryForm({ ...newEntryForm, date: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white focus:border-emerald-500"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-400">Glosa / Concepto Contable</label>
                  <input
                    type="text"
                    value={newEntryForm.description}
                    onChange={(e) => setNewEntryForm({ ...newEntryForm, description: e.target.value })}
                    placeholder="Ej. Cobro de salario quincenal y depósito en banco"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              {/* Líneas del asiento */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-300">Líneas Contables (Mínimo 2):</span>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Plus size={14} /> Añadir Cuenta
                  </button>
                </div>

                <div className="space-y-2">
                  {newEntryForm.lines.map((line, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center rounded-xl bg-navy-950 p-2.5 border border-slate-800">
                      <div className="col-span-6">
                        <select
                          value={line.accountCode}
                          onChange={(e) => handleLineChange(idx, 'accountCode', e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1.5 text-xs text-white"
                        >
                          {accounts.map((a) => (
                            <option key={a.code} value={a.code}>
                              {a.code} - {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Debe (C$)"
                          value={line.debit || ''}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleLineChange(idx, 'debit', e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1.5 text-xs text-emerald-400 font-mono text-right"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Haber (C$)"
                          value={line.credit || ''}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleLineChange(idx, 'credit', e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1.5 text-xs text-cyan-400 font-mono text-right"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verificador de Cuadre */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-navy-950 p-3">
                <div className="text-slate-400">
                  Total Debe: <span className="font-mono font-bold text-emerald-400">{formatMoney(totalModalDebit)}</span> | Total Haber: <span className="font-mono font-bold text-cyan-400">{formatMoney(totalModalCredit)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase text-slate-400">Diferencia:</span>
                  <span className={`font-mono font-black ${modalDifference === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatMoney(modalDifference)} {modalDifference === 0 ? '✓ Cuadrado' : '✗ Descuadrado'}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 font-bold text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={modalDifference > 0.01}
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Guardar Asiento Contable
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
