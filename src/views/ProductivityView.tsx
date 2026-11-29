import React, { useState, useMemo } from 'react';
import { useFinancial } from '../context/FinancialContext';
import Decimal from 'decimal.js';
import {
  Clock,
  Briefcase,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Users,
  Target,
  ArrowRight,
  ShieldAlert,
  Zap,
  Info,
  Calendar,
  DollarSign
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { NumericInput } from '../components/ui/NumericInput';

interface TimeAllocation {
  id: string;
  activity: string;
  category: 'LABORAL' | 'EMPRESARIAL' | 'ESTRATEGICO' | 'OPERATIVO';
  hoursPerWeek: number;
  monthlyNetIncome: number;
  ownerPresenceIndex: number; // 0 to 100%
  delegationViability: 'ALTA' | 'MEDIA' | 'BAJA' | 'NULA';
  estimatedDelegationCostPerHour: number;
}

export const ProductivityView: React.FC = () => {
  const { formatMoney } = useFinancial();

  // Initial state based on Cris's active activities (excluding spouse)
  const [activities, setActivities] = useState<TimeAllocation[]>([
    {
      id: 'alcaldia',
      activity: 'Alcaldía Municipal (Empleo Fijo)',
      category: 'LABORAL',
      hoursPerWeek: 40,
      monthlyNetIncome: 9600,
      ownerPresenceIndex: 100,
      delegationViability: 'NULA',
      estimatedDelegationCostPerHour: 0
    },
    {
      id: 'universidad',
      activity: 'Docencia Universidad (Clases/Tutorías)',
      category: 'LABORAL',
      hoursPerWeek: 12,
      monthlyNetIncome: 8000,
      ownerPresenceIndex: 90,
      delegationViability: 'BAJA',
      estimatedDelegationCostPerHour: 80
    },
    {
      id: 'poscode',
      activity: 'Pos-Code SaaS (Desarrollo y Soporte)',
      category: 'EMPRESARIAL',
      hoursPerWeek: 15,
      monthlyNetIncome: 14500,
      ownerPresenceIndex: 75,
      delegationViability: 'MEDIA',
      estimatedDelegationCostPerHour: 120
    },
    {
      id: 'ferreteria',
      activity: 'Microferretería (Compras y Control)',
      category: 'EMPRESARIAL',
      hoursPerWeek: 14,
      monthlyNetIncome: 12000,
      ownerPresenceIndex: 60,
      delegationViability: 'ALTA',
      estimatedDelegationCostPerHour: 75
    },
    {
      id: 'techsolutions',
      activity: 'TechSolutions (Servicios de Redes/TI)',
      category: 'EMPRESARIAL',
      hoursPerWeek: 8,
      monthlyNetIncome: 6500,
      ownerPresenceIndex: 85,
      delegationViability: 'MEDIA',
      estimatedDelegationCostPerHour: 90
    },
    {
      id: 'finempire',
      activity: 'Planificación Patrimonial y FinEmpire',
      category: 'ESTRATEGICO',
      hoursPerWeek: 5,
      monthlyNetIncome: 0, // Inversión estratégica en capital
      ownerPresenceIndex: 100,
      delegationViability: 'NULA',
      estimatedDelegationCostPerHour: 0
    }
  ]);

  const [targetDelegationActivity, setTargetDelegationActivity] = useState<string>('ferreteria');
  const [delegatedHours, setDelegatedHours] = useState<number>(10);

  // Computed metrics
  const stats = useMemo(() => {
    let totalWeeklyHours = 0;
    let totalMonthlyIncome = new Decimal(0);
    let weightedPresence = new Decimal(0);

    const enriched = activities.map((item) => {
      totalWeeklyHours += item.hoursPerWeek;
      totalMonthlyIncome = totalMonthlyIncome.plus(item.monthlyNetIncome);

      // Monthly hours approx = weekly * 4.33
      const monthlyHours = new Decimal(item.hoursPerWeek).times(4.3333).toNumber();
      const hourlyNetRate =
        monthlyHours > 0 ? new Decimal(item.monthlyNetIncome).dividedBy(monthlyHours).toDecimalPlaces(2).toNumber() : 0;

      weightedPresence = weightedPresence.plus(new Decimal(item.ownerPresenceIndex).times(item.hoursPerWeek));

      return {
        ...item,
        monthlyHours: Math.round(monthlyHours),
        hourlyNetRate
      };
    });

    const averagePresence =
      totalWeeklyHours > 0 ? weightedPresence.dividedBy(totalWeeklyHours).toDecimalPlaces(1).toNumber() : 0;

    const founderOverallHourlyRate =
      totalWeeklyHours > 0
        ? totalMonthlyIncome.dividedBy(new Decimal(totalWeeklyHours).times(4.3333)).toDecimalPlaces(2).toNumber()
        : 0;

    return {
      enriched,
      totalWeeklyHours,
      totalMonthlyIncome: totalMonthlyIncome.toNumber(),
      averagePresence,
      founderOverallHourlyRate
    };
  }, [activities]);

  // Chart data
  const hourlyRateChartData = useMemo(() => {
    return stats.enriched
      .filter((a) => a.monthlyNetIncome > 0)
      .map((a) => ({
        name: a.activity.split('(')[0].trim(),
        tarifaHora: a.hourlyNetRate,
        horasSemana: a.hoursPerWeek,
        category: a.category
      }))
      .sort((a, b) => b.tarifaHora - a.tarifaHora);
  }, [stats.enriched]);

  const timeDistributionData = useMemo(() => {
    const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];
    return stats.enriched.map((a, i) => ({
      name: a.activity.split('(')[0].trim(),
      value: a.hoursPerWeek,
      color: colors[i % colors.length]
    }));
  }, [stats.enriched]);

  // Delegation analysis calculation
  const selectedActivity = stats.enriched.find((a) => a.id === targetDelegationActivity);
  const delegationAnalysis = useMemo(() => {
    if (!selectedActivity) return null;
    const hourlyCost = selectedActivity.estimatedDelegationCostPerHour;
    const monthlyDelegationCost = new Decimal(delegatedHours).times(4.3333).times(hourlyCost).toNumber();
    const freedHoursPerMonth = Math.round(delegatedHours * 4.3333);
    const founderValueRecovered = new Decimal(freedHoursPerMonth).times(stats.founderOverallHourlyRate).toNumber();
    const netFounderGain = founderValueRecovered - monthlyDelegationCost;

    return {
      hourlyCost,
      monthlyDelegationCost,
      freedHoursPerMonth,
      founderValueRecovered,
      netFounderGain
    };
  }, [selectedActivity, delegatedHours, stats.founderOverallHourlyRate]);

  const updateHours = (id: string, newHours: number) => {
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, hoursPerWeek: Math.max(0, newHours) } : a))
    );
  };

  const updateIncome = (id: string, newIncome: number) => {
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, monthlyNetIncome: Math.max(0, newIncome) } : a))
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Control del Tiempo y Productividad V3.0</h1>
            <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs font-bold text-cyan-400 border border-cyan-500/20">
              Retorno sobre Tiempo (ROTI)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Auditoría de horas laborales y empresariales, valor de la hora neta, índice de dependencia y hoja de ruta de delegación.
          </p>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Carga Semanal Total</span>
            <Clock size={18} className="text-blue-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">
            {stats.totalWeeklyHours} <span className="text-sm font-semibold text-slate-400">hrs/sem</span>
          </p>
          <span className={`text-[11px] font-semibold mt-1 block ${stats.totalWeeklyHours > 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {stats.totalWeeklyHours > 60 ? '⚠ Sobrecarga operacional severa (>60h)' : '✓ Carga de trabajo controlada'}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl glow-cyan">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Valor Hora Promedio</span>
            <DollarSign size={18} className="text-cyan-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-cyan-400">
            {formatMoney(stats.founderOverallHourlyRate)}
            <span className="text-xs font-normal text-slate-400"> /hr</span>
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Ingreso neto global por hora invertida
          </span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Dependencia del Fundador</span>
            <AlertTriangle size={18} className="text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-amber-400">
            {stats.averagePresence}%
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Presencia física requerida para generar ingresos
          </span>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Ingreso Neto Mensual</span>
            <TrendingUp size={18} className="text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-black text-emerald-400">
            {formatMoney(stats.totalMonthlyIncome)}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Total ingresos personales del titular
          </span>
        </div>
      </div>

      {/* Visual Comparison: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart: Hourly Rate by Activity */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp size={16} className="text-cyan-400" />
                Tarifa Neta Efectiva por Hora (C$/hora)
              </h2>
              <p className="text-xs text-slate-400">¿Dónde genera más valor cada hora de tu tiempo?</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyRateChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: number) => [`C$${val.toFixed(2)} / hr`, 'Tarifa Efectiva']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Bar dataKey="tarifaHora" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-xs text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-800">
            <span className="text-cyan-400 font-bold">Conclusión Clave:</span> Pos-Code SaaS y Docencia Universitaria superan ampliamente el ingreso por hora de la Alcaldía. Cada hora reasignada a SaaS multiplica tu retorno x4.
          </div>
        </div>

        {/* Pie chart: Hours Allocation */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
            <Clock size={16} className="text-blue-400" />
            Distribución de Horas Semanales
          </h2>
          <p className="text-xs text-slate-400 mb-4">Total: {stats.totalWeeklyHours} horas semanales</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={timeDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {timeDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [`${val} hrs (${((val / stats.totalWeeklyHours) * 100).toFixed(0)}%)`, 'Dedicación']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {timeDistributionData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 truncate">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300 truncate">{item.name}</span>
                </div>
                <span className="font-bold text-white">{item.value}h</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Activity Breakdown & Adjuster */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Briefcase size={18} className="text-indigo-400" />
              Matriz de Actividades y Retorno del Tiempo
            </h2>
            <p className="text-xs text-slate-400">
              Ajusta las horas semanales para proyectar cambios en tu tarifa horaria y carga de trabajo.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Actividad</th>
                <th className="py-3 px-3">Categoría</th>
                <th className="py-3 px-3">Horas/Sem</th>
                <th className="py-3 px-3">Ingreso Mes</th>
                <th className="py-3 px-3">Tarifa / Hr</th>
                <th className="py-3 px-3">Dependencia</th>
                <th className="py-3 px-3">Delegable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {stats.enriched.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 text-white font-bold">{item.activity}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.category === 'EMPRESARIAL' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      item.category === 'LABORAL' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                      'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    }`}>
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5">
                      <NumericInput
                        value={item.hoursPerWeek}
                        onChangeValue={(val) => updateHours(item.id, val)}
                        min={0}
                        max={80}
                        placeholder="0"
                        className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                      />
                      <span className="text-slate-500">h</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500 font-bold">C$</span>
                      <NumericInput
                        value={item.monthlyNetIncome}
                        onChangeValue={(val) => updateIncome(item.id, val)}
                        placeholder="0.00"
                        className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-emerald-400 font-bold text-right focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-cyan-300">
                    {item.hourlyNetRate > 0 ? `C$${item.hourlyNetRate.toFixed(2)}` : 'Estratégico'}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full ${item.ownerPresenceIndex > 80 ? 'bg-rose-500' : item.ownerPresenceIndex > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${item.ownerPresenceIndex}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-300 font-bold">{item.ownerPresenceIndex}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.delegationViability === 'ALTA' ? 'bg-emerald-500/10 text-emerald-400' :
                      item.delegationViability === 'MEDIA' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-slate-700/30 text-slate-400'
                    }`}>
                      {item.delegationViability}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulator: Delegation and Bottleneck Removal */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-6">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users size={18} className="text-emerald-400" />
            Simulador de Delegación y Liberación de Cuellos de Botella
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Calcula el beneficio económico neto de contratar o delegar tareas operativas para reasignar tus horas a actividades de alto valor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Actividad a Delegar / Subcontratar:
              </label>
              <select
                value={targetDelegationActivity}
                onChange={(e) => setTargetDelegationActivity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                {stats.enriched
                  .filter((a) => a.delegationViability !== 'NULA')
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.activity} (Costo delegación: C${a.estimatedDelegationCostPerHour}/hr)
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Horas Semanales a Delegar:</span>
                <span className="font-bold text-cyan-400">{delegatedHours} hrs/sem</span>
              </div>
              <input
                type="range"
                min="2"
                max={selectedActivity ? selectedActivity.hoursPerWeek : 20}
                value={delegatedHours}
                onChange={(e) => setDelegatedHours(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <span className="text-[11px] text-slate-400">
                Equivale a {Math.round(delegatedHours * 4.3333)} horas liberadas al mes.
              </span>
            </div>
          </div>

          {delegationAnalysis && (
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/60 p-5 rounded-2xl border border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Costo de Delegación</span>
                <p className="text-lg font-bold text-rose-400">
                  {formatMoney(delegationAnalysis.monthlyDelegationCost)}
                </p>
                <p className="text-[11px] text-slate-400">
                  C${delegationAnalysis.hourlyCost}/hr pagados al asistente o encargado.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Valor de Horas Liberadas</span>
                <p className="text-lg font-bold text-cyan-400">
                  {formatMoney(delegationAnalysis.founderValueRecovered)}
                </p>
                <p className="text-[11px] text-slate-400">
                  Valoración a tu tarifa promedio (C${stats.founderOverallHourlyRate}/hr).
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">Ganancia Neta Estimada</span>
                <p className={`text-lg font-black ${delegationAnalysis.netFounderGain >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {delegationAnalysis.netFounderGain >= 0 ? '+' : ''}{formatMoney(delegationAnalysis.netFounderGain)}
                </p>
                <p className="text-[11px] text-emerald-400 font-semibold">
                  {delegationAnalysis.netFounderGain >= 0 ? '✓ Delegación altamente rentable' : 'Ajustar costo por hora'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Roadmap Steps */}
        <div className="rounded-xl bg-gradient-to-r from-blue-950/30 to-indigo-950/30 p-4 border border-blue-500/20 space-y-2">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Target size={14} className="text-cyan-400" />
            Hoja de Ruta para Desvincular Tiempo de Ingresos
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="font-bold text-cyan-400 block mb-1">Paso 1: Delegar Ferretería</span>
              Liberar 10-14 hrs/sem contratando despacho y atención física por C$75/hr. Ahorro de tiempo: 60 hrs/mes.
            </div>
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="font-bold text-cyan-400 block mb-1">Paso 2: Escalar Pos-Code SaaS</span>
              Reasignar las 60 hrs/mes a marketing B2B y captación de clientes recurrentes para generar C$30k+/mes en MRR.
            </div>
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <span className="font-bold text-cyan-400 block mb-1">Paso 3: Transición Laboral</span>
              Cuando MRR del SaaS duplique el salario de la Alcaldía (C$9,600), ejecutar la renuncia opcional con libertad total.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
