import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchDashboard, fetchTransactions, fetchAccounts, fetchProducts } from '../api';
import { FileSpreadsheet, Download, Upload, FileText, CheckCircle2, DollarSign } from 'lucide-react';
import * as XLSX from 'xlsx';

export const ReportsView: React.FC = () => {
  const { formatMoney, currency } = useFinancial();
  const [reportType, setReportType] = useState<'INCOME_STATEMENT' | 'BALANCE_SHEET' | 'CASH_FLOW'>('INCOME_STATEMENT');
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchDashboard().then(setData);
  }, []);

  const exportToExcel = () => {
    if (!data) return;
    const s = data.summary;

    let exportData: any[] = [];
    if (reportType === 'INCOME_STATEMENT') {
      exportData = [
        { Concepto: 'Ingresos Operativos Totales', Monto: s.totalIncome },
        { Concepto: '(-) Costo de Mercadería Vendida (COGS)', Monto: s.cogs },
        { Concepto: '(=) Utilidad Bruta', Monto: s.grossProfit },
        { Concepto: '(-) Costos Operativos y Administrativos', Monto: s.operatingCosts },
        { Concepto: '(=) Utilidad Operativa (EBIT)', Monto: s.operatingProfit },
        { Concepto: '(-) Gastos Personales y Familiares', Monto: s.personalExpense },
        { Concepto: '(=) Flujo Neto Libre', Monto: s.freeCashFlow },
      ];
    } else if (reportType === 'BALANCE_SHEET') {
      exportData = [
        { Concepto: 'Activo Corriente: Dinero en Cajas y Bancos', Monto: s.cashAvailable },
        { Concepto: 'Activo No Corriente: Inmuebles, Vehículos y Equipos', Monto: s.totalAssets - s.cashAvailable },
        { Concepto: 'Total Activos', Monto: s.totalAssets },
        { Concepto: 'Pasivo: Deudas y Créditos Activos', Monto: s.totalDebts },
        { Concepto: 'Patrimonio Neto Consolidado', Monto: s.netWorth },
      ];
    } else {
      exportData = [
        { Concepto: 'Saldo Inicial de Caja', Monto: s.cashAvailable - s.freeCashFlow },
        { Concepto: 'Entradas de Efectivo (Ingresos Cobrados)', Monto: s.totalIncome },
        { Concepto: 'Salidas de Efectivo (Gastos Pagados)', Monto: s.totalExpense },
        { Concepto: 'Flujo Neto del Período', Monto: s.freeCashFlow },
        { Concepto: 'Saldo Final en Bóveda', Monto: s.cashAvailable },
      ];
    }

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, reportType);
    XLSX.writeFile(workbook, `FinEmpire360_${reportType}_${currency}.xlsx`);
  };

  const exportToJSON = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FinEmpire360_Auditoria_${currency}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Reportes Financieros y Estados Contables</h1>
          <p className="text-xs text-slate-400 mt-1">
            Generación y exportación de Estado de Resultados, Balance General y Flujo de Efectivo en formatos Excel (XLSX), CSV y JSON.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition"
          >
            <Download size={15} />
            <span>Exportar Excel (XLSX)</span>
          </button>
          <button
            onClick={exportToJSON}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
          >
            <FileText size={15} />
            <span>Exportar JSON</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center rounded-xl border border-slate-800 bg-navy-900 p-1 w-fit">
        <button
          onClick={() => setReportType('INCOME_STATEMENT')}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
            reportType === 'INCOME_STATEMENT' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          Estado de Resultados (P&L)
        </button>
        <button
          onClick={() => setReportType('BALANCE_SHEET')}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
            reportType === 'BALANCE_SHEET' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          Balance General
        </button>
        <button
          onClick={() => setReportType('CASH_FLOW')}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
            reportType === 'CASH_FLOW' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          Flujo de Caja Real
        </button>
      </div>

      {/* Report Document Presentation */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-8 shadow-xl space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
            FinEmpire 360 • Informe Financiero Oficial
          </span>
          <h2 className="text-xl font-black text-white mt-1">
            {reportType === 'INCOME_STATEMENT' && 'Estado de Resultados Consolidado'}
            {reportType === 'BALANCE_SHEET' && 'Balance General de Situación Financiera'}
            {reportType === 'CASH_FLOW' && 'Estado de Flujos de Efectivo'}
          </h2>
          <p className="text-xs text-slate-400">Expresado en {currency} • Período actual en curso</p>
        </div>

        {data && (
          <div className="space-y-3 text-xs">
            {reportType === 'INCOME_STATEMENT' && (
              <>
                <div className="flex justify-between py-2 border-b border-slate-800 font-bold text-white">
                  <span>Ingresos Brutos Operativos:</span>
                  <span className="text-emerald-400">{formatMoney(data.summary.totalIncome)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60 text-slate-400 pl-4">
                  <span>(-) Costo de Mercadería Vendida (COGS):</span>
                  <span className="text-rose-400">{formatMoney(data.summary.cogs)}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-slate-800 font-black text-sm text-cyan-400 bg-slate-900/50 px-3 rounded-lg">
                  <span>Utilidad Bruta:</span>
                  <span>{formatMoney(data.summary.grossProfit)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60 text-slate-400 pl-4">
                  <span>(-) Gastos de Operación y Administración:</span>
                  <span className="text-rose-400">{formatMoney(data.summary.operatingCosts)}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-slate-800 font-black text-sm text-indigo-400 bg-slate-900/50 px-3 rounded-lg">
                  <span>Utilidad Operativa (EBIT):</span>
                  <span>{formatMoney(data.summary.operatingProfit)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800/60 text-slate-400 pl-4">
                  <span>(-) Gastos Personales y Familiares:</span>
                  <span className="text-rose-400">{formatMoney(data.summary.personalExpense)}</span>
                </div>
                <div className="flex justify-between py-3 font-black text-base text-emerald-400 bg-emerald-950/20 px-3 rounded-xl border border-emerald-500/30">
                  <span>Utilidad Neta / Flujo Libre Consolidado:</span>
                  <span>{formatMoney(data.summary.freeCashFlow)}</span>
                </div>
              </>
            )}

            {reportType === 'BALANCE_SHEET' && (
              <>
                <div className="py-2 text-xs font-bold uppercase text-emerald-400 tracking-wider">Activos</div>
                <div className="flex justify-between py-2 border-b border-slate-800 pl-4 text-slate-300">
                  <span>Efectivo en Cajas y Cuentas Bancarias:</span>
                  <span className="font-bold text-white">{formatMoney(data.summary.cashAvailable)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800 pl-4 text-slate-300">
                  <span>Bienes Inmuebles, Vehículos y Equipos:</span>
                  <span className="font-bold text-white">
                    {formatMoney(data.summary.totalAssets - data.summary.cashAvailable)}
                  </span>
                </div>
                <div className="flex justify-between py-2.5 font-black text-sm text-cyan-400 bg-slate-900/50 px-3 rounded-lg">
                  <span>Total de Activos:</span>
                  <span>{formatMoney(data.summary.totalAssets)}</span>
                </div>

                <div className="py-2 text-xs font-bold uppercase text-rose-400 tracking-wider pt-4">Pasivos</div>
                <div className="flex justify-between py-2 border-b border-slate-800 pl-4 text-slate-300">
                  <span>Obligaciones Financieras y Préstamos:</span>
                  <span className="font-bold text-rose-400">{formatMoney(data.summary.totalDebts)}</span>
                </div>

                <div className="py-2 text-xs font-bold uppercase text-indigo-400 tracking-wider pt-4">Patrimonio</div>
                <div className="flex justify-between py-3 font-black text-base text-emerald-400 bg-emerald-950/20 px-3 rounded-xl border border-emerald-500/30">
                  <span>Patrimonio Neto (Activos - Pasivos):</span>
                  <span>{formatMoney(data.summary.netWorth)}</span>
                </div>
              </>
            )}

            {reportType === 'CASH_FLOW' && (
              <>
                <div className="flex justify-between py-2 border-b border-slate-800 font-bold text-white">
                  <span>Entradas de Efectivo (Cobrado):</span>
                  <span className="text-emerald-400">+{formatMoney(data.summary.totalIncome)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800 text-slate-400 pl-4">
                  <span>Salidas de Efectivo (Pagado):</span>
                  <span className="text-rose-400">-{formatMoney(data.summary.totalExpense)}</span>
                </div>
                <div className="flex justify-between py-3 font-black text-base text-cyan-400 bg-slate-900/60 px-3 rounded-xl border border-slate-800">
                  <span>Flujo de Caja Neto del Período:</span>
                  <span>{formatMoney(data.summary.freeCashFlow)}</span>
                </div>
                <div className="flex justify-between py-2 text-slate-400 pl-4">
                  <span>Saldo Final Disponible en Tesorería:</span>
                  <span className="font-bold text-white">{formatMoney(data.summary.cashAvailable)}</span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
