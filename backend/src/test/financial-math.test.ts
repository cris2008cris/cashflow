import { describe, it, expect } from 'vitest';
import { calculateProductFinancials, simulateBusinessPlan, simulateSaaSMetrics, calculateInverseGoal } from '../common/financial-math';

describe('Pruebas Financieras Oficiales - FinEmpire 360', () => {
  it('CASO DE PRUEBA OBLIGATORIO (Sección 27): Producto C$100 costo, C$150 precio, 100 unidades/mes', () => {
    // 100 unidades al mes = 100 / 30 unidades diarias con 30 días de operación
    const dailySales = 100 / 30;
    const result = calculateProductFinancials(
      { purchasePrice: 100 },
      150,
      dailySales,
      30,
      2000 // Gastos fijos
    );

    // Facturación: C$15,000
    expect(result.projectedMonthlyRevenue).toBe(15000);

    // Costo de ventas: C$10,000
    expect(result.projectedMonthlyCOGS).toBe(10000);

    // Utilidad bruta: C$5,000
    expect(result.projectedMonthlyGrossProfit).toBe(5000);

    // Margen bruto: 33.3333% (Ganancia / Precio * 100)
    expect(result.grossMarginPercent).toBeCloseTo(33.3333, 3);

    // Recargo sobre costo: 50% (Ganancia / Costo * 100)
    expect(result.markupPercent).toBe(50);

    // Con gastos fijos de C$2,000:
    // Utilidad operativa: C$3,000
    expect(result.operatingProfit).toBe(3000);

    // Punto de equilibrio: 40 unidades (2000 / (150 - 100) = 40)
    expect(result.breakEvenUnits).toBe(40);

    // Punto de equilibrio en facturación: C$6,000
    expect(result.breakEvenRevenue).toBe(6000);
  });

  it('Simulador SaaS - Pos-Code Posicionamiento y Tiers', () => {
    const saas = simulateSaaSMetrics({
      monthlyFee: 15,
      initialCustomers: 1,
      newCustomersPerMonth: 5,
      churnRatePercent: 3,
      serverCosts: 50,
      adSpend: 100,
      salesCommissions: 50,
      supportCosts: 50,
      paymentFeePercent: 3.5,
      devCosts: 200,
    });

    expect(saas.mrr).toBe(15);
    expect(saas.arr).toBe(180);
    expect(saas.arpu).toBe(15);
    expect(saas.tierProjections.length).toBe(7);
    expect(saas.tierProjections[0].customerCount).toBe(10);
    expect(saas.tierProjections[0].mrr).toBe(150);
  });

  it('Simulador Inverso de Metas - C$750,000 en 90 días con desglose empresarial', () => {
    const goal = calculateInverseGoal({
      targetAmount: 750000,
      currentAmount: 0,
      deadlineDays: 90,
      averageProfitMarginPercent: 35,
      businessSplits: [
        { businessId: '1', name: 'Pos-Code', percentage: 40 },
        { businessId: '2', name: 'Microferretería', percentage: 35 },
        { businessId: '3', name: 'Servicios tecnológicos', percentage: 25 },
      ],
    });

    expect(goal.remainingCapital).toBe(750000);
    expect(goal.businessRequirements[0].targetAmount).toBe(300000); // 40% de 750k
    expect(goal.businessRequirements[1].targetAmount).toBe(262500); // 35% de 750k
    expect(goal.businessRequirements[2].targetAmount).toBe(187500); // 25% de 750k
  });
});
