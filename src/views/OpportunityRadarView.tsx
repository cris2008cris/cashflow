import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Target,
  Sparkles,
  TrendingUp,
  DollarSign,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Shield,
  Layers,
  MapPin,
  ExternalLink,
  Briefcase
} from 'lucide-react';

export interface BusinessOpportunity {
  id: string;
  name: string;
  sector: string;
  location: string;
  description: string;
  evidence: string;
  source: string;
  estimatedCapitalNIO: number;
  estimatedMarginPercent: number;
  estimatedMonthlyNetProfitNIO: number;
  paybackMonths: number;
  score: number; // 0 a 100
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  risks: string;
  barriers: string;
  nextAction: string;
  affinityBusiness?: string;
}

export const OpportunityRadarView: React.FC = () => {
  const { formatMoney, setActiveTab } = useFinancial();
  const [capitalFilter, setCapitalFilter] = useState<number>(50000);
  const [selectedSector, setSelectedSector] = useState<string>('ALL');

  // Oportunidades documentadas en el mercado nicaragüense con matriz de puntuación
  const [opportunities, setOpportunities] = useState<BusinessOpportunity[]>([
    {
      id: 'opp-1',
      name: 'Distribución Mayorista de Cemento Canal por Lotes de 500 Bolsas',
      sector: 'Construcción / Ferretería',
      location: 'Tipitapa y Carretera Norte, Managua',
      description: 'Compra directa a distribuidora autorizada con flete incluido para abastecer pequeñas ferreterías y proyectos de autoconstrucción.',
      evidence: 'Boom de remesas en Managua impulsando remodelaciones residenciales; precio minorista C$480 vs costo mayorista en lote C$410.',
      source: 'Muestreo de precios ferreterías Managua y Cámara de la Construcción',
      estimatedCapitalNIO: 45000,
      estimatedMarginPercent: 17.0,
      estimatedMonthlyNetProfitNIO: 16500,
      paybackMonths: 3,
      score: 92,
      confidence: 'HIGH',
      risks: 'Sensibilidad a la humedad en época lluviosa; requiere bodega techada y tarimas de madera.',
      barriers: 'Capital de trabajo para compra mínima de 300 bolsas.',
      nextAction: 'Negociar crédito a 15 días con mayorista de Carretera Norte y reservar espacio en ferretería.',
      affinityBusiness: 'Microferretería',
    },
    {
      id: 'opp-2',
      name: 'Módulo de Facturación Electrónica y POS para Farmacias y Pulperías (Pos-Code)',
      sector: 'Software & SaaS',
      location: 'Departamentos: Managua, Masaya y León',
      description: 'Campaña dirigida a 200 pequeños comercios para reemplazar libretas y hojas de cálculo por Pos-Code Cloud a $15/mes.',
      evidence: 'Menos del 15% de pulperías y farmacias de barrio en Masaya y Managua tienen inventario automatizado.',
      source: 'Estudio de campo comercial Pos-Code y DGA',
      estimatedCapitalNIO: 8000,
      estimatedMarginPercent: 88.0,
      estimatedMonthlyNetProfitNIO: 22000,
      paybackMonths: 1,
      score: 95,
      confidence: 'HIGH',
      risks: 'Resistencia inicial al cambio por parte de propietarios tradicionales.',
      barriers: 'Ninguna barrera de capital relevante; requiere labor activa de ventas y demostraciones presenciales.',
      nextAction: 'Programar 10 demostraciones presenciales con folleto y tableta en pulperías del Distrito IV.',
      affinityBusiness: 'Pos-Code',
    },
    {
      id: 'opp-3',
      name: 'Paquetes de Mantenimiento Preventivo de Servidores y Redes para Colegios Privados',
      sector: 'Servicios Profesionales / TI',
      location: 'Carretera a Masaya y Managua',
      description: 'Contratos mensuales de póliza de soporte informático, antivirus centralizado y respaldo en la nube.',
      evidence: 'Inicio de año lectivo; colegios requieren aulas de cómputo operativas y no pueden pagar salario completo de ingeniero TI.',
      source: 'Muestreo colegios privados Managua',
      estimatedCapitalNIO: 5000,
      estimatedMarginPercent: 75.0,
      estimatedMonthlyNetProfitNIO: 18000,
      paybackMonths: 1,
      score: 87,
      confidence: 'MEDIUM',
      risks: 'Retraso en cobro de mensualidades escolares en meses de vacaciones.',
      barriers: 'Requiere reputación técnica y contrato formal de confidencialidad.',
      nextAction: 'Enviar propuesta comercial de póliza de C$4,500/mes a 5 colegios de Carretera a Masaya.',
      affinityBusiness: 'TechSolutions',
    },
    {
      id: 'opp-4',
      name: 'Importación Directa de Rollos de Manguera Negra y Tubería Agrícola para Riego',
      sector: 'Agrocomercio',
      location: 'Valle de Sébaco y Matagalpa',
      description: 'Suministro de mangueras de polietileno de 1/2 y 3/4 pulgada para riego por goteo a productores de hortalizas.',
      evidence: 'Temporada de sequía y verano agrícola; escasez documentada en ferreterías del norte.',
      source: 'Asociación de Productores de Sébaco',
      estimatedCapitalNIO: 85000,
      estimatedMarginPercent: 32.0,
      estimatedMonthlyNetProfitNIO: 28000,
      paybackMonths: 4,
      score: 84,
      confidence: 'MEDIUM',
      risks: 'Volatilidad en precios de resinas plásticas de importación.',
      barriers: 'Capital de compra mínimo de US$2,000 para flete consolidado.',
      nextAction: 'Cotizar con fábrica importadora en zona franca Tipitapa.',
      affinityBusiness: 'Microferretería',
    },
  ]);

  const filtered = opportunities.filter((opp) => {
    const matchesCapital = opp.estimatedCapitalNIO <= capitalFilter;
    const matchesSector = selectedSector === 'ALL' || opp.sector.includes(selectedSector);
    return matchesCapital && matchesSector;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Radar Automático de Oportunidades</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Detección de nichos de mercado en Nicaragua con matriz de puntuación (0 a 100), evidencia fáctica y filtro por capital disponible.
          </p>
        </div>
      </div>

      {/* Filtros de Capital y Sector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-navy-900 border border-slate-800 rounded-2xl p-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-300">Filtrar por Capital Disponible:</span>
          <select
            value={capitalFilter}
            onChange={(e) => setCapitalFilter(Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-navy-950 px-3 py-1.5 font-bold text-emerald-400 focus:outline-none"
          >
            <option value={10000}>Hasta C$10,000</option>
            <option value={25000}>Hasta C$25,000</option>
            <option value={50000}>Hasta C$50,000</option>
            <option value={100000}>Hasta C$100,000</option>
            <option value={500000}>Hasta C$500,000</option>
            <option value={1000000}>Sin Límite (Hasta C$1M)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'Construcción', 'Software', 'Servicios', 'Agrocomercio'].map((sec) => (
            <button
              key={sec}
              onClick={() => setSelectedSector(sec)}
              className={`rounded-xl px-3 py-1.5 font-semibold transition ${
                selectedSector === sec
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {sec === 'ALL' ? 'Todos los Sectores' : sec}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Oportunidades */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filtered.map((opp) => (
          <div key={opp.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <span className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                  <MapPin size={13} className="text-emerald-400" /> {opp.location}
                </span>

                <div className="flex items-center gap-2">
                  {opp.affinityBusiness && (
                    <span className="rounded bg-navy-950 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                      {opp.affinityBusiness}
                    </span>
                  )}
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-black text-emerald-400 border border-emerald-500/30">
                    Puntuación: {opp.score}/100
                  </span>
                </div>
              </div>

              <h3 className="text-base font-bold text-white mt-2">{opp.name}</h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{opp.description}</p>

              {/* Métricas Financieras de la Oportunidad */}
              <div className="mt-4 grid grid-cols-3 gap-2 bg-navy-950 p-3 rounded-xl border border-slate-800/80 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Capital Estimado:</span>
                  <p className="font-mono font-bold text-white mt-0.5">{formatMoney(opp.estimatedCapitalNIO)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Margen Potencial:</span>
                  <p className="font-mono font-bold text-emerald-400 mt-0.5">+{opp.estimatedMarginPercent}%</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Payback:</span>
                  <p className="font-mono font-bold text-cyan-400 mt-0.5">{opp.paybackMonths} Meses</p>
                </div>
              </div>

              {/* Evidencia y Fuentes */}
              <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                <p><strong>Evidencia:</strong> {opp.evidence}</p>
                <p><strong>Riesgos:</strong> {opp.risks}</p>
              </div>
            </div>

            {/* Acción Sugerida y Botón de Conversión a Negocio */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/20 p-2.5 text-xs text-emerald-300 flex items-start gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                <span><strong>Próxima Acción Inmediata:</strong> {opp.nextAction}</span>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setActiveTab('sim-business')}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-navy-950 px-3.5 py-2 text-xs font-bold text-white hover:border-emerald-500 transition"
                >
                  <Briefcase size={14} className="text-emerald-400" />
                  <span>Simular Proyecto de Negocio</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
