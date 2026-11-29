import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  TrendingUp,
  Play,
  RotateCcw,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export interface MonteCarloRunResult {
  iterations: number;
  p10: number; // Percentil 10 (Pesimista)
  p50: number; // Percentil 50 (Mediana)
  p90: number; // Percentil 90 (Optimista)
  probabilityOfGoalMet: number; // %
  probabilityOfLoss: number; // %
  distributionHistogram: Array<{ binRange: string; count: number; midpoint: number }>;
}

export const MonteCarloView: React.FC = () => {
  const { formatMoney } = useFinancial();

  const [baseRevenue, setBaseRevenue] = useState<number>(180000);
  const [baseCosts, setBaseCosts] = useState<number>(115000);
  const [targetGoal, setTargetGoal] = useState<number>(500000);
  const [iterationsCount, setIterationsCount] = useState<number>(2000);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const [result, setResult] = useState<MonteCarloRunResult | null>(null);

  // Algoritmo de Simulación Monte Carlo
  const runSimulation = () => {
    setIsRunning(true);

    setTimeout(() => {
      const outcomes: number[] = [];

      for (let i = 0; i < iterationsCount; i++) {
        // Distribución normal aproximada con Box-Muller
        const u1 = Math.random();
        const u2 = Math.random();
        const z0 = Math.sqrt(-2.0 * Math.log(u1 || 0.0001)) * Math.cos(2.0 * Math.PI * u2);
        const z1 = Math.sqrt(-2.0 * Math.log(u1 || 0.0001)) * Math.sin(2.0 * Math.PI * u2);

        // Volatilidad: Ventas +/- 20% desv. est., Costos +/- 12% desv. est.
        const simRevenue = baseRevenue * (1 + z0 * 0.20);
        const simCosts = baseCosts * (1 + z1 * 0.12);
        const annualNetProfit = (simRevenue - simCosts) * 12;

        outcomes.push(annualNetProfit);
      }

      // Ordenar resultados para percentiles
      outcomes.sort((a, b) => a - b);

      const p10Index = Math.floor(iterationsCount * 0.10);
      const p50Index = Math.floor(iterationsCount * 0.50);
      const p90Index = Math.floor(iterationsCount * 0.90);

      const p10 = outcomes[p10Index];
      const p50 = outcomes[p50Index];
      const p90 = outcomes[p90Index];

      const goalsMetCount = outcomes.filter((val) => val >= targetGoal).length;
      const lossCount = outcomes.filter((val) => val <= 0).length;

      // Generar 12 bins para el histograma
      const minVal = outcomes[0];
      const maxVal = outcomes[outcomes.length - 1];
      const binWidth = (maxVal - minVal) / 10;

      const histogram: Array<{ binRange: string; count: number; midpoint: number }> = [];
      for (let b = 0; b < 10; b++) {
        const binStart = minVal + b * binWidth;
        const binEnd = binStart + binWidth;
        const count = outcomes.filter((v) => v >= binStart && (b === 9 ? v <= binEnd : v < binEnd)).length;
        const midpoint = (binStart + binEnd) / 2;

        histogram.push({
          binRange: `${(binStart / 1000).toFixed(0)}k`,
          count,
          midpoint,
        });
      }

      setResult({
        iterations: iterationsCount,
        p10,
        p50,
        p90,
        probabilityOfGoalMet: (goalsMetCount / iterationsCount) * 100,
        probabilityOfLoss: (lossCount / iterationsCount) * 100,
        distributionHistogram: histogram,
      });

      setIsRunning(false);
    }, 600);
  };

  // Ejecutar simulación inicial en montaje
  React.useEffect(() => {
    runSimulation();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Simulador Probabilístico Monte Carlo</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Evaluación matemática de riesgo: 2,000 a 10,000 iteraciones con distribuciones estocásticas para proyectar escenarios P10, P50 y P90.
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={isRunning}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition disabled:opacity-50"
        >
          <Play size={14} className={isRunning ? 'animate-spin' : ''} />
          <span>{isRunning ? 'Simulando...' : 'Ejecutar Monte Carlo'}</span>
        </button>
      </div>

      {/* Tarjetas de Percentiles P10, P50, P90 */}
      {result && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-rose-500/30 bg-navy-900 p-5 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Percentil 10 (Adverso / P10)</span>
            <p className="text-2xl font-black text-white">{formatMoney(result.p10)}</p>
            <span className="text-[11px] text-slate-400">90% de probabilidad de superar este nivel.</span>
          </div>

          <div className="rounded-2xl border border-cyan-500/30 bg-navy-900 p-5 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Percentil 50 (Mediana Esperada / P50)</span>
            <p className="text-2xl font-black text-white">{formatMoney(result.p50)}</p>
            <span className="text-[11px] text-slate-400">El resultado más probable del negocio.</span>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Percentil 90 (Optimista / P90)</span>
            <p className="text-2xl font-black text-white">{formatMoney(result.p90)}</p>
            <span className="text-[11px] text-slate-400">10% de probabilidad de alcanzar esta bonanza.</span>
          </div>

          <div className="rounded-2xl border border-purple-500/30 bg-navy-900 p-5 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">Probabilidad de Meta</span>
            <p className="text-2xl font-black text-white">{result.probabilityOfGoalMet.toFixed(1)}%</p>
            <span className="text-[11px] text-slate-400">Probabilidad de ganar al menos {formatMoney(targetGoal)}.</span>
          </div>
        </div>
      )}

      {/* Controles de Parámetros y Gráfico de Distribución */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Parámetros */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-4 text-xs">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Variables Estocásticas</h3>

          <div>
            <label className="text-slate-400">Ventas Mensuales Base (C$)</label>
            <input
              type="number"
              step="5000"
              value={baseRevenue}
              onChange={(e) => setBaseRevenue(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-slate-400">Costos Mensuales Base (C$)</label>
            <input
              type="number"
              step="5000"
              value={baseCosts}
              onChange={(e) => setBaseCosts(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-slate-400">Meta de Utilidad Anual Objetivo (C$)</label>
            <input
              type="number"
              step="25000"
              value={targetGoal}
              onChange={(e) => setTargetGoal(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold"
            />
          </div>

          <div>
            <label className="text-slate-400">Iteraciones a Ejecutar</label>
            <select
              value={iterationsCount}
              onChange={(e) => setIterationsCount(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-slate-200"
            >
              <option value={1000}>1,000 Iteraciones</option>
              <option value={2000}>2,000 Iteraciones</option>
              <option value={5000}>5,000 Iteraciones</option>
              <option value={10000}>10,000 Iteraciones (Máxima Precisión)</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-navy-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <span className="font-bold text-slate-300">Nota de Rigor Financiero:</span>
            <p>
              Las probabilidades estimadas dependen de las distribuciones asumidas y no constituyen garantías de resultados futuros.
            </p>
          </div>
        </div>

        {/* Histograma de Frecuencias Recharts */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center justify-between">
            <span>Distribución de Densidad de Probabilidad (Campana de Gauss Simulada)</span>
            {result && (
              <span className="text-xs text-slate-400 font-mono">
                Riesgo de Pérdida: <strong className="text-rose-400">{result.probabilityOfLoss.toFixed(1)}%</strong>
              </span>
            )}
          </h3>

          {result && (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.distributionHistogram}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="binRange" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                  <Tooltip
                    formatter={(val: number) => [`${val} iteraciones`, 'Frecuencia']}
                    contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '12px' }}
                  />
                  <Bar dataKey="count" name="Frecuencia de Ocurrencia" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
