import React, { useEffect, useState } from 'react';
import { useFinancial } from '../../context/FinancialContext';
import { fetchBusinesses } from '../../api';
import { Business } from '../../types';
import {
  Menu,
  Building2,
  PlusCircle,
  Sun,
  Moon,
  Coins,
  Bell,
  ChevronDown,
  Sliders,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currency,
    toggleCurrency,
    exchangeRate,
    selectedBusinessId,
    setSelectedBusinessId,
    theme,
    toggleTheme,
    setIsNewBusinessModalOpen,
    setIsNewTxModalOpen,
    setIsAmountsEditorOpen,
    setIsMobileDrawerOpen,
    setActiveTab,
  } = useFinancial();

  const [businesses, setBusinesses] = useState<Business[]>([]);

  useEffect(() => {
    fetchBusinesses()
      .then((data) => {
        if (Array.isArray(data)) setBusinesses(data);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-navy-950/90 px-2.5 sm:px-6 backdrop-blur-md">
      {/* Left side: Hamburger (Mobile) + Business Switcher + Currency */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex lg:hidden items-center justify-center h-10 w-10 rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white hover:border-emerald-500/50 active:scale-95 transition-all flex-shrink-0"
          aria-label="Abrir Menú de Módulos"
          title="Abrir Menú de Navegación"
        >
          <Menu size={20} />
        </button>

        {/* Business Switcher Dropdown */}
        <div className="relative max-w-[130px] xs:max-w-[170px] sm:max-w-xs md:max-w-sm">
          <select
            value={selectedBusinessId}
            onChange={(e) => setSelectedBusinessId(e.target.value)}
            className="h-10 w-full appearance-none rounded-xl border border-slate-700 bg-slate-900/80 pl-3 pr-8 text-xs font-semibold text-white transition hover:border-emerald-500/50 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="ALL">🏢 Consolidado (Todos)</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                💼 {b.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>

        {/* Currency Switcher Pill */}
        <div className="flex items-center rounded-xl border border-slate-700 bg-slate-900/80 p-0.5 sm:p-1 flex-shrink-0">
          <button
            onClick={toggleCurrency}
            className={`flex items-center gap-1 rounded-lg px-2 sm:px-3 py-1 text-xs font-bold transition-all ${
              currency === 'NIO'
                ? 'bg-emerald-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Cambiar a Córdobas"
          >
            <span className="hidden sm:inline">C$ NIO</span>
            <span className="sm:hidden">C$</span>
          </button>
          <button
            onClick={toggleCurrency}
            className={`flex items-center gap-1 rounded-lg px-2 sm:px-3 py-1 text-xs font-bold transition-all ${
              currency === 'USD'
                ? 'bg-emerald-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Cambiar a Dólares"
          >
            <span className="hidden sm:inline">$ USD</span>
            <span className="sm:hidden">$</span>
          </button>
        </div>

        {/* Tipo de Cambio (Desktop) */}
        <div className="hidden xl:flex items-center gap-1 rounded-lg bg-slate-800/50 px-2.5 py-1 text-[11px] text-slate-400 whitespace-nowrap">
          <Coins size={13} className="text-emerald-400" />
          <span>T.C: 1 USD = C$ {exchangeRate.toFixed(4)}</span>
        </div>
      </div>

      {/* Right side: Actions, Theme & Alerts */}
      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        {/* Botón Editar Montos Reales */}
        <button
          onClick={() => setIsAmountsEditorOpen(true)}
          className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-2.5 sm:px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20 hover:border-cyan-400 whitespace-nowrap shadow-sm shadow-cyan-500/10 active:scale-95"
          title="Editar montos, saldos, sueldos y deudas del sistema"
        >
          <Sliders size={15} className="text-cyan-400" />
          <span className="hidden sm:inline">Editar Montos</span>
        </button>

        {/* Sección: Botón visible "Nuevo negocio" */}
        <button
          onClick={() => setIsNewBusinessModalOpen(true)}
          className="flex items-center gap-1 sm:gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-2.5 sm:px-3 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
          title="Registrar nuevo negocio o emprendimiento"
        >
          <Building2 size={15} />
          <span className="hidden md:inline">Nuevo negocio</span>
        </button>

        {/* Botón Nueva Transacción (Desktop/Tablet) */}
        <button
          onClick={() => setIsNewTxModalOpen(true)}
          className="hidden md:flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20 whitespace-nowrap active:scale-95"
        >
          <PlusCircle size={15} />
          <span>Movimiento</span>
        </button>

        {/* Botón Alertas Asistente */}
        <button
          onClick={() => setActiveTab('assistant')}
          className="relative rounded-xl border border-slate-700 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white active:scale-95"
          title="Alertas Financieras Inteligentes"
        >
          <Bell size={18} />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            3
          </span>
        </button>

        {/* Toggle Modo Oscuro / Claro */}
        <button
          onClick={toggleTheme}
          className="rounded-xl border border-slate-700 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white active:scale-95"
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
