import React, { useState } from 'react';
import { useFinancial } from '../../context/FinancialContext';
import {
  X,
  Search,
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
  PieChart,
  Bot,
  FileSpreadsheet,
  Settings,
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
  Users,
  Sun,
  Moon,
  Coins,
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  category: string;
}

const ALL_MODULES: MenuItem[] = [
  // Visión Estratégica V3
  { id: 'dashboard', label: 'Dashboard Ejecutivo', icon: LayoutDashboard, category: 'Visión Estratégica' },
  { id: 'capital-control', label: 'Control de Capital', icon: ShieldCheck, badge: 'V3', category: 'Visión Estratégica' },
  { id: 'financial-freedom', label: 'Mi Libertad Financiera', icon: Compass, badge: 'V3', category: 'Visión Estratégica' },

  // Contabilidad & Finanzas
  { id: 'accounting', label: 'Contabilidad Doble Partida', icon: Scale, badge: 'V3', category: 'Contabilidad & Finanzas' },
  { id: 'personal', label: 'Finanzas Personales', icon: Wallet, category: 'Contabilidad & Finanzas' },
  { id: 'accounts', label: 'Cuentas Financieras', icon: Landmark, category: 'Contabilidad & Finanzas' },
  { id: 'transactions', label: 'Ingresos y Egresos', icon: ArrowLeftRight, category: 'Contabilidad & Finanzas' },
  { id: 'debts', label: 'Deudas y Pasivos', icon: CreditCard, category: 'Contabilidad & Finanzas' },
  { id: 'assets', label: 'Activos y Patrimonio', icon: Building2, category: 'Contabilidad & Finanzas' },

  // Operaciones & Clientes
  { id: 'businesses', label: 'Mis Empresas & Negocios', icon: Building2, badge: '3', category: 'Operaciones & Clientes' },
  { id: 'sales-crm', label: 'Pipeline B2B y Clientes', icon: Users, badge: 'V3', category: 'Operaciones & Clientes' },
  { id: 'products', label: 'Productos y Servicios', icon: Package, category: 'Operaciones & Clientes' },
  { id: 'inventory', label: 'Control de Inventario', icon: Layers, category: 'Operaciones & Clientes' },
  { id: 'supplier-observatory', label: 'Observatorio Proveedores', icon: Truck, badge: 'V3', category: 'Operaciones & Clientes' },

  // Inteligencia de Mercado
  { id: 'nicaragua-observatory', label: 'Observatorio BCN Nicaragua', icon: Globe, badge: 'V3', category: 'Inteligencia de Mercado' },
  { id: 'trade-intelligence', label: 'Comercio Exterior y SAC', icon: Briefcase, badge: 'V3', category: 'Inteligencia de Mercado' },
  { id: 'opportunity-radar', label: 'Radar de Oportunidades', icon: Radar, badge: 'V3', category: 'Inteligencia de Mercado' },
  { id: 'market-research', label: 'Inteligencia Comercial', icon: Search, category: 'Inteligencia de Mercado' },

  // Simuladores y Matemática
  { id: 'compound-interest', label: 'Interés Compuesto V3', icon: Percent, badge: 'V3', category: 'Simuladores y Matemática' },
  { id: 'capital-optimizer', label: 'Optimizador de Capital', icon: Sliders, badge: 'V3', category: 'Simuladores y Matemática' },
  { id: 'monte-carlo', label: 'Simulador Monte Carlo', icon: Dices, badge: 'V3', category: 'Simuladores y Matemática' },
  { id: 'sim-saas', label: 'Simulador SaaS (Pos-Code)', icon: Cloud, category: 'Simuladores y Matemática' },
  { id: 'sim-products', label: 'Simulador de Productos', icon: Calculator, badge: 'PRO', category: 'Simuladores y Matemática' },
  { id: 'sim-business', label: 'Simulador Empresarial', icon: Briefcase, category: 'Simuladores y Matemática' },
  { id: 'sim-inverse', label: 'Simulador Inverso', icon: Sparkles, category: 'Simuladores y Matemática' },
  { id: 'business-comparator', label: 'Comparador de Negocios', icon: BarChart3, category: 'Simuladores y Matemática' },

  // Estrategia & Productividad
  { id: 'productivity', label: 'Tiempo y Productividad', icon: Clock, badge: 'V3', category: 'Estrategia & Productividad' },
  { id: 'scenarios', label: 'Escenarios Financieros', icon: TrendingUp, category: 'Estrategia & Productividad' },
  { id: 'projections', label: 'Proyecciones Financieras', icon: TrendingUp, category: 'Estrategia & Productividad' },
  { id: 'goals', label: 'Metas Financieras', icon: Target, category: 'Estrategia & Productividad' },
  { id: 'distribution', label: 'Distribución del Dinero', icon: PieChart, category: 'Estrategia & Productividad' },

  // Inteligencia & Sistema
  { id: 'assistant', label: 'Asistente Estratégico', icon: Bot, badge: 'Smart', category: 'Inteligencia & Sistema' },
  { id: 'reports', label: 'Reportes y Exportación', icon: FileSpreadsheet, category: 'Inteligencia & Sistema' },
  { id: 'settings', label: 'Configuración', icon: Settings, category: 'Inteligencia & Sistema' },
];

