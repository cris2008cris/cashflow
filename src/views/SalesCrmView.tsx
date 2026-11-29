import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Users,
  Target,
  TrendingUp,
  DollarSign,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  Phone,
  Mail,
  Building2,
  Sparkles
} from 'lucide-react';

export type PipelineStage = 'LEAD' | 'CONTACTED' | 'DEMO' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface SalesLead {
  id: string;
  contactName: string;
  businessName: string;
  phone: string;
  email?: string;
  businessAffinity: 'Pos-Code' | 'Microferretería' | 'TechSolutions';
  stage: PipelineStage;
  estimatedValueNIO: number;
  monthlyRecurringUSD?: number;
  probability: number;
  notes: string;
  lastContactDate: string;
}

export const SalesCrmView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [selectedAffinity, setSelectedAffinity] = useState<string>('ALL');

  // Embudo de prospectos reales
  const [leads, setLeads] = useState<SalesLead[]>([
    {
      id: 'lead-1',
      contactName: 'Lic. Marvin Morales',
      businessName: 'Farmacia San Antonio',
      phone: '+505 8899-1234',
      email: 'sanantonio.masaya@gmail.com',
      businessAffinity: 'Pos-Code',
      stage: 'DEMO',
      estimatedValueNIO: 5493.60,
      monthlyRecurringUSD: 15,
      probability: 70,
      notes: 'Interesado en control de vencimientos de medicinas y facturación rápida.',
      lastContactDate: '2025-02-25',
    },
    {
      id: 'lead-2',
      contactName: 'Don Roberto Calero',
      businessName: 'Pulpería El Triunfo',
      phone: '+505 8744-5566',
      businessAffinity: 'Pos-Code',
      stage: 'PROPOSAL',
      estimatedValueNIO: 5493.60,
      monthlyRecurringUSD: 15,
      probability: 60,
      notes: 'Le gustó la demostración en tableta. Espera cobro de remesa para pagar el primer mes.',
      lastContactDate: '2025-02-27',
    },
    {
      id: 'lead-3',
      contactName: 'Ing. Carlos Mendoza',
      businessName: 'Constructora del Norte',
      phone: '+505 8622-3344',
      businessAffinity: 'Microferretería',
      stage: 'NEGOTIATION',
      estimatedValueNIO: 72000,
      probability: 80,
      notes: 'Cotización por 150 bolsas de cemento y tubos PVC con entrega en obra.',
      lastContactDate: '2025-02-28',
    },
    {
      id: 'lead-4',
      contactName: 'Dra. Elena Gutiérrez',
      businessName: 'Colegio Cristiano Masaya',
      phone: '+505 8911-2233',
      businessAffinity: 'TechSolutions',
      stage: 'WON',
      estimatedValueNIO: 18000,
      probability: 100,
      notes: 'Póliza de mantenimiento firmada para 25 computadoras del laboratorio.',
      lastContactDate: '2025-02-26',
    },
  ]);

  // Metas de Clientes Pos-Code SaaS
  const [posCodeTargetClients, setPosCodeTargetClients] = useState<number>(50);
  const conversionRate = 0.20; // 20% de conversión observado de Demostración a Venta
  const leadsRequired = Math.ceil(posCodeTargetClients / conversionRate);

  const stages: Array<{ id: PipelineStage; label: string; color: string }> = [
    { id: 'LEAD', label: 'Prospectos Nuevos', color: '#64748B' },
    { id: 'CONTACTED', label: 'Contactados', color: '#3B82F6' },
    { id: 'DEMO', label: 'Demostración Realizada', color: '#F59E0B' },
    { id: 'PROPOSAL', label: 'Cotización Enviada', color: '#8B5CF6' },
    { id: 'NEGOTIATION', label: 'En Negociación', color: '#EC4899' },
    { id: 'WON', label: 'Clientes Ganados', color: '#10B981' },
  ];

  const filtered = leads.filter(
    (l) => selectedAffinity === 'ALL' || l.businessAffinity === selectedAffinity
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Inteligencia de Ventas & CRM</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Gestión comercial de prospectos, cotizaciones y embudo de conversión para Pos-Code SaaS, Ferretería y Servicios TI.
          </p>
        </div>
      </div>

      {/* Planificador de Metas de Adquisición SaaS (Pos-Code) */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Target className="text-emerald-400" size={18} />
              <span>Calculadora de Adquisición de Clientes Pos-Code SaaS</span>
            </h3>
            <p className="text-xs text-slate-400">
              ¿Cuántos prospectos necesitas contactar según la tasa de conversión del 20% para alcanzar tu meta de MRR?
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[10, 50, 100, 500, 1000].map((num) => (
              <button
                key={num}
                onClick={() => setPosCodeTargetClients(num)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  posCodeTargetClients === num
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : 'bg-navy-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {num} Clientes
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
          <div className="p-4 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-400">Meta de Clientes Activos:</span>
            <p className="text-2xl font-black text-white mt-1">{posCodeTargetClients} Suscriptores</p>
            <span className="text-slate-500">A $15 USD mensuales c/u</span>
          </div>

          <div className="p-4 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-400">Ingreso Recurrente Generado (MRR):</span>
            <p className="text-2xl font-black text-emerald-400 mt-1">
              ${(posCodeTargetClients * 15).toLocaleString()} USD / mes
            </p>
            <span className="text-slate-500">Equivalente a {formatMoney(posCodeTargetClients * 15 * 36.6243)}</span>
          </div>

          <div className="p-4 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-400">Prospectos a Contactar Necesarios:</span>
            <p className="text-2xl font-black text-purple-400 mt-1">{leadsRequired} Negocios</p>
            <span className="text-slate-500">Demostraciones necesarias para cerrar la meta</span>
          </div>
        </div>
      </div>

      {/* Embudo de Ventas (Pipeline Kanban) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-white">Embudo Comercial Activo:</span>
          <div className="flex gap-2">
            {['ALL', 'Pos-Code', 'Microferretería', 'TechSolutions'].map((aff) => (
              <button
                key={aff}
                onClick={() => setSelectedAffinity(aff)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  selectedAffinity === aff
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {aff === 'ALL' ? 'Todos los Negocios' : aff}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lead) => (
            <div key={lead.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-5 space-y-3">
              <div className="flex justify-between items-start">
                <span className="rounded bg-navy-950 px-2 py-0.5 text-[10px] font-bold text-slate-400 border border-slate-800">
                  {lead.businessAffinity}
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  {lead.stage} ({lead.probability}%)
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white">{lead.businessName}</h4>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  Contacto: <strong className="text-slate-200">{lead.contactName}</strong>
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-navy-950 border border-slate-800/80 text-xs">
                <span className="text-slate-500 text-[10px] uppercase font-bold">Valor Potencial:</span>
                <p className="font-mono font-bold text-emerald-400 mt-0.5">
                  {lead.monthlyRecurringUSD ? `$${lead.monthlyRecurringUSD} USD/mes` : formatMoney(lead.estimatedValueNIO)}
                </p>
              </div>

              <p className="text-xs text-slate-300 italic">"{lead.notes}"</p>

              <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><Phone size={12} /> {lead.phone}</span>
                <span>{lead.lastContactDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
