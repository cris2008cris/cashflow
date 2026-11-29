import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { TrendingUp, Layers, Sliders, DollarSign, Calendar, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const ProjectionsView: React.FC = () => {
  const { formatMoney } = useFinancial();

  const [initialWealth, setInitialWealth] = useState(847900); // Patrimonio inicial
  const [monthlyIncome, setMonthlyIncome] = useState(35000);
  const [monthlyExpense, setMonthlyExpense] = useState(19000);
  const [inflationRate, setInflationRate] = useState(4.5);
  const [annualReinvestmentReturn, setAnnualReinvestmentReturn] = useState(14.0); // ROI de reinversión en negocio
  const [reinvestmentShare, setReinvestmentShare] = useState(50); // % del excedente reinvertido
  const [horizonYears, setHorizonYears] = useState(10); // 1, 3, 5, 10, 20, 30

  // Generación secuencial período a período (Sección 16)
  const projectionStream: any[] = [];
  let currentWealth = initialWealth;
  let curIncome = monthlyIncome * 12;
  let curExpense = monthlyExpense * 12;

  for (let year = 1; year <= horizonYears; year++) {
    const annualNet = curIncome - curExpense;
    const reinvested = (annualNet * (reinvestmentShare / 100));
    const profitFromReinvestment = reinvested * (annualReinvestmentReturn / 100);

    currentWealth += annualNet + profitFromReinvestment;

    projectionStream.push({
      year: `Año ${year}`,
      patrimonioNominal: Math.round(currentWealth),
      patrimonioAjustado: Math.round(currentWealth / Math.pow(1 + inflationRate / 100, year)),
      ingresosAnuales: Math.round(curIncome),
      egresosAnuales: Math.round(curExpense),
    });

    // Inflación y crecimiento empresarial para el próximo año
    curIncome *= 1 + (annualReinvestmentReturn * 0.4) / 100; // Crecimiento por reinversión
    curExpense *= 1 + inflationRate / 100;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Motor de Proyección Financiera</h1>
          <p className="text-xs text-slate-400 mt-1">
            Proyección patrimonial secuencial (1 a 30 años) considerando inflación, reinversión empresarial productiva e interés compuesto.
          </p>
        </div>

        {/* Horizon selector */}
        <div className="flex items-center rounded-xl border border-slate-800 bg-navy-900 p-1">
          {[1, 3, 5, 10, 20, 30].map((y) => (
            <button
              key={y}
              onClick={() => setHorizonYears(y)}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                horizonYears === y ? 'bg-emerald-500 text-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              {y} {y === 1 ? 'Año' : 'Años'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards at Horizon End */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 shadow-xl glow-emerald">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Patrimonio Proyectado al Año {horizonYears} (Nominal)
          </span>
          <p className="mt-2 text-3xl font-black text-white">
            {formatMoney(projectionStream[projectionStream.length - 1]?.patrimonioNominal || 0)}
          </p>
          <span className="text-[11px] text-emerald-400 font-semibold">Crecimiento exponencial continuo</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Patrimonio Ajustado por Inflación (Poder Real)
          </span>
          <p className="mt-2 text-2xl font-black text-cyan-400">
            {formatMoney(projectionStream[projectionStream.length - 1]?.patrimonioAjustado || 0)}
          </p>
          <span className="text-[11px] text-slate-400">Descontando {inflationRate}% anual</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Rendimiento ROI Reinversión
          </span>
          <p className="mt-2 text-2xl font-black text-amber-400">+{annualReinvestmentReturn}% anual</p>
          <span className="text-[11px] text-slate-400">Tasa de retorno sobre nuevos activos</span>
        </div>
      </div>

      {/* Visual Chart */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
          Curva de Crecimiento Patrimonial Acumulado
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={projectionStream}>
              <defs>
                <linearGradient id="patGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="realGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="year" stroke="#64748B" fontSize={11} />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickFormatter={(val) => `${val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : `${(val / 1000).toFixed(0)}k`}`}
              />
              <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="patrimonioNominal" name="Patrimonio Nominal" stroke="#10B981" strokeWidth={2.5} fill="url(#patGrad)" />
              <Area type="monotone" dataKey="patrimonioAjustado" name="Poder Adquisitivo Real" stroke="#06B6D4" strokeWidth={2} fill="url(#realGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
