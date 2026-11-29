import React, { useEffect, useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchMoneyDistribution, updateMoneyDistribution, fetchDashboard } from '../api';
import { PieChart, Sliders, CheckCircle2, AlertTriangle, ShieldCheck, DollarSign } from 'lucide-react';

export const MoneyDistributionView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [rule, setRule] = useState({
    reinvestmentPercent: 30.0,
    emergencyFundPercent: 10.0,
    goalSavingsPercent: 60.0,
    debtPayoffPercent: 0.0,
    personalExpensePercent: 0.0,
    educationPercent: 0.0,
    otherPercent: 0.0,
  });

  const [monthlySurplus, setMonthlySurplus] = useState(18500); // Excedente libre
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    Promise.all([fetchMoneyDistribution(), fetchDashboard()]).then(([dist, dash]) => {
      if (dist) {
        setRule({
          reinvestmentPercent: dist.reinvestmentPercent,
          emergencyFundPercent: dist.emergencyFundPercent,
          goalSavingsPercent: dist.goalSavingsPercent,
          debtPayoffPercent: dist.debtPayoffPercent,
          personalExpensePercent: dist.personalExpensePercent,
          educationPercent: dist.educationPercent,
          otherPercent: dist.otherPercent,
        });
      }
      if (dash?.summary?.freeCashFlow) {
        setMonthlySurplus(Math.max(0, dash.summary.freeCashFlow));
      }
      setLoading(false);
    });
  }, []);

  const totalPercent =
    rule.reinvestmentPercent +
    rule.emergencyFundPercent +
    rule.goalSavingsPercent +
    rule.debtPayoffPercent +
    rule.personalExpensePercent +
    rule.educationPercent +
    rule.otherPercent;

  const handleSave = async () => {
    setStatusMsg('');
    if (totalPercent > 100) {
      setStatusMsg(`Error: La suma es ${totalPercent}%, no puede superar el 100%`);
      return;
    }
    const res = await updateMoneyDistribution(rule);
    if (res.error) {
      setStatusMsg(res.error);
    } else {
      setStatusMsg('Estrategia de distribución guardada con éxito.');
    }
  };

  const calculateAmount = (pct: number) => (monthlySurplus * pct) / 100;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Sistema de Distribución del Excedente</h1>
          <p className="text-xs text-slate-400 mt-1">
            Asignación automática del superávit financiero: 30% Reinversión Empresarial, 10% Fondo de Emergencia, 60% Ahorro para Metas.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={totalPercent > 100}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition disabled:opacity-50"
        >
          <CheckCircle2 size={16} />
          <span>Guardar Estrategia</span>
        </button>
      </div>

      {statusMsg && (
        <div className={`rounded-xl p-3 text-xs font-semibold flex items-center gap-2 ${statusMsg.includes('Error') ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
          <ShieldCheck size={16} />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Free Cash Flow Banner */}
      <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-6 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Flujo de Caja Libre Disponible para Distribuir
          </span>
          <p className="mt-1 text-3xl font-black text-white">{formatMoney(monthlySurplus)}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Ingresos menos costos operativos y gastos familiares (Excedente neto disponible)
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-400">Total Asignado:</span>
          <p className={`text-2xl font-black ${totalPercent === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {totalPercent.toFixed(1)}% / 100%
          </p>
        </div>
      </div>

      {/* Distribution Allocation Sliders & Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Reinversión Empresarial (30%) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-white">Reinversión Empresarial</h3>
              <p className="text-xs text-slate-400 mt-0.5">Expansión inventario y marketing</p>
            </div>
            <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-black text-emerald-400">
              {rule.reinvestmentPercent}%
            </span>
          </div>
          <p className="text-2xl font-black text-emerald-400">
            {formatMoney(calculateAmount(rule.reinvestmentPercent))}
          </p>
          <input
            type="range"
            min="0"
            max="100"
            value={rule.reinvestmentPercent}
            onChange={(e) => setRule({ ...rule, reinvestmentPercent: Number(e.target.value) })}
            className="w-full accent-emerald-500 cursor-pointer"
          />
        </div>

        {/* Fondo de Emergencia (10%) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-white">Fondo de Emergencia</h3>
              <p className="text-xs text-slate-400 mt-0.5">Liquidez blindada ante imprevistos</p>
            </div>
            <span className="rounded bg-cyan-500/10 px-2 py-0.5 text-xs font-black text-cyan-400">
              {rule.emergencyFundPercent}%
            </span>
          </div>
          <p className="text-2xl font-black text-cyan-400">
            {formatMoney(calculateAmount(rule.emergencyFundPercent))}
          </p>
          <input
            type="range"
            min="0"
            max="100"
            value={rule.emergencyFundPercent}
            onChange={(e) => setRule({ ...rule, emergencyFundPercent: Number(e.target.value) })}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Ahorro para Metas (60%) */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold text-white">Ahorro para Metas Financieras</h3>
              <p className="text-xs text-slate-400 mt-0.5">Acumulación de capital y patrimonio</p>
            </div>
            <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-xs font-black text-indigo-400">
              {rule.goalSavingsPercent}%
            </span>
          </div>
          <p className="text-2xl font-black text-indigo-400">
            {formatMoney(calculateAmount(rule.goalSavingsPercent))}
          </p>
          <input
            type="range"
            min="0"
            max="100"
            value={rule.goalSavingsPercent}
            onChange={(e) => setRule({ ...rule, goalSavingsPercent: Number(e.target.value) })}
            className="w-full accent-indigo-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
