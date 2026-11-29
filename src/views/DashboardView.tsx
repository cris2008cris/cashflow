import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchDashboard } from '../api';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Briefcase,
  ShieldCheck,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Calendar,
  Layers,
  ChevronRight,
  AlertCircle,
  Plus,
  Compass,
  Scale,
  Globe,
  Percent,
  Sliders,
  Clock,
  Sparkles,
  Bot,
  Zap,
  ShieldAlert,
  Edit3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const DashboardView: React.FC = () => {
  const {
    currency,
    selectedBusinessId,
    formatMoney,
    setIsNewTxModalOpen,
    setActiveTab,
    isAmountsEditorOpen,
    setIsAmountsEditorOpen,
    openAmountsEditor,
  } = useFinancial();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('1M');

  useEffect(() => {
    setLoading(true);
    fetchDashboard(selectedBusinessId, currency)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [selectedBusinessId, currency, isAmountsEditorOpen]);

  if (loading || !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Consolidando indicadores financieros ejecutivos...</p>
        </div>
      </div>
    );
  }

  const { summary, businessProfitability, goalsProgress, spendingByCategory, cashFlowHistory, recentTransactions } = data;

  // Cálculos dinámicos e interactivos en vivo
  const monthlyExpenses = summary.totalExpense || summary.personalExpense || 18500;
  const liquidCash = summary.cashAvailable || 0;
  const passiveYieldMonthly = (liquidCash * 0.05) / 12;
  const freedomPercent = monthlyExpenses > 0 ? (passiveYieldMonthly / monthlyExpenses) * 100 : 0;
  const salaryPercent = summary.totalIncome > 0 ? (summary.personalMonthlyIncome / summary.totalIncome) * 100 : 48.6;
  const runwayDays = monthlyExpenses > 0 ? Math.round(liquidCash / (monthlyExpenses / 30)) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Controls: Greeting & Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">FinEmpire 360 V3.0</h1>
            <span className="rounded-md bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 px-2.5 py-0.5 text-xs font-black text-cyan-300 border border-cyan-500/30">
              FINANCIAL FREEDOM EDITION
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Consolidado patrimonial, tesorería multicapital e inteligencia económica ({currency} · TC: C$36.6243)
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1">
            {(['1M', '3M', '6M', '1Y', 'ALL'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setTimeFilter(period)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  timeFilter === period
                    ? 'bg-slate-800 text-emerald-400 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsAmountsEditorOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-emerald-500/20 border border-amber-500/40 px-3.5 py-1.5 text-xs font-bold text-amber-300 hover:text-white hover:border-amber-300 transition shadow-sm"
            title="Ajustar y personalizar todos los saldos y presupuestos"
          >
            <Sliders size={14} className="text-amber-400" />
            <span>✏️ Ajustar Cifras</span>
          </button>

          <button
            onClick={() => setIsNewTxModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
          >
            <Plus size={15} />
            <span>Transacción</span>
          </button>
        </div>
      </div>

      {/* V3 Fast Navigation Hub */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900/90 p-3 shadow-lg">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles size={13} className="text-cyan-400" />
            Acceso Rápido a Módulos V3 Financial Freedom
          </span>
          <span className="text-[10px] text-cyan-400 font-semibold">12 Módulos Nuevos</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setIsAmountsEditorOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 hover:bg-amber-500/20 whitespace-nowrap transition font-bold"
          >
            <Sliders size={13} className="text-amber-400" />
            <span>✏️ Modificar Saldos Globales</span>
          </button>
          <button
            onClick={() => setActiveTab('capital-control')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-cyan-500 hover:text-cyan-300 whitespace-nowrap transition"
          >
            <ShieldCheck size={13} className="text-cyan-400" />
            <span>Control de Capital</span>
          </button>
          <button
            onClick={() => setActiveTab('financial-freedom')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-emerald-500 hover:text-emerald-300 whitespace-nowrap transition"
          >
            <Compass size={13} className="text-emerald-400" />
            <span>Libertad Financiera</span>
          </button>
          <button
            onClick={() => setActiveTab('accounting')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-purple-500 hover:text-purple-300 whitespace-nowrap transition"
          >
            <Scale size={13} className="text-purple-400" />
            <span>Contabilidad Doble</span>
          </button>
          <button
            onClick={() => setActiveTab('compound-interest')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-blue-500 hover:text-blue-300 whitespace-nowrap transition"
          >
            <Percent size={13} className="text-blue-400" />
            <span>Interés Compuesto</span>
          </button>
          <button
            onClick={() => setActiveTab('nicaragua-observatory')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-amber-500 hover:text-amber-300 whitespace-nowrap transition"
          >
            <Globe size={13} className="text-amber-400" />
            <span>Observatorio BCN</span>
          </button>
          <button
            onClick={() => setActiveTab('capital-optimizer')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-cyan-500 hover:text-cyan-300 whitespace-nowrap transition"
          >
            <Sliders size={13} className="text-cyan-400" />
            <span>Optimizador de Capital</span>
          </button>
          <button
            onClick={() => setActiveTab('productivity')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 hover:border-indigo-500 hover:text-indigo-300 whitespace-nowrap transition"
          >
            <Clock size={13} className="text-indigo-400" />
            <span>Tiempo y ROTI</span>
          </button>
          <button
            onClick={() => setActiveTab('assistant')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap transition"
          >
            <Bot size={13} className="text-emerald-400" />
            <span>Asistente V3 (15 Reglas)</span>
          </button>
        </div>
      </div>

      {/* V3 Financial Freedom & Capital Runway Strategic Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Freedom Index */}
        <div
          onClick={() => setActiveTab('financial-freedom')}
          className="cursor-pointer rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 to-navy-900 p-5 shadow-xl hover:border-emerald-500/60 transition group"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            <span>Índice Libertad Financiera</span>
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('lifestyle'); }}
                className="p-1 rounded bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/30 transition"
                title="Editar metas de estilo de vida"
              >
                <Edit3 size={11} />
              </button>
              <Compass size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{freedomPercent.toFixed(1)}%</span>
            <span className="text-xs text-slate-400">/ Meta 100%</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${Math.min(100, freedomPercent)}%` }} />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Rendimiento pasivo estimado: {formatMoney(passiveYieldMonthly)}/mes
          </span>
        </div>

        {/* Salary Dependence */}
        <div
          onClick={() => setActiveTab('productivity')}
          className="cursor-pointer rounded-2xl border border-amber-500/30 bg-navy-900 p-5 shadow-xl hover:border-amber-500/60 transition group"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <span>Dependencia Salarial</span>
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('incomes'); }}
                className="p-1 rounded bg-amber-500/10 text-amber-300 hover:bg-amber-500/30 transition"
                title="Editar ingresos personales"
              >
                <Edit3 size={11} />
              </button>
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-400">{salaryPercent.toFixed(1)}%</span>
            <span className="text-xs text-slate-400">de ingresos brutos</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${Math.min(100, salaryPercent)}%` }} />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Ingreso laboral: {formatMoney(summary.personalMonthlyIncome)}/mes
          </span>
        </div>

        {/* Liquidity Runway Shield */}
        <div
          onClick={() => setActiveTab('capital-control')}
          className="cursor-pointer rounded-2xl border border-cyan-500/30 bg-navy-900 p-5 shadow-xl hover:border-cyan-500/60 transition group"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <span>Escudo de Liquidez</span>
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('accounts'); }}
                className="p-1 rounded bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/30 transition"
                title="Editar cuentas bancarias"
              >
                <Edit3 size={11} />
              </button>
              <ShieldCheck size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-cyan-400">{runwayDays}</span>
            <span className="text-xs text-slate-400">días de reserva</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${Math.min(100, (runwayDays / 90) * 100)}%` }} />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Supervivencia estimada con caja disponible ({formatMoney(liquidCash)})
          </span>
        </div>

        {/* Risk Semaphore */}
        <div
          onClick={() => setActiveTab('assistant')}
          className="cursor-pointer rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl hover:border-slate-700 transition"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>Semáforo de Riesgo</span>
            <ShieldAlert size={16} className="text-amber-400" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xl font-bold text-white">Nivel Moderado</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="text-rose-400 font-bold">1 Crítico (Banpro 28%)</span>
            <span className="text-cyan-400 font-bold">15 Reglas Activas →</span>
          </div>
        </div>
      </div>

      {/* Primary KPI Cards Strip (Vault / Ledgerra Style) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Net Worth Card (Neon highlight) */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-navy-900 to-navy-900 p-5 shadow-xl glow-emerald">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Patrimonio Neto Total
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('accounts'); }}
                className="p-1 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/40 transition"
                title="Editar cuentas y saldos"
              >
                <Edit3 size={13} />
              </button>
              <div className="rounded-lg bg-emerald-500/20 p-2 text-emerald-400">
                <TrendingUp size={18} />
              </div>
            </div>
          </div>
          <p className="mt-3 text-3xl font-black tracking-tight text-white">
            {formatMoney(summary.netWorth)}
          </p>
          <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald-400">
            <ArrowUpRight size={14} />
            <span>Activos menos pasivos consolidados</span>
          </div>
        </div>

        {/* Monthly Inflow */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ingresos Totales (Mes)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('incomes'); }}
                className="p-1 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/40 transition"
                title="Editar ingresos y sueldos"
              >
                <Edit3 size={13} />
              </button>
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                <DollarSign size={18} />
              </div>
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">
            {formatMoney(summary.totalIncome)}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Recurrentes: {formatMoney(summary.recurringIncome)}</span>
            <span className="text-emerald-400 font-semibold">Crecimiento constante</span>
          </div>
        </div>

        {/* Total Spent / Expenses */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Egresos Totales (Mes)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('expenses'); }}
                className="p-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/40 transition"
                title="Editar presupuestos de egresos"
              >
                <Edit3 size={13} />
              </button>
              <div className="rounded-lg bg-rose-500/10 p-2 text-rose-400">
                <TrendingDown size={18} />
              </div>
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">
            {formatMoney(summary.totalExpense)}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Personales: {formatMoney(summary.personalExpense)}</span>
            <span>Empresas: {formatMoney(summary.businessExpense)}</span>
          </div>
        </div>

        {/* Free Cash Flow / Available */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Dinero Disponible en Cajas y Bancos
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={(e) => { e.stopPropagation(); openAmountsEditor('accounts'); }}
                className="p-1 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/40 transition"
                title="Editar cajas y bancos"
              >
                <Edit3 size={13} />
              </button>
              <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
                <PiggyBank size={18} />
              </div>
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">
            {formatMoney(summary.cashAvailable)}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Fondo Emergencia: {formatMoney(summary.emergencyFund)}</span>
            <span className="text-cyan-400 font-semibold">Liquidez alta</span>
          </div>
        </div>
      </div>

      {/* Secondary Metric Strip (Assets, Debts, Operating Profit, Emergency) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <div
          onClick={() => openAmountsEditor('assets')}
          className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/60 p-3 hover:border-slate-700 transition group"
        >
          <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-400">
            <span>Total Activos</span>
            <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition" />
          </div>
          <p className="text-sm font-bold text-white mt-1">{formatMoney(summary.totalAssets)}</p>
        </div>
        <div
          onClick={() => openAmountsEditor('debts')}
          className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/60 p-3 hover:border-slate-700 transition group"
        >
          <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-400">
            <span>Total Deudas</span>
            <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-rose-400 transition" />
          </div>
          <p className="text-sm font-bold text-rose-400 mt-1">{formatMoney(summary.totalDebts)}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <span className="text-[10px] font-bold uppercase text-slate-400">Flujo de Efectivo</span>
          <p className="text-sm font-bold text-emerald-400 mt-1">{formatMoney(summary.freeCashFlow)}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <span className="text-[10px] font-bold uppercase text-slate-400">Utilidad Bruta</span>
          <p className="text-sm font-bold text-cyan-400 mt-1">{formatMoney(summary.grossProfit)}</p>
        </div>
        <div
          onClick={() => openAmountsEditor('accounts')}
          className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/60 p-3 hover:border-slate-700 transition group"
        >
          <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-400">
            <span>Fondo Emergencia</span>
            <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-amber-400 transition" />
          </div>
          <p className="text-sm font-bold text-amber-400 mt-1">{formatMoney(summary.emergencyFund)}</p>
        </div>
        <div
          onClick={() => openAmountsEditor('incomes')}
          className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/60 p-3 hover:border-slate-700 transition group"
        >
          <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-400">
            <span>Ingresos Personales</span>
            <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-emerald-400 transition" />
          </div>
          <p className="text-sm font-bold text-white mt-1">{formatMoney(summary.personalMonthlyIncome)}</p>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cash Flow Overview (Smooth Gradient Area Chart) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Evolución del Flujo de Caja (Últimos 6 Meses)
              </h2>
              <p className="text-xs text-slate-400">Comparativa histórica de ingresos cobrados vs egresos</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-slate-300">Ingresos</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="text-slate-300">Egresos</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashFlowHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#F8FAFC', fontWeight: 'bold' }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Ingresos"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#incomeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Egresos"
                  stroke="#F43F5E"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#expenseGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending Breakdown Donut Chart */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Distribución de Gastos
              </h2>
              <p className="text-xs text-slate-400">Por categorías configuradas</p>
            </div>
            <button
              onClick={() => openAmountsEditor('expenses')}
              className="flex items-center gap-1 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition"
              title="Ajustar presupuestos de gastos"
            >
              <Edit3 size={12} />
              <span>Editar Gastos</span>
            </button>
          </div>

          <div className="relative my-4 flex h-48 items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={spendingByCategory.slice(0, 5)}
                  dataKey="spentNIO"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {spendingByCategory.slice(0, 5).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color || '#10B981'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute flex flex-col items-center justify-center text-center">
              <span className="text-[10px] text-slate-400 uppercase">Total</span>
              <span className="text-xs font-black text-white">{formatMoney(summary.totalExpense)}</span>
            </div>
          </div>

          {/* Category List */}
          <div className="space-y-2">
            {spendingByCategory.slice(0, 4).map((cat: any) => (
              <div key={cat.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-300 font-medium">{cat.name}</span>
                </div>
                <span className="font-bold text-white">{formatMoney(cat.spentNIO)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Business Profitability & Savings Goals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Business Performance Cards */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Rentabilidad por Empresa
              </h2>
              <p className="text-xs text-slate-400">Desglose de ingresos, costos y margen neto</p>
            </div>
            <button
              onClick={() => setActiveTab('businesses')}
              className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>Ver todas</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="space-y-3">
            {businessProfitability.map((b: any) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5 hover:border-slate-700 transition"
              >
                <div>
                  <h3 className="text-sm font-bold text-white">{b.name}</h3>
                  <p className="text-xs text-slate-400">{b.industry}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-emerald-400">
                    Utilidad: {formatMoney(b.profitNIO)}
                  </p>
                  <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    Margen: {b.marginPercent}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Goals (Savings Goals Progress) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Metas Financieras Activas
              </h2>
              <p className="text-xs text-slate-400">Progreso cuantitativo de ahorro y patrimonio</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAmountsEditor('goals')}
                className="flex items-center gap-1 rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-300 hover:bg-amber-500/20 transition"
                title="Editar montos y metas"
              >
                <Edit3 size={12} />
                <span>Editar Metas</span>
              </button>
              <button
                onClick={() => setActiveTab('goals')}
                className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>Ver todas</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {goalsProgress.slice(0, 4).map((g: any) => (
              <div key={g.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{g.name}</span>
                  <span className="font-bold text-emerald-400">
                    {formatMoney(g.currentAmount, g.currency)} / {formatMoney(g.targetAmount, g.currency)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${g.percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Prioridad: {g.priority}</span>
                  <span>{g.percent}% alcanzado</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Movimientos Recientes Auditados
            </h2>
            <p className="text-xs text-slate-400">Últimas transacciones registradas</p>
          </div>
          <button
            onClick={() => setActiveTab('transactions')}
            className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>Ver historial completo</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-2.5 px-3">Descripción</th>
                <th className="py-2.5 px-3">Tipo</th>
                <th className="py-2.5 px-3">Cuenta / Origen</th>
                <th className="py-2.5 px-3">Moneda Original</th>
                <th className="py-2.5 px-3 text-right">Monto Convertido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentTransactions.map((tx: any) => {
                const isInc = tx.type === 'INCOME';
                return (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3 font-semibold text-white">
                      {tx.description}
                      {tx.isRecurring && (
                        <span className="ml-2 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-400">
                          Recurrente
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          isInc
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {isInc ? 'Ingreso' : 'Egreso'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      {tx.account?.name || 'Caja / Banco'}
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {tx.currency} {tx.amount.toLocaleString()}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-black ${
                        isInc ? 'text-emerald-400' : 'text-slate-200'
                      }`}
                    >
                      {isInc ? '+' : '-'}
                      {formatMoney(currency === 'USD' ? tx.amountUSD : tx.amountNIO)}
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
