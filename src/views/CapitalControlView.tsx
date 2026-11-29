import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchAccounts, fetchDebts, fetchAssets, fetchProducts, fetchDashboard } from '../api';
import {
  ShieldAlert,
  Wallet,
  Landmark,
  Layers,
  Building2,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  PieChart as PieIcon,
  HelpCircle,
  FileText,
  Sliders,
  Edit3
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export const CapitalControlView: React.FC = () => {
  const { formatMoney, exchangeRate, isAmountsEditorOpen, setIsAmountsEditorOpen, openAmountsEditor } = useFinancial();
  const [loading, setLoading] = useState(true);

  const [accounts, setAccounts] = useState<any[]>([]);
  const [debts, setDebts] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [dashboardSummary, setDashboardSummary] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchAccounts(),
      fetchDebts(),
      fetchAssets(),
      fetchProducts(),
      fetchDashboard(),
    ]).then(([accs, dts, asts, prods, dash]) => {
      setAccounts(accs);
      setDebts(dts);
      setAssets(asts);
      setProducts(prods);
      setDashboardSummary(dash?.summary || null);
      setLoading(false);
    });
  }, [isAmountsEditorOpen]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Auditoria del Centro de Control de Capital...</p>
        </div>
      </div>
    );
  }

  // Cálculos precisos de capital en Córdobas
  let cashPhysicalNIO = 0;
  let bankNIO = 0;
  let foreignCurrencyUSD = 0;
  let emergencyFundNIO = 0;

  accounts.forEach((acc) => {
    const isUsd = acc.currency === 'USD';
    const balNIO = isUsd ? acc.currentBalance * exchangeRate : acc.currentBalance;

    if (acc.type === 'PERSONAL_CASH' || acc.type === 'BUSINESS_CASH') {
      cashPhysicalNIO += balNIO;
    } else if (acc.type === 'EMERGENCY_FUND') {
      emergencyFundNIO += balNIO;
    } else {
      bankNIO += balNIO;
    }

    if (isUsd) {
      foreignCurrencyUSD += acc.currentBalance;
    }
  });

  const foreignCurrencyNIO = foreignCurrencyUSD * exchangeRate;
  const totalLiquidCashNIO = cashPhysicalNIO + bankNIO + emergencyFundNIO;

  // Inventario valorizado
  const totalInventoryCostNIO = products.reduce((sum, p) => {
    const cost = p.currency === 'USD' ? p.purchasePrice * exchangeRate : p.purchasePrice;
    return sum + (cost * (p.stock || 0));
  }, 0);

  // Activos fijos e inmuebles
  let realEstateNIO = 0;
  let productiveAssetsNIO = 0;
  assets.forEach((a) => {
    const valNIO = a.currency === 'USD' ? a.currentEstimatedValue * exchangeRate : a.currentEstimatedValue;
    if (a.category === 'REAL_ESTATE') {
      realEstateNIO += valNIO;
    } else {
      productiveAssetsNIO += valNIO;
    }
  });

  // Deudas totales
  let totalDebtNIO = 0;
  let monthlyDebtObligationsNIO = 0;
  debts.forEach((d) => {
    const dNIO = d.currency === 'USD' ? d.currentBalance * exchangeRate : d.currentBalance;
    const pNIO = d.currency === 'USD' ? d.monthlyPayment * exchangeRate : d.monthlyPayment;
    totalDebtNIO += dNIO;
    monthlyDebtObligationsNIO += pNIO;
  });

  // Compromisos próximos
  const obligations30Days = monthlyDebtObligationsNIO + (dashboardSummary?.personalExpense || 14200);
  const obligations60Days = obligations30Days * 2;
  const obligations90Days = obligations30Days * 3;

  // Capital restringido / comprometido: Fondo de emergencia + Cuotas de deuda de 3 meses
  const restrictedCapitalNIO = emergencyFundNIO + (monthlyDebtObligationsNIO * 3);

  // Capital disponible libre sin comprometer obligaciones
  const freeUsableCapitalNIO = Math.max(0, totalLiquidCashNIO - restrictedCapitalNIO);

  // Patrimonio Bruto y Neto
  const grossWealthNIO = totalLiquidCashNIO + totalInventoryCostNIO + realEstateNIO + productiveAssetsNIO;
  const netWorthNIO = grossWealthNIO - totalDebtNIO;

  // Distribución del Capital para Gráfico
  const capitalChartData = [
    { name: 'Bancos & Billeteras', value: Math.round(bankNIO), color: '#3B82F6' },
    { name: 'Fondo de Emergencia', value: Math.round(emergencyFundNIO), color: '#10B981' },
    { name: 'Efectivo en Cajas', value: Math.round(cashPhysicalNIO), color: '#06B6D4' },
    { name: 'Inventario de Mercaderías', value: Math.round(totalInventoryCostNIO), color: '#F59E0B' },
    { name: 'Bienes Raíces (Terreno)', value: Math.round(realEstateNIO), color: '#8B5CF6' },
    { name: 'Activos de Equipo & TI', value: Math.round(productiveAssetsNIO), color: '#EC4899' },
  ].filter((it) => it.value > 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Centro de Control de Capital</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Auditoría en tiempo real de cada córdoba: localización de activos, disponibilidad libre, obligaciones comprometidas y liquidez proyectada.
          </p>
        </div>

        <button
          onClick={() => setIsAmountsEditorOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 px-4 py-2 text-xs font-bold text-emerald-300 hover:text-white hover:border-emerald-400 transition-all shadow-md self-start sm:self-auto"
        >
          <Sliders className="h-4 w-4 text-emerald-400" />
          <span>✏️ Ajustar Saldos de Capital</span>
        </button>
      </div>

      {/* Franja de 3 Grandes Respuestas Vitales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          onClick={() => openAmountsEditor('accounts')}
          className="cursor-pointer rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 to-navy-900 p-5 shadow-lg hover:border-emerald-500/60 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 size={15} /> Capital Disponible Libre
            </span>
            <Edit3 size={13} className="text-emerald-400 opacity-0 group-hover:opacity-100 transition" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">{formatMoney(freeUsableCapitalNIO)}</p>
          <span className="text-[11px] text-slate-400">Dinero que puedes gastar o invertir sin tocar emergencias ni deudas.</span>
        </div>

        <div
          onClick={() => openAmountsEditor('debts')}
          className="cursor-pointer rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 to-navy-900 p-5 shadow-lg hover:border-amber-500/60 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <AlertTriangle size={15} /> Capital Restringido & Blindado
            </span>
            <Edit3 size={13} className="text-amber-400 opacity-0 group-hover:opacity-100 transition" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">{formatMoney(restrictedCapitalNIO)}</p>
          <span className="text-[11px] text-slate-400">Fondo de Emergencia (C$45k) + 3 meses de cuotas de préstamos.</span>
        </div>

        <div
          onClick={() => openAmountsEditor('accounts')}
          className="cursor-pointer rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/40 to-navy-900 p-5 shadow-lg hover:border-cyan-500/60 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Building2 size={15} /> Patrimonio Neto Total
            </span>
            <Edit3 size={13} className="text-cyan-400 opacity-0 group-hover:opacity-100 transition" />
          </div>
          <p className="mt-2 text-3xl font-black text-white">{formatMoney(netWorthNIO)}</p>
          <span className="text-[11px] text-slate-400">Activos totales ({formatMoney(grossWealthNIO)}) menos pasivos ({formatMoney(totalDebtNIO)}).</span>
        </div>
      </div>

      {/* Las 9 Preguntas Clave del Capital */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <HelpCircle className="text-emerald-400" size={18} />
          <span>Matriz de Diagnóstico de Capital: ¿Dónde está cada córdoba?</span>
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div
            onClick={() => openAmountsEditor('accounts')}
            className="cursor-pointer p-3.5 rounded-xl border border-slate-800 bg-navy-950 hover:border-slate-700 transition group"
          >
            <div className="flex justify-between items-center text-slate-400">
              <span>1. ¿Cuánto dinero líquido poseo?</span>
              <Edit3 size={12} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition" />
            </div>
            <p className="text-lg font-black text-white mt-1">{formatMoney(totalLiquidCashNIO)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Suma de efectivo en caja, bancos y fondos.</p>
          </div>

          <div
            onClick={() => openAmountsEditor('accounts')}
            className="cursor-pointer p-3.5 rounded-xl border border-slate-800 bg-navy-950 hover:border-slate-700 transition group"
          >
            <div className="flex justify-between items-center text-slate-400">
              <span>2. ¿Cuánto está en moneda extranjera (USD)?</span>
              <Edit3 size={12} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition" />
            </div>
            <p className="text-lg font-black text-cyan-400 mt-1">${foreignCurrencyUSD.toLocaleString('es-NI', { minimumFractionDigits: 2 })} USD</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Equivalente a {formatMoney(foreignCurrencyNIO)} al cambio oficial.</p>
          </div>

          <div
            onClick={() => openAmountsEditor('products')}
            className="cursor-pointer p-3.5 rounded-xl border border-slate-800 bg-navy-950 hover:border-slate-700 transition group"
          >
            <div className="flex justify-between items-center text-slate-400">
              <span>3. ¿Cuánto dinero está invertido en inventario?</span>
              <Edit3 size={12} className="opacity-0 group-hover:opacity-100 text-amber-400 transition" />
            </div>
            <p className="text-lg font-black text-amber-400 mt-1">{formatMoney(totalInventoryCostNIO)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Cemento, pinturas y fontanería en ferretería.</p>
          </div>

          <div
            onClick={() => openAmountsEditor('assets')}
            className="cursor-pointer p-3.5 rounded-xl border border-slate-800 bg-navy-950 hover:border-slate-700 transition group"
          >
            <div className="flex justify-between items-center text-slate-400">
              <span>4. ¿Cuánto capital está inmovilizado en bienes raíces?</span>
              <Edit3 size={12} className="opacity-0 group-hover:opacity-100 text-purple-400 transition" />
            </div>
            <p className="text-lg font-black text-purple-400 mt-1">{formatMoney(realEstateNIO)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Terreno residencial Km 14 Carretera a Masaya.</p>
          </div>

          <div
            onClick={() => openAmountsEditor('assets')}
            className="cursor-pointer p-3.5 rounded-xl border border-slate-800 bg-navy-950 hover:border-slate-700 transition group"
          >
            <div className="flex justify-between items-center text-slate-400">
              <span>5. ¿Cuánto está en activos productivos de trabajo?</span>
              <Edit3 size={12} className="opacity-0 group-hover:opacity-100 text-pink-400 transition" />
            </div>
            <p className="text-lg font-black text-pink-400 mt-1">{formatMoney(productiveAssetsNIO)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Motocicleta Honda XR150 y servidores TI.</p>
          </div>

          <div
            onClick={() => openAmountsEditor('debts')}
            className="cursor-pointer p-3.5 rounded-xl border border-slate-800 bg-navy-950 hover:border-slate-700 transition group"
          >
            <div className="flex justify-between items-center text-slate-400">
              <span>6. ¿Cuánto debo en total a los bancos?</span>
              <Edit3 size={12} className="opacity-0 group-hover:opacity-100 text-rose-400 transition" />
            </div>
            <p className="text-lg font-black text-rose-400 mt-1">{formatMoney(totalDebtNIO)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Préstamo BAC Credomatic y Tarjeta Banpro.</p>
          </div>
        </div>
      </div>

      {/* Gráfico de Distribución del Capital y Liquidez Temporal */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Gráfico Donut de Asignación */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PieIcon className="text-emerald-400" size={16} />
            <span>Concentración del Capital Total</span>
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={capitalChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {capitalChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => formatMoney(val)}
                  contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1E293B', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {capitalChartData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}:</span>
                <span className="font-mono font-bold text-white ml-auto">{formatMoney(item.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cobertura de Liquidez a 30, 60 y 90 Días */}
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-emerald-400" size={16} />
            <span>Escudos de Liquidez y Compromisos Próximos</span>
          </h3>

          <div className="space-y-4 text-xs">
            {/* Liquidez Inmediata */}
            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 space-y-2">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Liquidez Inmediata (Hoy)</span>
                <span className="font-mono text-emerald-400 font-bold">{formatMoney(totalLiquidCashNIO)}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
              </div>
              <span className="text-[11px] text-slate-500">Total en bóvedas y cuentas bancarias listo para transferir.</span>
            </div>

            {/* Cobertura a 30 Días */}
            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 space-y-2">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Obligaciones a 30 Días</span>
                <span className="font-mono text-amber-400 font-bold">{formatMoney(obligations30Days)}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${Math.min(100, (obligations30Days / totalLiquidCashNIO) * 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500">
                Cobertura: {(totalLiquidCashNIO / obligations30Days).toFixed(1)}x veces el gasto del mes.
              </span>
            </div>

            {/* Cobertura a 90 Días */}
            <div className="rounded-xl border border-slate-800 bg-navy-950 p-4 space-y-2">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Obligaciones a 90 Días (3 Meses)</span>
                <span className="font-mono text-purple-400 font-bold">{formatMoney(obligations90Days)}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: `${Math.min(100, (obligations90Days / totalLiquidCashNIO) * 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-500">
                Blindaje ante crisis: Tienes liquidez suficiente para operar sin ingresos por {(totalLiquidCashNIO / obligations30Days * 30).toFixed(0)} días.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
