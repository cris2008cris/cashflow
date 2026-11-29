import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchExchangeRates, createExchangeRate } from '../api';
import { ExchangeRate } from '../types';
import { Settings, Coins, Plus, Calendar, CheckCircle, Shield } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { exchangeRate, setExchangeRate } = useFinancial();
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [newRate, setNewRate] = useState(exchangeRate.toString());
  const [source, setSource] = useState('Ajuste Manual');
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = () => {
    fetchExchangeRates().then(setRates);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const rateNum = Number(newRate);
    if (!rateNum || rateNum <= 0) return;
    await createExchangeRate({ rate: rateNum, source });
    setExchangeRate(rateNum);
    setStatusMsg(`Tipo de cambio actualizado a C$${rateNum.toFixed(4)} por US$1`);
    loadData();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Configuración Regional del Sistema</h1>
          <p className="text-xs text-slate-400 mt-1">
            Parámetros de Nicaragua: Córdoba (NIO), Dólar (USD), Tipo de Cambio Oficial e histórico de variaciones.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-400 flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Grid: Regional Settings & Exchange Rate Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Formulario Tipo de Cambio */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Coins size={18} className="text-emerald-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Actualizar Tipo de Cambio Oficial
            </h2>
          </div>

          <p className="text-xs text-slate-400">
            Cada cambio crea un registro histórico inmutable para asegurar la trazabilidad de conversiones en transacciones previas.
          </p>

          <form onSubmit={handleUpdateRate} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold mb-1 block">
                Valor del Dólar en Córdobas (C$ por US$1):
              </label>
              <input
                type="number"
                step="0.0001"
                required
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-black text-sm"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 block">Fuente o Justificación:</label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Ej: Banco Central de Nicaragua"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-500 py-2.5 font-bold text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
            >
              Guardar Tipo de Cambio
            </button>
          </form>
        </div>

        {/* Parámetros Regionales Fijos */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
            Parámetros Regionales de Nicaragua
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">País de Operación:</span>
              <span className="font-bold text-white">Nicaragua 🇳🇮</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Moneda Primaria:</span>
              <span className="font-bold text-white">Córdoba nicaragüense (NIO / C$)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Moneda Secundaria:</span>
              <span className="font-bold text-white">Dólar estadounidense (USD / $)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Zona Horaria:</span>
              <span className="font-bold text-white">America/Managua (UTC-6)</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Formato de Fecha:</span>
              <span className="font-bold text-white">DD/MM/YYYY</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Precisión Numérica:</span>
              <span className="font-bold text-emerald-400">Decimal (Sin redondeo flotante IEEE-754)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Historial de Tipos de Cambio */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
          Historial Auditado de Tipos de Cambio
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-2.5 px-3">Fecha y Hora</th>
                <th className="py-2.5 px-3">Par</th>
                <th className="py-2.5 px-3 text-right">Tasa Aplicada</th>
                <th className="py-2.5 px-3">Fuente</th>
                <th className="py-2.5 px-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rates.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 text-slate-300">
                    {new Date(r.date).toLocaleString('es-NI')}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-white">
                    {r.fromCurrency} / {r.toCurrency}
                  </td>
                  <td className="py-2.5 px-3 text-right font-black text-emerald-400">
                    C${r.rate.toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-400">{r.source}</td>
                  <td className="py-2.5 px-3 text-center">
                    {r.isCurrent ? (
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                        Vigente
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[10px]">Histórico</span>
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
