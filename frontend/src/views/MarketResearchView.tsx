import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchMarketResearch } from '../api';
import { Search, Plus, MapPin, Tag, Users, Building, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const MarketResearchView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [researches, setResearches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarketResearch().then((res) => {
      setResearches(res);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Inteligencia Comercial y de Mercado</h1>
          <p className="text-xs text-slate-400 mt-1">
            Investigaciones de mercado en departamentos y municipios de Nicaragua, comparación de precios mayoristas y márgenes comerciales.
          </p>
        </div>
      </div>

      {/* Grid of Market Studies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {researches.map((m) => {
          let competitors: any[] = [];
          try {
            competitors = JSON.parse(m.competitorsJson || '[]');
          } catch {}

          let prices: any = {};
          try {
            prices = JSON.parse(m.marketPricesJson || '{}');
          } catch {}

          return (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4 hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <MapPin size={16} className="text-emerald-400" />
                  <span>
                    {m.country} • {m.department} ({m.municipality || 'General'})
                  </span>
                </div>
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  Confianza: {m.confidenceLevel}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">Sector / Rubro:</span>
                <h3 className="text-base font-bold text-white">{m.economicSector}</h3>
                <p className="text-xs text-slate-300 font-medium mt-1">Producto o Servicio: {m.productOrService}</p>
              </div>

              {/* Competitors List */}
              {competitors.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Competencia Relevada:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    {competitors.map((c: any, idx: number) => (
                      <div key={idx} className="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                        <div className="font-bold text-white truncate">{c.name}</div>
                        <div className="text-emerald-400 font-semibold mt-1">C${c.price}</div>
                        <div className="text-[10px] text-slate-400">Margen: {c.margin}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Source & Notes */}
              <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                <span className="text-slate-300 font-semibold">Fuente:</span> {m.source || 'Estudio de campo propio'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
