import React, { useEffect, useState } from 'react';
import { useFinancial } from '../../context/FinancialContext';
import { fetchBusinesses } from '../../api';
import { Business } from '../../types';
import {
  Building2,
  PlusCircle,
  Sun,
  Moon,
  Coins,
  Bell,
  ArrowRightLeft,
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
    isAmountsEditorOpen,
    setIsAmountsEditorOpen,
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
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-navy-900/90 px-6 backdrop-blur-md">
      {/* Left side: Business Switcher */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <select
            value={selectedBusinessId}
            onChange={(e) => setSelectedBusinessId(e.target.value)}
            className="h-10 appearance-none rounded-xl border border-slate-700 bg-slate-900/80 px-4 pr-10 text-xs font-semibold text-white transition hover:border-emerald-500/50 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">🏢 Consolidado Ejecutivo (Personal + Empresas)</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                💼 {b.name} ({b.industry})
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>

        {/* Currency Switcher Pill */}
        <div className="flex items-center rounded-xl border border-slate-700 bg-slate-900/80 p-1">
          <button
            onClick={toggleCurrency}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-all ${
              currency === 'NIO'
                ? 'bg-emerald-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>C$ NIO</span>
          </button>
          <button
            onClick={toggleCurrency}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-all ${
              currency === 'USD'
                ? 'bg-emerald-500 text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>$ USD</span>
          </button>
        </div>

        <div className="hidden items-center gap-1 rounded-lg bg-slate-800/50 px-2.5 py-1 text-[11px] text-slate-400 lg:flex">
          <Coins size={13} className="text-emerald-400" />
          <span>T.C: 1 USD = C$ {exchangeRate.toFixed(4)}</span>
        </div>
      </div>

      {/* Right side: Actions, Theme & User */}
      <div className="flex items-center gap-3">
        {/* Botón Editar Montos Reales */}
        <button
          onClick={() => setIsAmountsEditorOpen(true)}
          className="flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20 hover:border-cyan-400 whitespace-nowrap shadow-sm shadow-cyan-500/10"
          title="Editar montos, saldos, sueldos y deudas del sistema"
        >
          <Sliders size={14} className="text-cyan-400" />
          <span>Editar Montos</span>
        </button>

        {/* Sección 7: Botón visible "Nuevo negocio" */}
        <button
          onClick={() => setIsNewBusinessModalOpen(true)}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-3 py-1.5 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
        >
          <Building2 size={15} />
          <span>Nuevo negocio</span>
        </button>

        {/* Botón Nueva Transacción */}
        <button
          onClick={() => setIsNewTxModalOpen(true)}
          className="hidden md:flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20 whitespace-nowrap"
        >
          <PlusCircle size={15} />
          <span>Registrar Movimiento</span>
        </button>

        {/* Botón Alertas Asistente */}
        <button
          onClick={() => setActiveTab('assistant')}
          className="relative rounded-xl border border-slate-700 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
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
          className="rounded-xl border border-slate-700 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
