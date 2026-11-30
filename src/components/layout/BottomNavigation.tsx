import React from 'react';
import { useFinancial } from '../../context/FinancialContext';
import {
  LayoutDashboard,
  Building2,
  Plus,
  Compass,
  Menu,
} from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setIsNewTxModalOpen,
    setIsMobileDrawerOpen,
  } = useFinancial();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-slate-800/90 bg-navy-950/95 backdrop-blur-xl px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.5)]"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6px)' }}
      aria-label="Navegación móvil Android"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {/* Tab 1: Dashboard */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all ${
            activeTab === 'dashboard'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'dashboard' ? 'bg-emerald-500/10' : ''}`}>
            <LayoutDashboard size={20} className={activeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-400'} />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">Inicio</span>
        </button>

        {/* Tab 2: Mis Empresas / Negocios */}
        <button
          onClick={() => setActiveTab('businesses')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all ${
            activeTab === 'businesses'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'businesses' ? 'bg-emerald-500/10' : ''}`}>
            <Building2 size={20} className={activeTab === 'businesses' ? 'text-emerald-400' : 'text-slate-400'} />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">Empresas</span>
        </button>

        {/* Center Floating Action Button: + Registrar Movimiento */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            onClick={() => setIsNewTxModalOpen(true)}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 text-black shadow-lg shadow-emerald-500/40 active:scale-95 transition-transform border-2 border-navy-950"
            title="Registrar nuevo movimiento de caja"
            aria-label="Nuevo Movimiento"
          >
            <Plus size={24} strokeWidth={2.8} />
          </button>
        </div>

        {/* Tab 3: Libertad Financiera */}
        <button
          onClick={() => setActiveTab('financial-freedom')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all ${
            activeTab === 'financial-freedom'
              ? 'text-emerald-400 font-bold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg ${activeTab === 'financial-freedom' ? 'bg-emerald-500/10' : ''}`}>
            <Compass size={20} className={activeTab === 'financial-freedom' ? 'text-emerald-400' : 'text-slate-400'} />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">Libertad</span>
        </button>

        {/* Tab 4: Menú Completo (Drawer) */}
        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl text-slate-400 hover:text-slate-200 transition-all"
        >
          <div className="p-1 rounded-lg hover:bg-slate-800">
            <Menu size={20} className="text-slate-400" />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5">Menú</span>
        </button>
      </div>
    </nav>
  );
};