export const MobileDrawer: React.FC = () => {
  const {
    isMobileDrawerOpen,
    setIsMobileDrawerOpen,
    activeTab,
    setActiveTab,
    currency,
    toggleCurrency,
    theme,
    toggleTheme,
    exchangeRate,
    setIsAmountsEditorOpen,
    setIsNewBusinessModalOpen,
  } = useFinancial();

  const [searchQuery, setSearchQuery] = useState('');

  if (!isMobileDrawerOpen) return null;

  const filteredModules = searchQuery.trim()
    ? ALL_MODULES.filter(
        (m) =>
          m.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : ALL_MODULES;

  // Group by category
  const categories = Array.from(new Set(filteredModules.map((m) => m.category)));

  const handleSelectModule = (id: string) => {
    setActiveTab(id);
    setIsMobileDrawerOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden overflow-hidden flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsMobileDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative w-[85vw] max-w-sm bg-navy-950 border-r border-slate-800 h-full flex flex-col z-10 shadow-2xl animate-in slide-in-from-left duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-navy-900/90">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-black font-black text-lg shadow-md shadow-emerald-500/20">
              F
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-white text-base">FinEmpire</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                  360 V3
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Financial Freedom Mobile</p>
            </div>
          </div>
          <button
            onClick={() => setIsMobileDrawerOpen(false)}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 active:scale-95 transition-all"
            aria-label="Cerrar Menú"
          >
            <X size={20} />
          </button>
        </div>

        {/* Quick Actions Bar */}
        <div className="p-3 bg-slate-900/60 border-b border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            {/* Currency selector */}
            <button
              onClick={toggleCurrency}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-slate-700 bg-slate-800/80 text-xs font-bold text-white active:scale-95 transition-all"
            >
              <Coins size={14} className="text-emerald-400" />
              <span>{currency === 'NIO' ? 'C$ NIO' : '$ USD'}</span>
            </button>

            {/* Theme switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 active:scale-95 transition-all"
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Edit amounts modal */}
            <button
              onClick={() => {
                setIsMobileDrawerOpen(false);
                setIsAmountsEditorOpen(true);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-xs font-bold text-cyan-300 active:scale-95 transition-all"
            >
              <Sliders size={14} className="text-cyan-400" />
              <span>Editar Montos</span>
            </button>
          </div>

          <button
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setIsNewBusinessModalOpen(true);
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-black font-bold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
          >
            <Building2 size={15} />
            <span>+ Nuevo Negocio / Empresa</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-slate-800/80">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar entre los 22 módulos..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Modules List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          {categories.map((cat) => (
            <div key={cat} className="space-y-1">
              <h4 className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                {cat}
              </h4>
              <div className="space-y-1">
                {filteredModules
                  .filter((m) => m.category === cat)
                  .map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectModule(item.id)}
                        className={`w-full min-h-[46px] flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition-all active:scale-[0.98] ${
                          isActive
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'text-slate-300 hover:bg-slate-800/60 active:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            size={18}
                            className={`flex-shrink-0 ${
                              isActive ? 'text-emerald-400' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`ml-2 flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.badge === 'V3'
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                : item.badge === 'PRO' || item.badge === 'Smart'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}

          {filteredModules.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-xs">
              No se encontraron módulos con "{searchQuery}"
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-800 bg-navy-900/90 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-slate-800 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400 text-xs">
              CR
            </div>
            <div>
              <p className="font-semibold text-white leading-tight">Cristhian R.</p>
              <p className="text-[10px] text-emerald-400">Nicaragua (NIO/USD)</p>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 text-right">
            <span>T.C: {exchangeRate.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
