import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  PieChart as PieIcon,
  Sliders,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { NumericInput } from '../components/ui/NumericInput';

export interface AllocationStrategy {
  name: string;
  description: string;
  emergencyFundAmount: number;
  debtPayoffAmount: number;
  inventoryAmount: number;
  saasGrowthAmount: number;
  liquidReserveAmount: number;
  expectedAnnualReturnPercent: number;
  riskLevel: 'LOW' | 'BALANCED' | 'AGGRESSIVE';
  reasoning: string;
}

export const CapitalOptimizerView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [availableCapital, setAvailableCapital] = useState<number>(50000); // Ejemplo canónico: C$50,000

  // Generador de 3 Estrategias Formales de Asignación de Capital
  const generateStrategies = (capital: number): AllocationStrategy[] => {
    // 1. Conservadora / Blindaje
    const stratConservative: AllocationStrategy = {
      name: 'Estrategia 1: Blindaje Patrimonial & Desendeudamiento',
      description: 'Prioriza fortalecer el fondo de emergencia y eliminar deudas de alto interés (Banpro 28%).',
      emergencyFundAmount: Math.round(capital * 0.40),
      debtPayoffAmount: Math.round(capital * 0.40),
      inventoryAmount: Math.round(capital * 0.10),
      saasGrowthAmount: Math.round(capital * 0.05),
      liquidReserveAmount: Math.round(capital * 0.05),
      expectedAnnualReturnPercent: 18.5, // Retorno real garantizado por ahorro de intereses del 28%
      riskLevel: 'LOW',
      reasoning: 'Ahorro inmediato y libre de riesgo de más de C$3,000 anuales en intereses bancarios.',
    };

    // 2. Equilibrada / Crecimiento y Seguridad
    const stratBalanced: AllocationStrategy = {
      name: 'Estrategia 2: Crecimiento Equilibrado (Recomendada)',
      description: 'Distribuye entre liquidación parcial de deuda cara, expansión de inventario de cemento y marketing Pos-Code.',
      emergencyFundAmount: Math.round(capital * 0.15),
      debtPayoffAmount: Math.round(capital * 0.35),
      inventoryAmount: Math.round(capital * 0.30),
      saasGrowthAmount: Math.round(capital * 0.15),
      liquidReserveAmount: Math.round(capital * 0.05),
      expectedAnnualReturnPercent: 28.4,
      riskLevel: 'BALANCED',
      reasoning: 'Equilibra reducción de pasivos tóxicos con rotación rápida de mercadería ferretera de alta demanda.',
    };

    // 3. Agresiva / Expansión Comercial
    const stratAggressive: AllocationStrategy = {
      name: 'Estrategia 3: Expansión Productiva Acelerada',
      description: 'Destina el 70% del capital a compra de inventario mayorista y adquisición comercial de clientes SaaS.',
      emergencyFundAmount: 0,
      debtPayoffAmount: Math.round(capital * 0.20),
      inventoryAmount: Math.round(capital * 0.45),
      saasGrowthAmount: Math.round(capital * 0.30),
      liquidReserveAmount: Math.round(capital * 0.05),
      expectedAnnualReturnPercent: 39.2,
      riskLevel: 'AGGRESSIVE',
      reasoning: 'Maximiza el flujo de caja operativo mensual mediante mayores ventas en los negocios propios.',
    };

    return [stratConservative, stratBalanced, stratAggressive];
  };

  const strategies = generateStrategies(availableCapital);
  const [selectedStrategyIndex, setSelectedStrategyIndex] = useState<number>(1);
  const currentStrategy = strategies[selectedStrategyIndex];

  const chartData = [
    { name: 'Pago de Deudas', value: currentStrategy.debtPayoffAmount, color: '#EF4444' },
    { name: 'Inventario Ferretería', value: currentStrategy.inventoryAmount, color: '#F59E0B' },
    { name: 'Fondo de Emergencia', value: currentStrategy.emergencyFundAmount, color: '#10B981' },
    { name: 'Crecimiento Pos-Code SaaS', value: currentStrategy.saasGrowthAmount, color: '#3B82F6' },
    { name: 'Reserva Líquida', value: currentStrategy.liquidReserveAmount, color: '#8B5CF6' },
  ].filter((it) => it.value > 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PieIcon className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Optimizador de Capital Disponible</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Algoritmo de asignación transparente: Simula y compara el uso más inteligente de cualquier suma de capital disponible.
          </p>
        </div>
      </div>

      {/* Input de Capital Disponible */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Capital Libre para Asignar:</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-400">C$</span>
              <NumericInput
                value={availableCapital}
                onChangeValue={(val) => setAvailableCapital(val)}
                placeholder="0.00"
                step="1000"
                className="rounded-xl border border-slate-700 bg-navy-950 px-4 py-2 text-2xl font-black text-white font-mono w-56 focus:border-emerald-500 focus:outline-none text-right"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[10000, 25000, 50000, 100000].map((amt) => (
              <button
                key={amt}
                onClick={() => setAvailableCapital(amt)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  availableCapital === amt
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : 'bg-navy-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                C${(amt / 1000).toFixed(0)}k
              </button>
            ))}
          </div>
        </div>

        {/* Selector de las 3 Estrategias */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {strategies.map((strat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedStrategyIndex(idx)}
              className={`rounded-2xl border p-4 text-left transition ${
                selectedStrategyIndex === idx
                  ? 'border-emerald-500 bg-emerald-950/20 shadow-lg shadow-emerald-500/10'
                  : 'border-slate-800 bg-navy-950 hover:border-slate-700'
              }`}
            >
              <span className="text-[10px] font-bold uppercase text-emerald-400">Opción {idx + 1}</span>
              <h4 className="text-sm font-bold text-white mt-0.5">{strat.name}</h4>
              <p className="text-xs text-slate-400 mt-1 min-h-[32px]">{strat.description}</p>
              <div className="mt-3 pt-2 border-t border-slate-800/80 flex justify-between items-center text-xs">
                <span className="text-slate-400">Retorno Estimado:</span>
                <span className="font-mono font-bold text-emerald-400">+{strat.expectedAnnualReturnPercent}%</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detalle de Asignación y Gráfico */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Desglose de Distribución */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
            <h3 className="text-sm font-bold text-white">Desglose Recomendado del Capital</h3>
            <span className="text-xs font-bold text-emerald-400">{currentStrategy.riskLevel}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 rounded-xl bg-navy-950 border border-slate-800">
              <span className="text-slate-300">Pago de Deuda de Alto Costo (Tarjeta Banpro 28%):</span>
              <span className="font-mono font-bold text-rose-400">{formatMoney(currentStrategy.debtPayoffAmount)}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-navy-950 border border-slate-800">
              <span className="text-slate-300">Inventario de Mercaderías Ferretería (Cemento / PVC):</span>
              <span className="font-mono font-bold text-amber-400">{formatMoney(currentStrategy.inventoryAmount)}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-navy-950 border border-slate-800">
              <span className="text-slate-300">Fondo de Emergencia (Reforzar colchón de 3 meses):</span>
              <span className="font-mono font-bold text-emerald-400">{formatMoney(currentStrategy.emergencyFundAmount)}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-navy-950 border border-slate-800">
              <span className="text-slate-300">Crecimiento y Marketing Pos-Code SaaS:</span>
              <span className="font-mono font-bold text-blue-400">{formatMoney(currentStrategy.saasGrowthAmount)}</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-navy-950 border border-slate-800">
              <span className="text-slate-300">Reserva Líquida Inmediata:</span>
              <span className="font-mono font-bold text-purple-400">{formatMoney(currentStrategy.liquidReserveAmount)}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs text-emerald-300 flex items-start gap-2">
            <Sparkles size={16} className="mt-0.5 shrink-0" />
            <span><strong>Justificación Financiera:</strong> {currentStrategy.reasoning}</span>
          </div>
        </div>

        {/* Gráfico de Distribución */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Visualización de Asignación</h3>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => formatMoney(val)}
                  contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}:</span>
                <span className="font-mono font-bold text-white ml-auto">{formatMoney(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
