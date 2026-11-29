import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  calculateAdvancedCompoundInterest,
  calculateInverseCompoundInterest,
  runMandatoryCompoundInterestTests,
  CompoundInterestInput,
  CompoundInterestResult,
  InverseCompoundResult
} from '../common/compound-engine';
import {
  Calculator,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  DollarSign,
  Calendar,
  AlertCircle,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { NumericInput } from '../components/ui/NumericInput';

export const CompoundInterestView: React.FC = () => {
  const { formatMoney, currency } = useFinancial();

  // Entradas de simulación
  const [params, setParams] = useState<CompoundInterestInput>({
    initialCapital: 10000,
    contributionAmount: 2500,
    contributionFrequency: 'MONTHLY',
    timing: 'ORDINARY',
    annualRatePercent: 12.0,
    rateType: 'NOMINAL',
    compoundingFrequency: 'MONTHLY',
    years: 10,
    annualInflationPercent: 4.8,
    annualTaxPercent: 0,
    annualFeePercent: 0,
    periodicContributionIncreasePercent: 3.0,
  });

  const [activeTab, setActiveTab] = useState<'PROJECTION' | 'INVERSE' | 'AUDIT'>('PROJECTION');

  // Simulación Inversa
  const [inverseTarget, setInverseTarget] = useState<number>(1000000);
  const [inverseYears, setInverseYears] = useState<number>(10);
  const [inverseRate, setInverseRate] = useState<number>(12.0);

  const [result, setResult] = useState<CompoundInterestResult | null>(null);
  const [inverseResult, setInverseResult] = useState<InverseCompoundResult | null>(null);
  const [testResults, setTestResults] = useState<any>(null);

  useEffect(() => {
    // Ejecutar simulación principal
    const res = calculateAdvancedCompoundInterest(params);
    setResult(res);

    // Ejecutar pruebas obligatorias
    const tests = runMandatoryCompoundInterestTests();
    setTestResults(tests);

    // Ejecutar simulación inversa
    const inv = calculateInverseCompoundInterest({
      targetAmount: inverseTarget,
      currentCapital: params.initialCapital,
      years: inverseYears,
      annualRatePercent: inverseRate,
    });
    setInverseResult(inv);
  }, [params, inverseTarget, inverseYears, inverseRate]);

  const handleChange = (field: keyof CompoundInterestInput, val: any) => {
    setParams((prev) => ({
      ...prev,
      [field]: typeof prev[field] === 'number' ? Number(val) : val,
    }));
  };

  if (!result) return null;

  // Filtrado de datos para el gráfico (resumir por años si hay demasiados meses)
  const chartData = result.rows
    .filter((_, idx) => idx % (params.compoundingFrequency === 'DAILY' ? 30 : 1) === 0)
    .map((r) => ({
      label: r.label,
      capitalAportado: r.totalContributedSoFar,
      interesGanado: r.totalInterestEarnedSoFar,
      saldoNominal: r.endingBalance,
      saldoRealInflacion: r.inflationAdjustedBalance,
    }));

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Motor de Interés Compuesto Avanzado</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulador matemático de acumulación y desacumulación patrimonial, ajuste por inflación, anualidades y pruebas auditadas.
          </p>
        </div>

        {/* Insignia de Verificación de Casos Matemáticos */}
        {testResults?.allPassed && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400">
            <ShieldCheck size={16} />
            <span>3 Casos Canónicos Auditados (✓ C$12,100 | ✓ C$12,682.50 | ✓ C$17,000)</span>
          </div>
        )}
      </div>

      {/* Pestañas */}
      <div className="flex gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('PROJECTION')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'PROJECTION'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp size={15} />
          <span>Proyección de Capital</span>
        </button>

        <button
          onClick={() => setActiveTab('INVERSE')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'INVERSE'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles size={15} />
          <span>Simulador Inverso (¿Cuánto Aportar?)</span>
        </button>

        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'AUDIT'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck size={15} />
          <span>Auditoría Matemática de Pruebas</span>
        </button>
      </div>

      {/* Pestaña: Proyección Principal */}
      {activeTab === 'PROJECTION' && (
        <div className="space-y-6">
          {/* Tarjetas KPI de Resultados */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Patrimonio Nominal Final</span>
              <p className="mt-2 text-2xl font-black text-emerald-400">{formatMoney(result.finalNominalBalance)}</p>
              <span className="text-[11px] text-slate-500">Al cabo de {params.years} años de inversión.</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Poder Adquisitivo Real</span>
              <p className="mt-2 text-2xl font-black text-cyan-400">{formatMoney(result.finalRealBalance)}</p>
              <span className="text-[11px] text-slate-500">Descontando inflación del {params.annualInflationPercent}% anual.</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Capital Aportado de Tu Bolsillo</span>
              <p className="mt-2 text-2xl font-black text-slate-200">{formatMoney(result.totalContributions)}</p>
              <span className="text-[11px] text-slate-500">Ahorro activo acumulado.</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Interés Compuesto Generado</span>
              <p className="mt-2 text-2xl font-black text-purple-400">{formatMoney(result.totalNetInterest)}</p>
              <span className="text-[11px] text-emerald-400 font-bold">
                +{(result.totalNetInterest / (result.totalContributions || 1) * 100).toFixed(1)}% de rendimiento neto
              </span>
            </div>
          </div>

          {/* Gráfico y Panel de Parámetros */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Panel de Controles */}
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-4 text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Parámetros de Simulación</h3>

              <div>
                <label className="text-slate-400">Capital Inicial</label>
                <NumericInput
                  value={params.initialCapital}
                  onChangeValue={(val) => handleChange('initialCapital', val)}
                  placeholder="0.00"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold text-right"
                />
              </div>

              <div>
                <label className="text-slate-400">Aportación Periódica</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <NumericInput
                    value={params.contributionAmount}
                    onChangeValue={(val) => handleChange('contributionAmount', val)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold text-right"
                  />
                  <select
                    value={params.contributionFrequency}
                    onChange={(e) => handleChange('contributionFrequency', e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-navy-950 px-2 py-2 text-slate-200"
                  >
                    <option value="MONTHLY">Mensual</option>
                    <option value="BIWEEKLY">Quincenal</option>
                    <option value="WEEKLY">Semanal</option>
                    <option value="ANNUAL">Anual</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between">
                  <label className="text-slate-400">Rendimiento Anual Esperado</label>
                  <span className="font-mono font-bold text-emerald-400">{params.annualRatePercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="0.5"
                  value={params.annualRatePercent}
                  onChange={(e) => handleChange('annualRatePercent', e.target.value)}
                  className="w-full mt-1 accent-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400">Tipo de Tasa</label>
                  <select
                    value={params.rateType}
                    onChange={(e) => handleChange('rateType', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-2 py-2 text-slate-200"
                  >
                    <option value="NOMINAL">Nominal</option>
                    <option value="EFFECTIVE">Efectiva (TEA)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400">Capitalización</label>
                  <select
                    value={params.compoundingFrequency}
                    onChange={(e) => handleChange('compoundingFrequency', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-2 py-2 text-slate-200"
                  >
                    <option value="MONTHLY">Mensual</option>
                    <option value="QUARTERLY">Trimestral</option>
                    <option value="ANNUAL">Anual</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between">
                  <label className="text-slate-400">Duración de la Inversión</label>
                  <span className="font-mono font-bold text-white">{params.years} Años</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={params.years}
                  onChange={(e) => handleChange('years', e.target.value)}
                  className="w-full mt-1 accent-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800">
                <div>
                  <label className="text-slate-400">Inflación Anual (%)</label>
                  <NumericInput
                    value={params.annualInflationPercent}
                    onChangeValue={(val) => handleChange('annualInflationPercent', val)}
                    step="0.1"
                    placeholder="0.0"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono text-right"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Aumento Aporte (%)</label>
                  <NumericInput
                    value={params.periodicContributionIncreasePercent}
                    onChangeValue={(val) => handleChange('periodicContributionIncreasePercent', val)}
                    step="0.5"
                    placeholder="0.0"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono text-right"
                  />
                </div>
              </div>
            </div>

            {/* Gráfico de Crecimiento */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center justify-between">
                <span>Curva de Crecimiento del Patrimonio</span>
                <span className="text-xs text-slate-400 font-normal">
                  Multiplicador del Capital: <strong className="text-emerald-400 font-mono">{(result.finalNominalBalance / (result.totalContributions || 1)).toFixed(2)}x</strong>
                </span>
              </h3>

              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="gradInteres" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="gradAportes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" stroke="#64748B" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={10} tickLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                    <Tooltip
                      formatter={(val: number) => formatMoney(val)}
                      contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '12px' }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="saldoNominal" name="Saldo Nominal Total" stroke="#10B981" strokeWidth={2} fill="url(#gradInteres)" />
                    <Area type="monotone" dataKey="capitalAportado" name="Capital Aportado" stroke="#3B82F6" strokeWidth={2} fill="url(#gradAportes)" />
                    <Area type="monotone" dataKey="saldoRealInflacion" name="Poder Real (Ajustado Inflación)" stroke="#F59E0B" strokeWidth={2} fill="none" strokeDasharray="4 4" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Tabla Desglosada de Movimientos */}
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">Tabla Cronológica de Capitalización</h3>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="sticky top-0 bg-navy-950 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Período</th>
                    <th className="py-2.5 px-3 text-right">Saldo Inicial</th>
                    <th className="py-2.5 px-3 text-right">Aportación</th>
                    <th className="py-2.5 px-3 text-right">Rendimiento</th>
                    <th className="py-2.5 px-3 text-right">Saldo Final</th>
                    <th className="py-2.5 px-3 text-right">Poder Adquisitivo Real</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {result.rows.slice(0, 60).map((r) => (
                    <tr key={r.period} className="hover:bg-slate-800/20">
                      <td className="py-2 px-3 font-medium text-white">{r.label}</td>
                      <td className="py-2 px-3 text-right font-mono text-slate-400">{formatMoney(r.initialBalance)}</td>
                      <td className="py-2 px-3 text-right font-mono text-blue-400">{formatMoney(r.contribution)}</td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-400 font-semibold">+{formatMoney(r.netInterest)}</td>
                      <td className="py-2 px-3 text-right font-mono text-white font-bold">{formatMoney(r.endingBalance)}</td>
                      <td className="py-2 px-3 text-right font-mono text-amber-400">{formatMoney(r.inflationAdjustedBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Pestaña: Simulador Inverso */}
      {activeTab === 'INVERSE' && inverseResult && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="text-emerald-400" size={18} />
              <span>Simulador Inverso: ¿Qué Necesito para Alcanzar Mi Meta?</span>
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
              <div>
                <label className="text-slate-400">Meta Financiera Objetivo</label>
                <NumericInput
                  value={inverseTarget}
                  onChangeValue={(val) => setInverseTarget(val)}
                  placeholder="0.00"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold text-right"
                />
              </div>

              <div>
                <label className="text-slate-400">Plazo Deseado (Años)</label>
                <NumericInput
                  value={inverseYears}
                  onChangeValue={(val) => setInverseYears(val)}
                  placeholder="0"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold text-right"
                />
              </div>

              <div>
                <label className="text-slate-400">Rendimiento Anual Estimado (%)</label>
                <NumericInput
                  value={inverseRate}
                  onChangeValue={(val) => setInverseRate(val)}
                  step="0.1"
                  placeholder="0.0"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 text-white font-mono font-bold text-right"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5 space-y-2">
                <span className="text-xs font-bold uppercase text-emerald-400">Opción 1: Con Aportaciones Mensuales</span>
                <p className="text-3xl font-black text-white">{formatMoney(inverseResult.requiredMonthlyContribution)} / mes</p>
                <p className="text-xs text-slate-400">
                  Aportando esta cantidad cada mes durante {inverseYears} años al {inverseRate}% anual alcanzarás {formatMoney(inverseTarget)}.
                </p>
              </div>

              <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-5 space-y-2">
                <span className="text-xs font-bold uppercase text-cyan-400">Opción 2: Pago Único Inicial</span>
                <p className="text-3xl font-black text-white">{formatMoney(inverseResult.requiredInitialCapitalIfNoContributions)}</p>
                <p className="text-xs text-slate-400">
                  Si inviertes este monto hoy y lo dejas crecer sin tocarlo durante {inverseYears} años, se convertirá en {formatMoney(inverseTarget)}.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pestaña: Auditoría de Pruebas Obligatorias */}
      {activeTab === 'AUDIT' && testResults && (
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <ShieldCheck className="text-emerald-400" size={18} />
            <span>Auditoría de Verificación Matemática Obligatoria (Sección 3)</span>
          </h3>

          <div className="space-y-4 text-xs">
            {/* Caso 1 */}
            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Caso 1: Capital C$10,000 | TEA 10% | Plazo 2 años | Sin aportes</span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-400">
                  {testResults.case1Passed ? '✓ SUPERADO' : '✗ FALLÓ'}
                </span>
              </div>
              <p className="text-slate-400">
                Resultado esperado: <strong>C$12,100.00</strong> | Obtenido: <strong className="text-emerald-400 font-mono">{formatMoney(testResults.case1Result)}</strong>
              </p>
            </div>

            {/* Caso 2 */}
            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Caso 2: Capital C$0 | Aporte C$1,000/mes fin de mes | Tasa 1% mensual | 12 meses</span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-400">
                  {testResults.case2Passed ? '✓ SUPERADO' : '✗ FALLÓ'}
                </span>
              </div>
              <p className="text-slate-400">
                Resultado esperado: <strong>~C$12,682.50</strong> | Obtenido: <strong className="text-emerald-400 font-mono">{formatMoney(testResults.case2Result)}</strong>
              </p>
            </div>

            {/* Caso 3 */}
            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">Caso 3: Capital C$5,000 | Aporte C$1,000/mes | Tasa 0% | 12 meses (División por cero protegida)</span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-400">
                  {testResults.case3Passed ? '✓ SUPERADO' : '✗ FALLÓ'}
                </span>
              </div>
              <p className="text-slate-400">
                Resultado esperado: <strong>C$17,000.00</strong> | Obtenido: <strong className="text-emerald-400 font-mono">{formatMoney(testResults.case3Result)}</strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
