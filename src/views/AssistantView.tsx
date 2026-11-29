import React, { useEffect, useState, useMemo } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchAssistantInsights } from '../api';
import { FinancialAlert } from '../types';
import {
  Bot,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Filter,
  Search,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export const AssistantView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [insights, setInsights] = useState<FinancialAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const loadData = () => {
    setLoading(true);
    fetchAssistantInsights().then((res) => {
      setInsights(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredInsights = useMemo(() => {
    return insights.filter((ins) => {
      const matchesSeverity = severityFilter === 'ALL' || ins.severity === severityFilter;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        ins.title.toLowerCase().includes(query) ||
        ins.problem.toLowerCase().includes(query) ||
        ins.cause.toLowerCase().includes(query);
      return matchesSeverity && matchesSearch;
    });
  }, [insights, severityFilter, searchQuery]);

  const criticalCount = insights.filter((i) => i.severity === 'CRITICAL').length;
  const warningCount = insights.filter((i) => i.severity === 'WARNING').length;
  const infoCount = insights.filter((i) => i.severity === 'INFO').length;

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/30">
            <AlertTriangle size={11} />
            Crítico / Alto Riesgo
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/30">
            <AlertCircle size={11} />
            Advertencia Táctica
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-400 border border-cyan-500/30">
            <Info size={11} />
            Oportunidad Estratégica
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Asistente Financiero Estratégico V3.0</h1>
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <Sparkles size={12} />
              Motor Basado en Reglas Explicables
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Diagnóstico explicable y continuo: liquidez, pasivos, descalce cambiario, rotación de inventarios y hoja de ruta hacia la libertad financiera.
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-600 transition"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Reejecutar Diagnósticos
        </button>
      </div>

      {/* Summary Alert Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setSeverityFilter(severityFilter === 'CRITICAL' ? 'ALL' : 'CRITICAL')}
          className={`cursor-pointer rounded-2xl border p-5 shadow-xl transition ${
            severityFilter === 'CRITICAL'
              ? 'border-rose-500 bg-rose-950/30 ring-1 ring-rose-500'
              : 'border-rose-500/30 bg-navy-900 hover:border-rose-500/60'
          }`}
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">Riesgos Críticos</span>
          <p className="mt-2 text-3xl font-black text-rose-400">{criticalCount}</p>
          <span className="text-[11px] text-slate-400">Requieren acción inmediata (deudas tóxicas / margen)</span>
        </div>

        <div
          onClick={() => setSeverityFilter(severityFilter === 'WARNING' ? 'ALL' : 'WARNING')}
          className={`cursor-pointer rounded-2xl border p-5 shadow-xl transition ${
            severityFilter === 'WARNING'
              ? 'border-amber-500 bg-amber-950/30 ring-1 ring-amber-500'
              : 'border-amber-500/30 bg-navy-900 hover:border-amber-500/60'
          }`}
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">Advertencias de Control</span>
          <p className="mt-2 text-3xl font-black text-amber-400">{warningCount}</p>
          <span className="text-[11px] text-slate-400">Ajustes tácticos de capital y operaciones</span>
        </div>

        <div
          onClick={() => setSeverityFilter(severityFilter === 'INFO' ? 'ALL' : 'INFO')}
          className={`cursor-pointer rounded-2xl border p-5 shadow-xl transition glow-emerald ${
            severityFilter === 'INFO'
              ? 'border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500'
              : 'border-emerald-500/30 bg-navy-900 hover:border-emerald-500/60'
          }`}
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Oportunidades Detectadas</span>
          <p className="mt-2 text-3xl font-black text-emerald-400">{infoCount}</p>
          <span className="text-[11px] text-emerald-400 font-semibold">Potencial de expansión y optimización</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-navy-900 p-4 rounded-2xl border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar en diagnósticos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-700 bg-slate-950 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setSeverityFilter('ALL')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              severityFilter === 'ALL'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos ({insights.length})
          </button>
          <button
            onClick={() => setSeverityFilter('CRITICAL')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              severityFilter === 'CRITICAL'
                ? 'bg-rose-500 text-white font-bold'
                : 'bg-slate-800 text-rose-400 hover:text-white'
            }`}
          >
            Críticos ({criticalCount})
          </button>
          <button
            onClick={() => setSeverityFilter('WARNING')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              severityFilter === 'WARNING'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-amber-400 hover:text-white'
            }`}
          >
            Advertencias ({warningCount})
          </button>
          <button
            onClick={() => setSeverityFilter('INFO')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              severityFilter === 'INFO'
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-emerald-400 hover:text-white'
            }`}
          >
            Oportunidades ({infoCount})
          </button>
        </div>
      </div>

      {/* Explainable Insights Cards List */}
      <div className="space-y-4">
        {filteredInsights.map((ins) => (
          <div
            key={ins.id}
            className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4 hover:border-slate-700 transition"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-slate-800 p-2 text-white">
                  <Bot size={18} />
                </div>
                <h3 className="text-sm font-bold text-white">{ins.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Prioridad: {ins.priority}
                </span>
                {getSeverityBadge(ins.severity)}
              </div>
            </div>

            {/* Structured Explainability Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    1. Problema Detectado:
                  </span>
                  <p className="text-slate-200 font-medium leading-relaxed">{ins.problem}</p>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    2. Datos Utilizados:
                  </span>
                  <p className="text-cyan-400 font-mono text-[11px]">{ins.detectedData}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    3. Causa Probable:
                  </span>
                  <p className="text-slate-300 leading-relaxed">{ins.cause}</p>
                </div>
                <div className="rounded-xl bg-emerald-950/30 p-3.5 border border-emerald-500/30">
                  <span className="text-[10px] font-bold uppercase text-emerald-400 block mb-1">
                    4. Acción Sugerida & Impacto Estimado:
                  </span>
                  <p className="text-white font-bold leading-relaxed">{ins.suggestedAction}</p>
                  <p className="text-[11px] text-emerald-300 mt-1.5 font-medium flex items-center gap-1">
                    <CheckCircle size={12} className="flex-shrink-0" />
                    {ins.estimatedImpact}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredInsights.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-8 text-center text-slate-400 text-xs">
            No se encontraron diagnósticos que coincidan con los filtros aplicados.
          </div>
        )}
      </div>
    </div>
  );
};
