import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Package,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Filter,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Building2
} from 'lucide-react';

export interface TradeItem {
  id: string;
  sacCode: string; // Código SAC (ej. 2523.29.00.00)
  name: string;
  category: string;
  type: 'IMPORT' | 'EXPORT';
  partnerCountry: string;
  annualValueUSD: number;
  quantity: number;
  unit: string;
  unitPriceUSD: number;
  growthPercent: number;
  localOpportunity: string;
  businessAffinity?: string; // 'Pos-Code' | 'Microferretería' | 'TechSolutions'
}

export const TradeIntelligenceView: React.FC = () => {
  const { formatMoney, exchangeRate } = useFinancial();
  const [filterType, setFilterType] = useState<'ALL' | 'IMPORT' | 'EXPORT'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Estadísticas comerciales fácticas de Nicaragua bajo SAC (DGA / MIFIC / BCN)
  const [tradeData, setTradeData] = useState<TradeItem[]>([
    {
      id: 'trade-1',
      sacCode: '2523.29.00.00',
      name: 'Cemento Portland Gris y Clinquer',
      category: 'Construcción',
      type: 'IMPORT',
      partnerCountry: 'México / Colombia',
      annualValueUSD: 48500000,
      quantity: 520000,
      unit: 'Toneladas Métricas',
      unitPriceUSD: 93.26,
      growthPercent: 8.5,
      localOpportunity: 'Alta demanda para Microferretería. Oportunidad de compras en volumen a distribuidor mayorista nacional o flete directo.',
      businessAffinity: 'Microferretería',
    },
    {
      id: 'trade-2',
      sacCode: '8523.49.19.00',
      name: 'Licencias de Software Informático y Servicios en la Nube',
      category: 'Tecnología',
      type: 'IMPORT',
      partnerCountry: 'Estados Unidos / Irlanda',
      annualValueUSD: 62400000,
      quantity: 125000,
      unit: 'Licencias / Suscripciones',
      unitPriceUSD: 499.20,
      growthPercent: 21.4,
      localOpportunity: 'Sustitución directa de importaciones mediante Pos-Code Cloud (POS, inventario y facturación) a un tercio del costo foráneo.',
      businessAffinity: 'Pos-Code',
    },
    {
      id: 'trade-3',
      sacCode: '3917.23.00.00',
      name: 'Tubos y Accesorios de Plástico PVC para Construcción',
      category: 'Fontanería',
      type: 'IMPORT',
      partnerCountry: 'Costa Rica / El Salvador',
      annualValueUSD: 24300000,
      quantity: 18500,
      unit: 'Toneladas Métricas',
      unitPriceUSD: 1313.50,
      growthPercent: 5.2,
      localOpportunity: 'Rotación permanente en ferreterías. Margen bruto minorista del 30% al 45% sobre precio importado.',
      businessAffinity: 'Microferretería',
    },
    {
      id: 'trade-4',
      sacCode: '8471.30.00.00',
      name: 'Máquinas Automáticas para Procesamiento de Datos (Laptops)',
      category: 'Equipo TI',
      type: 'IMPORT',
      partnerCountry: 'China / Estados Unidos',
      annualValueUSD: 54100000,
      quantity: 98000,
      unit: 'Unidades',
      unitPriceUSD: 552.00,
      growthPercent: 11.8,
      localOpportunity: 'Demanda corporativa atendida por TechSolutions para renovación de flotas empresariales y contratos de mantenimiento.',
      businessAffinity: 'TechSolutions',
    },
    {
      id: 'trade-5',
      sacCode: '7108.12.00.00',
      name: 'Oro en Bruto para Uso No Monetario',
      category: 'Minería',
      type: 'EXPORT',
      partnerCountry: 'Estados Unidos / Suiza',
      annualValueUSD: 1150000000,
      quantity: 16800,
      unit: 'Kilogramos',
      unitPriceUSD: 68452.00,
      growthPercent: 18.2,
      localOpportunity: 'Primer rubro de exportación de Nicaragua. Demanda de servicios técnicos, soporte computacional y suministro a minas.',
      businessAffinity: 'TechSolutions',
    },
    {
      id: 'trade-6',
      sacCode: '0901.11.00.00',
      name: 'Café Oro Arábica sin Descafeinar',
      category: 'Agroexportación',
      type: 'EXPORT',
      partnerCountry: 'Estados Unidos / Alemania',
      annualValueUSD: 680000000,
      quantity: 3450000,
      unit: 'Quintales (QQ)',
      unitPriceUSD: 197.10,
      growthPercent: 4.6,
      localOpportunity: 'Digitalización de cooperativas cafetaleras con software de inventario Pos-Code adaptado a pesajes y liquidaciones.',
      businessAffinity: 'Pos-Code',
    },
  ]);

  const filtered = tradeData.filter((item) => {
    const matchesType = filterType === 'ALL' || item.type === filterType;
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sacCode.includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.businessAffinity && item.businessAffinity.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Inteligencia de Comercio Exterior (SAC)</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Análisis de las principales importaciones y exportaciones de Nicaragua clasificadas por Sistema Arancelario Centroamericano (SAC) y oportunidades de sustitución.
          </p>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-navy-900 border border-slate-800 rounded-xl px-3 py-1.5 w-full sm:w-80">
          <Search size={16} className="text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por código SAC, producto o negocio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          {[
            { id: 'ALL', label: 'Todo el Comercio' },
            { id: 'IMPORT', label: 'Top Importaciones' },
            { id: 'EXPORT', label: 'Top Exportaciones' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id as any)}
              className={`rounded-xl px-3 py-1.5 font-semibold transition ${
                filterType === f.id
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Productos Comerciales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <span className="font-mono text-[11px] font-bold text-slate-400 bg-navy-950 px-2 py-0.5 rounded border border-slate-800">
                  SAC: {item.sacCode}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  item.type === 'IMPORT' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {item.type === 'IMPORT' ? 'IMPORTACIÓN' : 'EXPORTACIÓN'}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white mt-2">{item.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">Origen/Destino: <strong className="text-slate-300">{item.partnerCountry}</strong></p>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-navy-950 p-2.5 rounded-xl border border-slate-800/80">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Volumen Anual:</span>
                  <p className="font-mono font-bold text-white mt-0.5">
                    ${(item.annualValueUSD / 1000000).toFixed(1)}M USD
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Crecimiento:</span>
                  <p className={`font-mono font-bold mt-0.5 flex items-center gap-0.5 ${item.growthPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {item.growthPercent >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {item.growthPercent}%
                  </p>
                </div>
              </div>
            </div>

            {/* Oportunidad Local Vinculada */}
            <div className="pt-3 border-t border-slate-800/80 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-amber-400 flex items-center gap-1">
                  <Sparkles size={12} /> Oportunidad Comercial:
                </span>
                {item.businessAffinity && (
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-bold text-[10px] text-emerald-400">
                    Afinidad: {item.businessAffinity}
                  </span>
                )}
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">{item.localOpportunity}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
