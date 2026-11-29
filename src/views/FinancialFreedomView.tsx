import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchPersonalFinance, fetchBusinesses, fetchDashboard, fetchAccounts } from '../api';
import {
  Sparkles,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Calendar,
  Layers,
  HelpCircle,
  Briefcase,
  Sliders,
  DollarSign,
  Edit3
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { NumericInput } from '../components/ui/NumericInput';

export interface LifestyleTier {
  id: string;
  name: string;
  description: string;
  monthlyBudget: number;
  requiredPassiveCapital: number; // Basado en regla de retiro del 4% o 5%
  isCurrentTarget: boolean;
}

export const FinancialFreedomView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [loading, setLoading] = useState(true);

  const [personalFinance, setPersonalFinance] = useState<any>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [accounts, setAccounts] = useState<any[]>([]);

  // Tasa de retiro anual seguro o rendimiento anual de activos para jubilación (default 5%)
  const [safeWithdrawalRate, setSafeWithdrawalRate] = useState<number>(5.0);

  // Simulación de Escenarios de Renuncia / Desvinculación Laboral
  const [simulationScenario, setSimulationScenario] = useState<{
    keepAlcaldia: boolean;
    keepUniversidad: boolean;
    posCodeMultiplier: number;
    ferreteriaMultiplier: number;
  }>({
    keepAlcaldia: true,
    keepUniversidad: true,
    posCodeMultiplier: 1.0,
    ferreteriaMultiplier: 1.0,
  });

  // 6 Estilos de Vida
  const [lifestyleTiers, setLifestyleTiers] = useState<LifestyleTier[]>([
    { id: '1', name: 'Supervivencia', description: 'Vivienda básica, agua, luz y comida indispensable.', monthlyBudget: 12000, requiredPassiveCapital: 0, isCurrentTarget: false },
    { id: '2', name: 'Vida Básica', description: 'Servicios completos, internet, salud y transporte regular.', monthlyBudget: 18000, requiredPassiveCapital: 0, isCurrentTarget: false },
    { id: '3', name: 'Vida Cómoda', description: 'Gimnasio, salidas de fin de semana, seguros y mantenimiento.', monthlyBudget: 28000, requiredPassiveCapital: 0, isCurrentTarget: true },
    { id: '4', name: 'Vida Deseada', description: 'Vacaciones anuales, educación superior y fondo de ocio.', monthlyBudget: 45000, requiredPassiveCapital: 0, isCurrentTarget: false },
    { id: '5', name: 'Independencia Financiera', description: 'Cero deudas, cobertura total pasiva y reinversión.', monthlyBudget: 75000, requiredPassiveCapital: 0, isCurrentTarget: false },
    { id: '6', name: 'Abundancia y Legado', description: 'Libertad geográfica, múltiples propiedades y filantropía.', monthlyBudget: 150000, requiredPassiveCapital: 0, isCurrentTarget: false },
  ]);

  useEffect(() => {
    Promise.all([
      fetchPersonalFinance(),
      fetchBusinesses(),
      fetchDashboard(),
      fetchAccounts(),
    ]).then(([pers, bsns, dash, accs]) => {
      setPersonalFinance(pers);
      setBusinesses(bsns);
      setDashboard(dash);
      setAccounts(accs);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Calculando indicadores de Libertad Financiera...</p>
        </div>
      </div>
    );
  }

  // Ingresos Activos vs Pasivos reales
  const realIncomeSources = personalFinance?.incomeSources || [];
  const salarioAlcaldia = realIncomeSources[0]?.amount || 9600;
  const salarioUniversidad = realIncomeSources[1]?.amount || 8000;
  const totalSalariosReales = salarioAlcaldia + salarioUniversidad;

  // Utilidad de empresas: Se considera semi-pasiva (40% atribuible a inversión, 60% requiere supervisión)
  const posCodeProfitMonthly = 549.36 * 0.9;
  const ferreteriaProfitMonthly = 4800 - 4200;

  // En la simulación:
  const simSalario = (simulationScenario.keepAlcaldia ? salarioAlcaldia : 0) +
                     (simulationScenario.keepUniversidad ? salarioUniversidad : 0);

  const simBusinessIncome = (18000 * simulationScenario.posCodeMultiplier) +
                            (15000 * simulationScenario.ferreteriaMultiplier);

  const totalSimulatedIncome = simSalario + simBusinessIncome;

  // Gastos actuales dinámicos
  const currentMonthlyExpenses = personalFinance?.expenseCategories?.reduce((s: number, c: any) => s + (c.monthlyBudget || 0), 0) || 18500;
  const liquidCash = dashboard?.summary?.cashAvailable || 183860;

  // Dependencia Salarial
  const salaryDependencyPercent = totalSimulatedIncome > 0 ? (simSalario / totalSimulatedIncome) * 100 : 0;

  // Ingresos Pasivos Sostenibles (estimando 5% anual sobre activos líquidos e inversión no laboral)
  const passiveIncomeFromInvestments = (liquidCash * (safeWithdrawalRate / 100)) / 12;
  const totalPassiveIncome = passiveIncomeFromInvestments;

  // Índice de Libertad Financiera: Ingresos Pasivos / Gastos Mensuales * 100
  const freedomIndex = (totalPassiveIncome / currentMonthlyExpenses) * 100;

  // Meses de Supervivencia sin Ningún Ingreso (Runway)
  const survivalMonths = currentMonthlyExpenses > 0 ? liquidCash / currentMonthlyExpenses : 0;

  // Capital necesario para la meta seleccionada
  const selectedTier = lifestyleTiers.find((t) => t.isCurrentTarget) || lifestyleTiers[2];
  const requiredCapitalForTier = (selectedTier.monthlyBudget * 12) / (safeWithdrawalRate / 100);

  // Gráfico de Estilos de Vida
  const tierChartData = lifestyleTiers.map((t) => {
    const requiredCap = (t.monthlyBudget * 12) / (safeWithdrawalRate / 100);
    return {
      name: t.name,
      presupuestoMensual: t.monthlyBudget,
      capitalNecesario: Math.round(requiredCap / 1000), // En miles de C$
    };
  });

  const selectTargetTier = (id: string) => {
    setLifestyleTiers((prev) =>
      prev.map((t) => ({ ...t, isCurrentTarget: t.id === id }))
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Mi Libertad Financiera</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Métricas de desvinculación laboral, cálculo del Índice de Libertad Financiera, cobertura de estilos de vida y capital de retiro seguro.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-navy-900 px-3 py-1.5 text-xs text-slate-300">
          <span>Tasa de Retiro Seguro:</span>
          <select
            value={safeWithdrawalRate}
            onChange={(e) => setSafeWithdrawalRate(Number(e.target.value))}
            className="rounded bg-navy-950 px-2 py-0.5 text-emerald-400 font-bold border border-slate-700"
          >
            <option value={4.0}>4.0% (Conservador Regla Trinidad)</option>
            <option value={5.0}>5.0% (Equilibrado)</option>
            <option value={6.0}>6.0% (Agresivo)</option>
          </select>
        </div>
      </div>

      {/* Franja de Métricas Principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Índice de Libertad Financiera */}
        <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Índice de Libertad</span>
            <span className="text-emerald-400 font-mono">{freedomIndex.toFixed(1)}%</span>
          </span>
          <p className="text-3xl font-black text-white">{freedomIndex.toFixed(1)}%</p>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, freedomIndex)}%` }} />
          </div>
          <span className="text-[11px] text-slate-400">
            {freedomIndex >= 100
              ? '🎉 ¡Libertad Financiera alcanzada!'
              : `Tus ingresos pasivos cubren el ${freedomIndex.toFixed(1)}% de tus gastos actuales.`}
          </span>
        </div>

        {/* Dependencia Salarial */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Dependencia Salarial</span>
            <span className={`font-mono ${salaryDependencyPercent > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {salaryDependencyPercent.toFixed(0)}%
            </span>
          </span>
          <p className="text-3xl font-black text-white">{salaryDependencyPercent.toFixed(0)}%</p>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${salaryDependencyPercent > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${salaryDependencyPercent}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-400">
            {salaryDependencyPercent > 50
              ? 'Alerta: Mayoría de ingresos dependen de empleo activo.'
              : 'Excelente diversificación empresarial independiente.'}
          </span>
        </div>

        {/* Meses de Supervivencia sin Ingresos (Runway) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Blindaje de Supervivencia</span>
          <p className="text-3xl font-black text-cyan-400">{survivalMonths.toFixed(1)} Meses</p>
          <span className="text-[11px] text-slate-400">
            Puedes cubrir todos tus gastos durante {(survivalMonths * 30).toFixed(0)} días sin recibir ni un solo córdoba nuevo.
          </span>
        </div>

        {/* Capital Necesario para Meta Actual */}
        <div className="rounded-2xl border border-purple-500/30 bg-navy-900 p-5 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Objetivo: {selectedTier.name}</span>
          <p className="text-2xl font-black text-white">{formatMoney(requiredCapitalForTier)}</p>
          <span className="text-[11px] text-slate-400">
            Capital en inversiones al {safeWithdrawalRate}% para generar {formatMoney(selectedTier.monthlyBudget)}/mes.
          </span>
        </div>
      </div>

      {/* Los 6 Estilos de Vida */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Layers className="text-emerald-400" size={18} />
          <span>Los 6 Niveles de Estilo de Vida y Capital de Retiro Requerido</span>
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lifestyleTiers.map((tier) => {
            const requiredCap = (tier.monthlyBudget * 12) / (safeWithdrawalRate / 100);
            return (
              <div
                key={tier.id}
                onClick={() => selectTargetTier(tier.id)}
                className={`cursor-pointer rounded-2xl border p-5 transition relative ${
                  tier.isCurrentTarget
                    ? 'border-emerald-500 bg-emerald-950/20 shadow-lg shadow-emerald-500/10'
                    : 'border-slate-800 bg-navy-950/60 hover:border-slate-700'
                }`}
              >
                {tier.isCurrentTarget && (
                  <span className="absolute top-3 right-3 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-black uppercase">
                    Meta Activa
                  </span>
                )}
                <h4 className="text-sm font-bold text-white">{tier.name}</h4>
                <p className="text-xs text-slate-400 mt-1 min-h-[32px]">{tier.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
                    <span className="text-slate-400">Presupuesto Mensual:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500 font-bold">C$</span>
                      <NumericInput
                        value={tier.monthlyBudget}
                        onChangeValue={(val) => {
                          setLifestyleTiers((prev) =>
                            prev.map((t) => (t.id === tier.id ? { ...t, monthlyBudget: val } : t))
                          );
                        }}
                        placeholder="0.00"
                        className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-xs text-white font-mono font-bold text-right focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Capital Necesario ({safeWithdrawalRate}%):</span>
                    <span className="font-mono font-bold text-emerald-400">{formatMoney(requiredCap)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulador de Desvinculación Laboral y Escenarios de Renuncia */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Sliders className="text-cyan-400" size={18} />
          <span>Simulador de Desvinculación Laboral: ¿Qué pasa si renuncio o cierro un negocio?</span>
        </h3>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 text-xs">
          {/* Controles de Simulación */}
          <div className="space-y-4 bg-navy-950 p-5 rounded-xl border border-slate-800">
            <h4 className="font-bold text-slate-200">Modificar Fuentes de Ingreso:</h4>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulationScenario.keepAlcaldia}
                  onChange={(e) => setSimulationScenario({ ...simulationScenario, keepAlcaldia: e.target.checked })}
                  className="rounded border-slate-700 bg-navy-900 text-emerald-500 focus:ring-0 h-4 w-4"
                />
                <div>
                  <span className="text-white font-semibold">Salario Alcaldía de Managua (+C$9,600/mes)</span>
                  <p className="text-[11px] text-slate-500">Ingreso laboral activo fijo</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulationScenario.keepUniversidad}
                  onChange={(e) => setSimulationScenario({ ...simulationScenario, keepUniversidad: e.target.checked })}
                  className="rounded border-slate-700 bg-navy-900 text-emerald-500 focus:ring-0 h-4 w-4"
                />
                <div>
                  <span className="text-white font-semibold">Salario Universidad (+C$8,000/mes)</span>
                  <p className="text-[11px] text-slate-500">Ingreso docente fijo</p>
                </div>
              </label>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-300">Escala de Pos-Code SaaS:</span>
                  <span className="font-mono font-bold text-emerald-400">{simulationScenario.posCodeMultiplier}x</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={simulationScenario.posCodeMultiplier}
                  onChange={(e) => setSimulationScenario({ ...simulationScenario, posCodeMultiplier: Number(e.target.value) })}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-300">Escala de Microferretería:</span>
                  <span className="font-mono font-bold text-emerald-400">{simulationScenario.ferreteriaMultiplier}x</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="3"
                  step="0.25"
                  value={simulationScenario.ferreteriaMultiplier}
                  onChange={(e) => setSimulationScenario({ ...simulationScenario, ferreteriaMultiplier: Number(e.target.value) })}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Resultado del Escenario */}
          <div className="space-y-4 bg-navy-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-slate-200">Resultado Proyectado del Escenario:</h4>
              <div className="mt-4 space-y-3">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Ingresos Totales Simulados:</span>
                  <span className="font-mono font-bold text-white text-base">{formatMoney(totalSimulatedIncome)} / mes</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Gastos Mensuales Básicos:</span>
                  <span className="font-mono text-slate-300">{formatMoney(currentMonthlyExpenses)} / mes</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Flujo Neto Resultante:</span>
                  <span className={`font-mono font-black text-base ${totalSimulatedIncome >= currentMonthlyExpenses ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatMoney(totalSimulatedIncome - currentMonthlyExpenses)} / mes
                  </span>
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-xl border ${
              totalSimulatedIncome >= currentMonthlyExpenses
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}>
              {totalSimulatedIncome >= currentMonthlyExpenses ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} />
                  <span><strong>Escenario Viable:</strong> Tus negocios independientes sostienen completamente tus gastos sin necesidad de salarios.</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertTriangle size={18} />
                  <span><strong>Déficit Detectado:</strong> Los ingresos independientes aún no alcanzan para cubrir tus gastos esenciales. Necesitas escalar Pos-Code a al menos 1.5x antes de renunciar.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
