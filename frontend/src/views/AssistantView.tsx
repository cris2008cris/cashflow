import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchAssistantInsights } from '../api';
import { FinancialAlert } from '../types';
import { Bot, AlertTriangle, AlertCircle, Info, CheckCircle, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export const AssistantView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [insights, setInsights] = useState<FinancialAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssistantInsights().then((res) => {
      setInsights(res);
      setLoading(false);
    });
  }, []);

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
            <h1 className="text-2xl font-black tracking-tight text-white">Asistente Financiero Inteligente</h1>
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/20">
              Motor Basado en Reglas
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Diagnóstico explicable y continuo: detecta déficits de caja, productos vendidos con pérdidas, sobreendeudamiento y riesgos de liquidez.
          </p>
        </div>
      </div>

      {/* Summary Alert Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-rose-500/30 bg-navy-900 p-5 shadow-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">Riesgos Críticos</span>
          <p className="mt-2 text-3xl font-black text-rose-400">
            {insights.filter((i) => i.severity === 'CRITICAL').length}
          </p>
          <span className="text-[11px] text-slate-400">Requieren acción inmediata</span>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-navy-900 p-5 shadow-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">Advertencias de Control</span>
          <p className="mt-2 text-3xl font-black text-amber-400">
            {insights.filter((i) => i.severity === 'WARNING').length}
          </p>
          <span className="text-[11px] text-slate-400">Ajustes recomendados</span>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 shadow-xl glow-emerald">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Oportunidades Detectadas</span>
          <p className="mt-2 text-3xl font-black text-emerald-400">
            {insights.filter((i) => i.severity === 'INFO').length}
          </p>
          <span className="text-[11px] text-emerald-400 font-semibold">Potencial de expansión</span>
        </div>
      </div>

      {/* Explainable Insights Cards List (Section 21 Requirement) */}
      <div className="space-y-4">
        {insights.map((ins) => (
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
              <div>{getSeverityBadge(ins.severity)}</div>
            </div>

            {/* Structured Explainability Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    1. Problema Detectado:
                  </span>
                  <p className="text-slate-200 font-medium">{ins.problem}</p>
                </div>
                <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    2. Datos Utilizados:
                  </span>
                  <p className="text-cyan-400 font-mono text-[11px]">{ins.detectedData}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    3. Causa Probable:
                  </span>
                  <p className="text-slate-300">{ins.cause}</p>
                </div>
                <div className="rounded-xl bg-emerald-950/30 p-3 border border-emerald-500/30">
                  <span className="text-[10px] font-bold uppercase text-emerald-400 block mb-1">
                    4. Acción Sugerida & Impacto Estimado:
                  </span>
                  <p className="text-white font-bold">{ins.suggestedAction}</p>
                  <p className="text-[11px] text-emerald-300 mt-1 font-medium">{ins.estimatedImpact}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
