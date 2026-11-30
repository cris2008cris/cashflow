import React, { useState } from 'react';
import { useFinancial } from '../../context/FinancialContext';
import {
  LayoutDashboard,
  Wallet,
  Building2,
  Package,
  Layers,
  ArrowLeftRight,
  CreditCard,
  Landmark,
  Calculator,
  Briefcase,
  Cloud,
  TrendingUp,
  Target,
  Sparkles,
  BarChart3,
  Search,
  PieChart,
  Bot,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Scale,
  Compass,
  Globe,
  Radar,
  Truck,
  Percent,
  Sliders,
  Dices,
  Clock,
  Users
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useFinancial();
  const [collapsed, setCollapsed] = useState(false);

  const sections: MenuSection[] = [
    {
      title: 'VISIÓN ESTRATÉGICA V3',
      items: [
        { id: 'dashboard', label: 'Dashboard Ejecutivo', icon: LayoutDashboard },
        { id: 'capital-control', label: 'Control de Capital', icon: ShieldCheck, badge: 'V3' },
        { id: 'financial-freedom', label: 'Mi Libertad Financiera', icon: Compass, badge: 'V3' },
      ],
    },
    {
      title: 'CONTABILIDAD & FINANZAS',
      items: [
        { id: 'accounting', label: 'Contabilidad Doble Partida', icon: Scale, badge: 'V3' },
        { id: 'personal', label: 'Finanzas Personales', icon: Wallet },
        { id: 'accounts', label: 'Cuentas Financieras', icon: Landmark },
        { id: 'transactions', label: 'Ingresos y Egresos', icon: ArrowLeftRight },
        { id: 'debts', label: 'Deudas y Pasivos', icon: CreditCard },
        { id: 'assets', label: 'Activos y Patrimonio', icon: Building2 },
      ],
    },
    {
      title: 'OPERACIONES & CLIENTES',
      items: [
        { id: 'businesses', label: 'Mis Empresas', icon: Building2, badge: '3' },
        { id: 'sales-crm', label: 'Pipeline B2B y Clientes', icon: Users, badge: 'V3' },
        { id: 'products', label: 'Productos y Servicios', icon: Package },
        { id: 'inventory', label: 'Inventario', icon: Layers },
        { id: 'supplier-observatory', label: 'Observatorio Proveedores', icon: Truck, badge: 'V3' },
      ],
    },
    {
      title: 'INTELIGENCIA DE MERCADO',
      items: [
        { id: 'nicaragua-observatory', label: 'Observatorio BCN Nicaragua', icon: Globe, badge: 'V3' },
        { id: 'trade-intelligence', label: 'Comercio Exterior y SAC', icon: Briefcase, badge: 'V3' },
        { id: 'opportunity-radar', label: 'Radar de Oportunidades', icon: Radar, badge: 'V3' },
        { id: 'market-research', label: 'Inteligencia Comercial', icon: Search },
      ],
    },
    {
      title: 'SIMULADORES Y MATEMÁTICA',
      items: [
        { id: 'compound-interest', label: 'Interés Compuesto V3', icon: Percent, badge: 'V3' },
        { id: 'capital-optimizer', label: 'Optimizador de Capital', icon: Sliders, badge: 'V3' },
        { id: 'monte-carlo', label: 'Simulador Monte Carlo', icon: Dices, badge: 'V3' },
        { id: 'sim-saas', label: 'Simulador SaaS (Pos-Code)', icon: Cloud },
        { id: 'sim-products', label: 'Simulador de Productos', icon: Calculator, badge: 'PRO' },
        { id: 'sim-business', label: 'Simulador Empresarial', icon: Briefcase },
        { id: 'sim-inverse', label: 'Simulador Inverso', icon: Sparkles },
        { id: 'business-comparator', label: 'Comparador de Negocios', icon: BarChart3 },
      ],
    },
    {
      title: 'ESTRATEGIA & PRODUCTIVIDAD',
      items: [
        { id: 'productivity', label: 'Tiempo y Productividad', icon: Clock, badge: 'V3' },
        { id: 'scenarios', label: 'Escenarios Financieros', icon: TrendingUp },
        { id: 'projections', label: 'Proyecciones', icon: TrendingUp },
        { id: 'goals', label: 'Metas Financieras', icon: Target },
        { id: 'distribution', label: 'Distribución del Dinero', icon: PieChart },
      ],
    },
    {
      title: 'INTELIGENCIA & SISTEMA',
      items: [
        { id: 'assistant', label: 'Asistente Estratégico', icon: Bot, badge: 'Smart' },
        { id: 'reports', label: 'Reportes y Exportación', icon: FileSpreadsheet },
        { id: 'settings', label: 'Configuración', icon: Settings },
      ],
    },
  ];

  return (
    <aside
      className={`hidden lg:flex relative flex-col border-r border-slate-800 bg-navy-900 transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-black font-black text-lg shadow-lg shadow-emerald-500/20">
              F
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-white text-base">FinEmpire</span>
              <span className="ml-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                360 V3
              </span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-black font-black text-lg">
            F
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {sections.map((sec, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {!collapsed && (
              <h3 className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {sec.title}
              </h3>
            )}
            {sec.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    size={18}
                    className={`transition-colors flex-shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {!collapsed && (
                    <span className="flex-1 text-left truncate">{item.label}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.badge === 'V3'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          : item.badge === 'PRO' || item.badge === 'Smart'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* User profile footer */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/60 p-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 font-bold text-emerald-400 border border-emerald-500/30">
            CR
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">Cristhian R.</p>
              <p className="truncate text-[11px] text-emerald-400">Nicaragua (NIO / USD)</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
