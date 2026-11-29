import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchBusinesses } from '../api';
import { Business } from '../types';
import { BarChart3, TrendingUp, ShieldAlert, Award, Sliders, CheckCircle2 } from 'lucide-react';

export const BusinessComparatorView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  // Criterios ponderados para la matriz de decisión (Sección 18)
  const [weights, setWeights] = useState({
    profitability: 35, // Margen y ROI
    scalability: 25,    // Crecimiento sin esfuerzo lineal
    lowRisk: 20,        // Estabilidad de ingresos
    lowOwnerDependence: 20, // Autonomía del negocio
  });

  useEffect(() => {
    fetchBusinesses().then((res) => {
      setBusinesses(res);
      setLoading(false);
    });
  }, []);

  // Calificación multicriterio estimada para cada negocio
  const businessScores = businesses.map((b) => {
    let scoreProf = 75;
    let scoreScale = 60;
    let scoreRisk = 70;
    let scoreAuto = 65;

    if (b.name.includes('Pos-Code')) {
      scoreProf = 90; // SaaS tiene 80%+ de margen bruto
      scoreScale = 95; // Software escala a costo marginal casi cero
      scoreRisk = 75;
      scoreAuto = 85;
    } else if (b.name.includes('Microferretería')) {
      scoreProf = 70;
      scoreScale = 50; // Requiere local físico e inventario
      scoreRisk = 85; // Bienes esenciales de alta demanda
      scoreAuto = 55;
    } else {
      scoreProf = 80;
      scoreScale = 65;
      scoreRisk = 80;
      scoreAuto = 70;
    }

    const totalWeightedScore =
      (scoreProf * weights.profitability +
        scoreScale * weights.scalability +
        scoreRisk * weights.lowRisk +
        scoreAuto * weights.lowOwnerDependence) /
      100;

    return {
      ...b,
      scoreProf,
      scoreScale,
      scoreRisk,
      scoreAuto,
      totalWeightedScore: Math.round(totalWeightedScore * 10) / 10,
    };
  }).sort((a, b) => b.totalWeightedScore - a.totalWeightedScore);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Comparador Estratégico de Negocios</h1>
          <p className="text-xs text-slate-400 mt-1">
            Matriz de evaluación multicriterio con ponderaciones editables. No clasifica un negocio como mejor únicamente por facturación bruta.
          </p>
        </div>
      </div>

      {/* Ponderaciones Sliders */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Sliders size={18} className="text-emerald-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Ponderación de Criterios de Inversión
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between text-slate-300 font-semibold">
              <span>Rentabilidad (Márgenes):</span>
              <span className="text-emerald-400 font-bold">{weights.profitability}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={weights.profitability}
              onChange={(e) => setWeights({ ...weights, profitability: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-slate-300 font-semibold">
              <span>Escalabilidad Tecnológica:</span>
              <span className="text-cyan-400 font-bold">{weights.scalability}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={weights.scalability}
              onChange={(e) => setWeights({ ...weights, scalability: Number(e.target.value) })}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-slate-300 font-semibold">
              <span>Bajo Riesgo Financiero:</span>
              <span className="text-amber-400 font-bold">{weights.lowRisk}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={weights.lowRisk}
              onChange={(e) => setWeights({ ...weights, lowRisk: Number(e.target.value) })}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-slate-300 font-semibold">
              <span>Autonomía del Propietario:</span>
              <span className="text-indigo-400 font-bold">{weights.lowOwnerDependence}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={weights.lowOwnerDependence}
              onChange={(e) => setWeights({ ...weights, lowOwnerDependence: Number(e.target.value) })}
              className="w-full accent-indigo-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-3">Ranking</th>
                <th className="py-3 px-3">Empresa / Modelo</th>
                <th className="py-3 px-3 text-right">Rentabilidad</th>
                <th className="py-3 px-3 text-right">Escalabilidad</th>
                <th className="py-3 px-3 text-right">Seguridad (Bajo Riesgo)</th>
                <th className="py-3 px-3 text-right">Autonomía</th>
                <th className="py-3 px-3 text-right">Puntaje Ponderado</th>
                <th className="py-3 px-3 text-center">Veredicto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {businessScores.map((b, idx) => (
                <tr key={b.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 font-bold text-white text-xs">
                      #{idx + 1}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-white text-sm">{b.name}</div>
                    <div className="text-[11px] text-slate-400">{b.industry}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-emerald-400">{b.scoreProf}/100</td>
                  <td className="py-3 px-3 text-right font-semibold text-cyan-400">{b.scoreScale}/100</td>
                  <td className="py-3 px-3 text-right font-semibold text-amber-400">{b.scoreRisk}/100</td>
                  <td className="py-3 px-3 text-right font-semibold text-indigo-400">{b.scoreAuto}/100</td>
                  <td className="py-3 px-3 text-right font-black text-base text-white">
                    {b.totalWeightedScore} pts
                  </td>
                  <td className="py-3 px-3 text-center">
                    {idx === 0 ? (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                        Mejor Oportunidad
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                        Complementario
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
