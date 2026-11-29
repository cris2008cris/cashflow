import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { simulateBusinessCalc } from '../api';
import { Briefcase, Calculator, TrendingUp, AlertTriangle, CheckCircle2, DollarSign, Calendar, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const BusinessSimulatorView: React.FC = () => {
  const { formatMoney } = useFinancial();

  const [form, setForm] = useState({
    name: 'Nueva Sucursal Microferretería Tipitapa',
    initialCapital: 150000,
    equipmentInvestment: 45000,
    inventoryInvestment: 80000,
    rent: 12000,
    deposit: 24000,
    salaries: 22000,
    electricity: 3500,
    water: 800,
    internet: 1500,
    advertising: 4000,
    transport: 3000,
    licenses: 6000,
    maintenance: 2500,
    adminExpenses: 2000,
    otherExpenses: 1500,
    expectedMonthlySales: 160000,
    costOfGoodsSold: 110000,
    operatingDays: 26,
    monthlyGrowth: 2.5,
    inflationRate: 5.0,
    discountRate: 12.0,
    analysisMonths: 24,
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await simulateBusinessCalc(form);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Run initial simulation on mount
  React.useEffect(() => {
    runSimulation();
  }, []);

  const handleChange = (field: string, val: any) => {
    setForm((prev) => ({ ...prev, [field]: Number(val) || val }));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Simulador de Ideas de Negocio</h1>
            <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs font-bold text-cyan-400 border border-cyan-500/20">
              Evaluación Pre-Inversión
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Calcula automáticamente Inversión Inicial, Capital de Trabajo, Punto de Equilibrio, VPN, TIR y Payback sobre flujos de efectivo.
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
        >
          <Calculator size={16} />
          <span>{loading ? 'Calculando...' : 'Ejecutar Simulación'}</span>
        </button>
      </div>

      {/* KPI Cards when result is available */}
      {result && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">Inversión Inicial Total</span>
            <p className="mt-1 text-lg font-black text-white">{formatMoney(result.totalInitialInvestment)}</p>
            <span className="text-[10px] text-slate-400">Equipos + Stock + Fijos</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">Punto de Equilibrio</span>
            <p className="mt-1 text-lg font-black text-amber-400">{formatMoney(result.breakEvenMonthlyRevenue)}/m</p>
            <span className="text-[10px] text-slate-400">{formatMoney(result.breakEvenDailyRevenue)}/día</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">Flujo Neto Mensual</span>
            <p className="mt-1 text-lg font-black text-emerald-400">{formatMoney(result.monthlyNetCashFlow)}/m</p>
            <span className="text-[10px] text-emerald-400 font-semibold">Caja libre estimada</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">Payback (Retorno)</span>
            <p className="mt-1 text-lg font-black text-cyan-400">
              {result.paybackMonths ? `${result.paybackMonths} meses` : 'No recuperable'}
            </p>
            <span className="text-[10px] text-slate-400">Sobre flujos de caja</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">VPN (Valor Presente)</span>
            <p className={`mt-1 text-lg font-black ${result.npv > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatMoney(result.npv)}
            </p>
            <span className="text-[10px] text-slate-400">Tasa desc. {form.discountRate}% anual</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
            <span className="text-[10px] font-bold uppercase text-slate-400">TIR (Retorno Anual)</span>
            <p className="mt-1 text-lg font-black text-indigo-400">
              {result.irrPercent !== null ? `${result.irrPercent}%` : 'N/A'}
            </p>
            <span className="text-[10px] text-slate-400">Newton-Raphson</span>
          </div>
        </div>
      )}

      {/* Main Grid: Form Inputs and Visual Cash Flow Curve */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form Inputs (2 columns on left) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl lg:col-span-2 space-y-6">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
            Supuestos Económicos y Presupuesto del Proyecto
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            {/* Capital e Inversión */}
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Capital Inicial Disponible:</label>
              <input
                type="number"
                value={form.initialCapital}
                onChange={(e) => handleChange('initialCapital', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Inversión en Equipos:</label>
              <input
                type="number"
                value={form.equipmentInvestment}
                onChange={(e) => handleChange('equipmentInvestment', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Inventario Inicial:</label>
              <input
                type="number"
                value={form.inventoryInvestment}
                onChange={(e) => handleChange('inventoryInvestment', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold"
              />
            </div>

            {/* Operación y Ventas */}
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Ventas Mensuales Estimadas:</label>
              <input
                type="number"
                value={form.expectedMonthlySales}
                onChange={(e) => handleChange('expectedMonthlySales', e.target.value)}
                className="w-full rounded-xl border border-emerald-500/40 bg-slate-950 px-3 py-2 text-emerald-400 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Costo de Mercadería (COGS):</label>
              <input
                type="number"
                value={form.costOfGoodsSold}
                onChange={(e) => handleChange('costOfGoodsSold', e.target.value)}
                className="w-full rounded-xl border border-rose-500/40 bg-slate-950 px-3 py-2 text-rose-400 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Crecimiento Mensual (%):</label>
              <input
                type="number"
                step="0.5"
                value={form.monthlyGrowth}
                onChange={(e) => handleChange('monthlyGrowth', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-cyan-400 font-bold"
              />
            </div>

            {/* Costos Fijos */}
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Alquiler del Local:</label>
              <input
                type="number"
                value={form.rent}
                onChange={(e) => handleChange('rent', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Nómina y Salarios:</label>
              <input
                type="number"
                value={form.salaries}
                onChange={(e) => handleChange('salaries', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-400 font-semibold">Electricidad y Servicios:</label>
              <input
                type="number"
                value={form.electricity + form.water + form.internet}
                onChange={(e) => handleChange('electricity', e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        {/* Visual Cash Flow Stream Curve */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Curva de Flujo Acumulado (Mes 1 a 24)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Visualiza el cruce de la línea cero donde se recupera el capital invertido (Punto de inflexión).
            </p>
          </div>

          <div className="h-64 w-full my-4">
            {result?.monthlyCashFlows && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.monthlyCashFlows} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cumulGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickFormatter={(m) => `M${m}`} />
                  <YAxis
                    stroke="#64748B"
                    fontSize={11}
                    tickFormatter={(val) => `${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativeCashFlow"
                    name="Flujo Acumulado"
                    stroke="#06B6D4"
                    strokeWidth={2.5}
                    fill="url(#cumulGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <CheckCircle2 size={16} />
              <span>Diagnóstico de Viabilidad: {result?.isViable ? 'Proyecto Aprobado' : 'Riesgo Alto'}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {result?.isViable
                ? `El proyecto presenta VPN positivo de ${formatMoney(result.npv)} y recupera la inversión en el mes ${result.paybackMonths}.`
                : 'El flujo proyectado no cubre la inversión inicial en el horizonte analizado o el VPN es negativo.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
