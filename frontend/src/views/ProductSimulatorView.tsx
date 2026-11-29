import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { Plus, Trash2, Sliders, Calculator, Sparkles, TrendingUp, DollarSign, Layers } from 'lucide-react';

interface SimulatedItem {
  id: string;
  name: string;
  purchasePrice: number;
  sellingPrice: number;
  dailySales: number;
  operatingDays: number;
  transportCost: number;
  packagingCost: number;
  discount: number;
}

export const ProductSimulatorView: React.FC = () => {
  const { formatMoney } = useFinancial();

  // Datos iniciales de demostración según Sección 9
  const [items, setItems] = useState<SimulatedItem[]>([
    {
      id: '1',
      name: 'Cemento Gris Canal 42.5kg (Ejemplo)',
      purchasePrice: 420,
      sellingPrice: 480,
      dailySales: 10,
      operatingDays: 30,
      transportCost: 10,
      packagingCost: 0,
      discount: 0,
    },
    {
      id: '2',
      name: 'Pintura Látex Blanca Sur 1 Galón (Ejemplo)',
      purchasePrice: 650,
      sellingPrice: 850,
      dailySales: 3,
      operatingDays: 30,
      transportCost: 15,
      packagingCost: 5,
      discount: 0,
    },
    {
      id: '3',
      name: 'Tubo PVC 1/2 pulgada 6m (Ejemplo)',
      purchasePrice: 90,
      sellingPrice: 130,
      dailySales: 8,
      operatingDays: 30,
      transportCost: 2,
      packagingCost: 0,
      discount: 0,
    },
  ]);

  const [activeItemIndex, setActiveItemIndex] = useState<number>(0);

  const calculateRow = (item: SimulatedItem) => {
    const totalUnitCost = item.purchasePrice + item.transportCost + item.packagingCost;
    const netPrice = item.sellingPrice - item.discount;
    const unitGrossProfit = netPrice - totalUnitCost;
    const grossMarginPercent = netPrice > 0 ? (unitGrossProfit / netPrice) * 100 : 0;
    const markupPercent = totalUnitCost > 0 ? (unitGrossProfit / totalUnitCost) * 100 : 0;

    const monthlyUnits = item.dailySales * item.operatingDays;
    const monthlyRevenue = monthlyUnits * netPrice;
    const monthlyCost = monthlyUnits * totalUnitCost;
    const monthlyProfit = monthlyRevenue - monthlyCost;

    const requiredInvestment = monthlyCost; // Inversión mensual en inventario de rotación

    return {
      totalUnitCost,
      netPrice,
      unitGrossProfit,
      grossMarginPercent,
      markupPercent,
      monthlyUnits,
      monthlyRevenue,
      monthlyCost,
      monthlyProfit,
      requiredInvestment,
      dailyProfit: item.dailySales * unitGrossProfit,
      annualRevenue: monthlyRevenue * 12,
      annualProfit: monthlyProfit * 12,
    };
  };

  const handleUpdate = (index: number, field: keyof SimulatedItem, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: Number(value) || 0 };
    setItems(updated);
  };

  const addItem = () => {
    const newItem: SimulatedItem = {
      id: String(Date.now()),
      name: `Nuevo Producto Simulado ${items.length + 1}`,
      purchasePrice: 100,
      sellingPrice: 150,
      dailySales: 5,
      operatingDays: 30,
      transportCost: 5,
      packagingCost: 0,
      discount: 0,
    };
    setItems([...items, newItem]);
    setActiveItemIndex(items.length);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
    setActiveItemIndex(Math.max(0, index - 1));
  };

  // Totales consolidados de la simulación
  const totalMonthlyRevenue = items.reduce((sum, item) => sum + calculateRow(item).monthlyRevenue, 0);
  const totalMonthlyCost = items.reduce((sum, item) => sum + calculateRow(item).monthlyCost, 0);
  const totalMonthlyProfit = items.reduce((sum, item) => sum + calculateRow(item).monthlyProfit, 0);
  const totalInvestmentRequired = items.reduce((sum, item) => sum + calculateRow(item).requiredInvestment, 0);
  const overallGrossMargin = totalMonthlyRevenue > 0 ? (totalMonthlyProfit / totalMonthlyRevenue) * 100 : 0;

  const currentItem = items[activeItemIndex] || items[0];
  const currentCalc = calculateRow(currentItem);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Simulador Interactivo de Productos</h1>
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/20">
              Tiempo Real
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Modifica precios, costos y unidades con sliders para evaluar rentabilidad, margen bruto y rotación sin recargar la página.
          </p>
        </div>

        <button
          onClick={addItem}
          className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
        >
          <Plus size={16} />
          <span>Agregar Producto a Simular</span>
        </button>
      </div>

      {/* Summary Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Facturación Proyectada</span>
          <div className="my-1">
            <p className="text-lg font-black text-white truncate">{formatMoney(totalMonthlyRevenue)}</p>
            <span className="text-[10px] text-slate-400 font-medium">por mes</span>
          </div>
          <span className="text-[10px] text-slate-400 truncate">{formatMoney(totalMonthlyRevenue * 12)}/año</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Costos de Ventas (COGS)</span>
          <div className="my-1">
            <p className="text-lg font-black text-rose-400 truncate">{formatMoney(totalMonthlyCost)}</p>
            <span className="text-[10px] text-slate-400 font-medium">por mes</span>
          </div>
          <span className="text-[10px] text-slate-400">Reposición de stock</span>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-navy-900 to-navy-900 p-4 shadow-xl glow-emerald flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Ganancia Bruta Total</span>
          <div className="my-1">
            <p className="text-xl font-black text-emerald-400 truncate">{formatMoney(totalMonthlyProfit)}</p>
            <span className="text-[10px] text-emerald-300 font-medium">por mes</span>
          </div>
          <span className="text-[10px] text-emerald-300 font-semibold truncate">{formatMoney(totalMonthlyProfit * 12)}/año</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Margen Bruto Ponderado</span>
          <div className="my-1">
            <p className="text-xl font-black text-cyan-400">{overallGrossMargin.toFixed(2)}%</p>
            <span className="text-[10px] text-slate-400 font-medium">Sobre ventas netas</span>
          </div>
          <span className="text-[10px] text-slate-400">Markup: {totalMonthlyCost > 0 ? ((totalMonthlyProfit / totalMonthlyCost) * 100).toFixed(1) : 0}%</span>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4 col-span-2 sm:col-span-1 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inversión Requerida</span>
          <div className="my-1">
            <p className="text-lg font-black text-amber-400 truncate">{formatMoney(totalInvestmentRequired)}</p>
            <span className="text-[10px] text-slate-400 font-medium">Capital circulante</span>
          </div>
          <span className="text-[10px] text-slate-400">Inventario de rotación</span>
        </div>
      </div>

      {/* Interactive Controls & Sliders for Selected Product */}
      <div className="rounded-2xl border border-emerald-500/20 bg-navy-900 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400 border border-emerald-500/20">
              <Sliders size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Panel de Control Táctico: {currentItem.name}
              </h2>
              <p className="text-xs text-slate-400">Ajusta los sliders y observa el impacto instantáneo en márgenes y flujo</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 sm:mt-0">
            <span className="text-xs text-slate-400">Seleccionar producto:</span>
            <select
              value={activeItemIndex}
              onChange={(e) => setActiveItemIndex(Number(e.target.value))}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
            >
              {items.map((it, idx) => (
                <option key={it.id} value={idx}>
                  {it.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Precio de Compra Slider */}
          <div className="space-y-2 rounded-xl bg-slate-900/60 p-4 border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-semibold">Costo de Compra:</span>
              <span className="text-white font-bold">{formatMoney(currentItem.purchasePrice)}</span>
            </div>
            <input
              type="range"
              min="1"
              max="2000"
              step="5"
              value={currentItem.purchasePrice}
              onChange={(e) => handleUpdate(activeItemIndex, 'purchasePrice', e.target.value)}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{formatMoney(1)}</span>
              <span>{formatMoney(2000)}</span>
            </div>
          </div>

          {/* Precio de Venta Slider */}
          <div className="space-y-2 rounded-xl bg-slate-900/60 p-4 border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-semibold">Precio de Venta:</span>
              <span className="text-emerald-400 font-bold">{formatMoney(currentItem.sellingPrice)}</span>
            </div>
            <input
              type="range"
              min="1"
              max="3000"
              step="5"
              value={currentItem.sellingPrice}
              onChange={(e) => handleUpdate(activeItemIndex, 'sellingPrice', e.target.value)}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{formatMoney(1)}</span>
              <span>{formatMoney(3000)}</span>
            </div>
          </div>

          {/* Ventas Diarias Slider */}
          <div className="space-y-2 rounded-xl bg-slate-900/60 p-4 border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-semibold">Ventas por Día:</span>
              <span className="text-cyan-400 font-bold">{currentItem.dailySales} unidades</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={currentItem.dailySales}
              onChange={(e) => handleUpdate(activeItemIndex, 'dailySales', e.target.value)}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 u/día</span>
              <span>100 u/día</span>
            </div>
          </div>

          {/* Flete y Logística Slider */}
          <div className="space-y-2 rounded-xl bg-slate-900/60 p-4 border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-semibold">Flete / Unidad:</span>
              <span className="text-amber-400 font-bold">{formatMoney(currentItem.transportCost)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="1"
              value={currentItem.transportCost}
              onChange={(e) => handleUpdate(activeItemIndex, 'transportCost', e.target.value)}
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{formatMoney(0)}</span>
              <span>{formatMoney(200)}</span>
            </div>
          </div>
        </div>

        {/* Live Calculation Output for Selected Item */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-4 border-t border-slate-800/80">
          <div className="rounded-lg bg-slate-800/40 p-2.5">
            <span className="text-[10px] text-slate-400 uppercase">Ganancia Unitaria</span>
            <p className="text-sm font-black text-emerald-400 mt-0.5">{formatMoney(currentCalc.unitGrossProfit)}</p>
          </div>
          <div className="rounded-lg bg-slate-800/40 p-2.5">
            <span className="text-[10px] text-slate-400 uppercase">Margen Bruto</span>
            <p className="text-sm font-black text-cyan-400 mt-0.5">{currentCalc.grossMarginPercent.toFixed(2)}%</p>
          </div>
          <div className="rounded-lg bg-slate-800/40 p-2.5">
            <span className="text-[10px] text-slate-400 uppercase">Recargo Markup</span>
            <p className="text-sm font-black text-indigo-400 mt-0.5">{currentCalc.markupPercent.toFixed(2)}%</p>
          </div>
          <div className="rounded-lg bg-slate-800/40 p-2.5">
            <span className="text-[10px] text-slate-400 uppercase">Ganancia Diaria</span>
            <p className="text-sm font-black text-emerald-400 mt-0.5">{formatMoney(currentCalc.dailyProfit)}</p>
          </div>
          <div className="rounded-lg bg-slate-800/40 p-2.5">
            <span className="text-[10px] text-slate-400 uppercase">Ganancia Mensual</span>
            <p className="text-sm font-black text-emerald-400 mt-0.5">{formatMoney(currentCalc.monthlyProfit)}</p>
          </div>
          <div className="rounded-lg bg-slate-800/40 p-2.5">
            <span className="text-[10px] text-slate-400 uppercase">Proyección Anual</span>
            <p className="text-sm font-black text-amber-400 mt-0.5">{formatMoney(currentCalc.annualProfit)}</p>
          </div>
        </div>
      </div>

      {/* Main Interactive Table (Section 9 Requirement) */}
      <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Tabla Comparativa de Productos Simulados
            </h2>
            <p className="text-xs text-slate-400">
              Datos editables en línea. Cálculos matemáticos garantizados con precisión decimal sin redondeo erróneo.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-3 px-3">Producto</th>
                <th className="py-3 px-3 text-right">Costo Unit.</th>
                <th className="py-3 px-3 text-right">Precio Venta</th>
                <th className="py-3 px-3 text-center">U/Día</th>
                <th className="py-3 px-3 text-center">U/Mes</th>
                <th className="py-3 px-3 text-right">Facturación</th>
                <th className="py-3 px-3 text-right">Costo Total</th>
                <th className="py-3 px-3 text-right">Ganancia Mes</th>
                <th className="py-3 px-3 text-right">Margen %</th>
                <th className="py-3 px-3 text-right">Markup %</th>
                <th className="py-3 px-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {items.map((item, idx) => {
                const calc = calculateRow(item);
                const isSelected = idx === activeItemIndex;
                return (
                  <tr
                    key={item.id}
                    onClick={() => setActiveItemIndex(idx)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-emerald-500/10 border-l-2 border-emerald-500' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdate(idx, 'name', e.target.value)}
                        className="bg-transparent font-bold text-white border-b border-transparent hover:border-slate-700 focus:border-emerald-500 focus:outline-none w-48"
                      />
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-300">
                      {formatMoney(calc.totalUnitCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white">
                      {formatMoney(calc.netPrice)}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-cyan-400">
                      {item.dailySales}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-300">
                      {calc.monthlyUnits}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-white">
                      {formatMoney(calc.monthlyRevenue)}
                    </td>
                    <td className="py-3 px-3 text-right text-rose-400">
                      {formatMoney(calc.monthlyCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-black text-emerald-400">
                      {formatMoney(calc.monthlyProfit)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-cyan-400">
                      {calc.grossMarginPercent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-indigo-400">
                      {calc.markupPercent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(idx);
                        }}
                        className="text-slate-500 hover:text-rose-400 transition"
                        title="Eliminar fila"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
