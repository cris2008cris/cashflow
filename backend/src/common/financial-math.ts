import { Decimal } from 'decimal.js';
import { toDecimal, roundMoney, roundPercent } from './decimal-utils';

/**
 * Rentabilidad de Producto y Margen vs Markup
 */
export interface ProductCostBreakdown {
  purchasePrice: number;
  transportCost?: number;
  importTax?: number;
  storageCost?: number;
  packagingCost?: number;
  commissionCost?: number;
  otherCosts?: number;
  discount?: number;
}

export interface ProductCalculationResult {
  totalUnitCost: number;
  netSellingPrice: number;
  unitGrossProfit: number;
  grossMarginPercent: number; // Ganancia / Precio Venta * 100
  markupPercent: number;      // Ganancia / Costo * 100
  dailyUnits: number;
  monthlyUnits: number;
  projectedMonthlyRevenue: number;
  projectedMonthlyCOGS: number;
  projectedMonthlyGrossProfit: number;
  unitContributionMargin: number;
  fixedCosts?: number;
  operatingProfit?: number;
  breakEvenUnits?: number;
  breakEvenRevenue?: number;
}

export function calculateProductFinancials(
  costs: ProductCostBreakdown,
  sellingPrice: number,
  dailySales = 1,
  operatingDays = 30,
  fixedCosts = 0
): ProductCalculationResult {
  const purchase = toDecimal(costs.purchasePrice);
  const transport = toDecimal(costs.transportCost || 0);
  const importTax = toDecimal(costs.importTax || 0);
  const storage = toDecimal(costs.storageCost || 0);
  const packaging = toDecimal(costs.packagingCost || 0);
  const commission = toDecimal(costs.commissionCost || 0);
  const other = toDecimal(costs.otherCosts || 0);
  const discount = toDecimal(costs.discount || 0);

  // Costo total unitario
  const totalUnitCost = purchase
    .plus(transport)
    .plus(importTax)
    .plus(storage)
    .plus(packaging)
    .plus(commission)
    .plus(other);

  // Precio neto de venta
  const netSellingPrice = toDecimal(sellingPrice).minus(discount);

  // Ganancia bruta unitaria
  const unitGrossProfit = netSellingPrice.minus(totalUnitCost);

  // Margen bruto = (Ganancia / Precio neto) * 100
  let grossMarginPercent = new Decimal(0);
  if (!netSellingPrice.isZero()) {
    grossMarginPercent = unitGrossProfit.dividedBy(netSellingPrice).times(100);
  }

  // Recargo sobre costo (Markup) = (Ganancia / Costo unitario) * 100
  let markupPercent = new Decimal(0);
  if (!totalUnitCost.isZero()) {
    markupPercent = unitGrossProfit.dividedBy(totalUnitCost).times(100);
  }

  const dUnits = toDecimal(dailySales);
  const monthlyUnits = dUnits.times(operatingDays);
  const projectedMonthlyRevenue = monthlyUnits.times(netSellingPrice);
  const projectedMonthlyCOGS = monthlyUnits.times(totalUnitCost);
  const projectedMonthlyGrossProfit = projectedMonthlyRevenue.minus(projectedMonthlyCOGS);

  // Margen de contribución unitario
  const unitContributionMargin = unitGrossProfit;

  // Punto de equilibrio
  let breakEvenUnits = new Decimal(0);
  let breakEvenRevenue = new Decimal(0);
  const fCosts = toDecimal(fixedCosts);

  if (unitContributionMargin.greaterThan(0)) {
    breakEvenUnits = fCosts.dividedBy(unitContributionMargin).ceil();
    breakEvenRevenue = breakEvenUnits.times(netSellingPrice);
  }

  const operatingProfit = projectedMonthlyGrossProfit.minus(fCosts);

  return {
    totalUnitCost: roundMoney(totalUnitCost, 4),
    netSellingPrice: roundMoney(netSellingPrice, 2),
    unitGrossProfit: roundMoney(unitGrossProfit, 4),
    grossMarginPercent: roundPercent(grossMarginPercent, 4),
    markupPercent: roundPercent(markupPercent, 4),
    dailyUnits: dUnits.toNumber(),
    monthlyUnits: monthlyUnits.toNumber(),
    projectedMonthlyRevenue: roundMoney(projectedMonthlyRevenue, 2),
    projectedMonthlyCOGS: roundMoney(projectedMonthlyCOGS, 2),
    projectedMonthlyGrossProfit: roundMoney(projectedMonthlyGrossProfit, 2),
    unitContributionMargin: roundMoney(unitContributionMargin, 4),
    fixedCosts: roundMoney(fCosts, 2),
    operatingProfit: roundMoney(operatingProfit, 2),
    breakEvenUnits: breakEvenUnits.toNumber(),
    breakEvenRevenue: roundMoney(breakEvenRevenue, 2),
  };
}

/**
 * Simulador de Negocios: Inversión, Flujo de Efectivo, Payback, VPN y TIR
 */
export interface BusinessSimulationInput {
  initialCapital: number;
  equipmentInvestment: number;
  inventoryInvestment: number;
  rent: number;
  deposit: number;
  salaries: number;
  electricity: number;
  water: number;
  internet: number;
  advertising: number;
  transport: number;
  licenses: number;
  maintenance: number;
  adminExpenses: number;
  otherExpenses: number;
  expectedMonthlySales: number;
  costOfGoodsSold: number;
  operatingDays?: number;
  monthlyGrowth?: number; // % monthly growth in revenue
  inflationRate?: number; // % annual inflation
  discountRate?: number; // % annual discount rate for NPV
  analysisMonths?: number;
}

export interface MonthlyCashFlow {
  month: number;
  revenue: number;
  variableCosts: number;
  fixedCosts: number;
  netCashFlow: number;
  cumulativeCashFlow: number;
}

export interface BusinessSimulationResult {
  totalInitialInvestment: number;
  totalMonthlyFixedCosts: number;
  monthlyGrossProfit: number;
  monthlyOperatingProfit: number;
  monthlyNetCashFlow: number;
  breakEvenMonthlyRevenue: number;
  breakEvenDailyRevenue: number;
  paybackMonths: number | null;
  npv: number;
  irrPercent: number | null;
  runwayMonths: number | null;
  isViable: boolean;
  monthlyCashFlows: MonthlyCashFlow[];
}

export function simulateBusinessPlan(input: BusinessSimulationInput): BusinessSimulationResult {
  const equipment = toDecimal(input.equipmentInvestment);
  const inventory = toDecimal(input.inventoryInvestment);
  const deposit = toDecimal(input.deposit);
  const licenses = toDecimal(input.licenses);

  // Inversión Inicial Directa
  const directInvestment = equipment.plus(inventory).plus(deposit).plus(licenses);

  // Costos Fijos Mensuales
  const fixedCosts = toDecimal(input.rent)
    .plus(input.salaries)
    .plus(input.electricity)
    .plus(input.water)
    .plus(input.internet)
    .plus(input.advertising)
    .plus(input.transport)
    .plus(input.maintenance)
    .plus(input.adminExpenses)
    .plus(input.otherExpenses);

  // Capital de trabajo inicial recomendado: 2 meses de costos fijos
  const recommendedWorkingCapital = fixedCosts.times(2);
  const totalInitialInvestment = directInvestment.plus(recommendedWorkingCapital);

  const baseSales = toDecimal(input.expectedMonthlySales);
  const baseCOGS = toDecimal(input.costOfGoodsSold);
  const monthlyGrossProfit = baseSales.minus(baseCOGS);
  const monthlyOperatingProfit = monthlyGrossProfit.minus(fixedCosts);
  const monthlyNetCashFlow = monthlyOperatingProfit; // simplified cash flow before tax/amortization

  // Margen de contribución %
  let contributionMarginPercent = new Decimal(0);
  if (baseSales.greaterThan(0)) {
    contributionMarginPercent = monthlyGrossProfit.dividedBy(baseSales);
  }

  // Punto de equilibrio en facturación mensual
  let breakEvenMonthlyRevenue = new Decimal(0);
  if (contributionMarginPercent.greaterThan(0)) {
    breakEvenMonthlyRevenue = fixedCosts.dividedBy(contributionMarginPercent);
  }
  const opDays = input.operatingDays || 30;
  const breakEvenDailyRevenue = breakEvenMonthlyRevenue.dividedBy(opDays);

  // Flujos proyectados mes a mes
  const months = input.analysisMonths || 12;
  const growthRate = toDecimal(input.monthlyGrowth || 0).dividedBy(100);
  const discountRateAnnual = toDecimal(input.discountRate || 12).dividedBy(100);
  const monthlyDiscountRate = discountRateAnnual.dividedBy(12);

  const monthlyCashFlows: MonthlyCashFlow[] = [];
  let cumulative = directInvestment.negated(); // Inicia con salida de la inversión inicial
  let paybackMonth: number | null = null;
  const cashFlowStream: number[] = [directInvestment.negated().toNumber()];

  let currentSales = baseSales;
  let currentCOGS = baseCOGS;

  for (let m = 1; m <= months; m++) {
    if (m > 1) {
      currentSales = currentSales.times(new Decimal(1).plus(growthRate));
      currentCOGS = currentCOGS.times(new Decimal(1).plus(growthRate));
    }
    const currentGross = currentSales.minus(currentCOGS);
    const netFlow = currentGross.minus(fixedCosts);
    cumulative = cumulative.plus(netFlow);
    cashFlowStream.push(netFlow.toNumber());

    if (paybackMonth === null && cumulative.greaterThanOrEqualTo(0)) {
      paybackMonth = m;
    }

    monthlyCashFlows.push({
      month: m,
      revenue: roundMoney(currentSales, 2),
      variableCosts: roundMoney(currentCOGS, 2),
      fixedCosts: roundMoney(fixedCosts, 2),
      netCashFlow: roundMoney(netFlow, 2),
      cumulativeCashFlow: roundMoney(cumulative, 2),
    });
  }

  // VPN Calculation
  let npvDecimal = directInvestment.negated();
  for (let m = 1; m <= months; m++) {
    const flow = toDecimal(monthlyCashFlows[m - 1].netCashFlow);
    const discountFactor = new Decimal(1).plus(monthlyDiscountRate).pow(m);
    npvDecimal = npvDecimal.plus(flow.dividedBy(discountFactor));
  }

  // TIR (IRR) Calculation using Newton-Raphson
  const irrMonthly = calculateIRR(cashFlowStream);
  const irrAnnual = irrMonthly !== null ? (Math.pow(1 + irrMonthly, 12) - 1) * 100 : null;

  // Runway / Supervivencia
  let runwayMonths: number | null = null;
  const initialCap = toDecimal(input.initialCapital);
  if (monthlyNetCashFlow.isNegative()) {
    const burnRate = monthlyNetCashFlow.abs();
    runwayMonths = burnRate.greaterThan(0) ? initialCap.dividedBy(burnRate).toNumber() : 0;
  }

  return {
    totalInitialInvestment: roundMoney(totalInitialInvestment, 2),
    totalMonthlyFixedCosts: roundMoney(fixedCosts, 2),
    monthlyGrossProfit: roundMoney(monthlyGrossProfit, 2),
    monthlyOperatingProfit: roundMoney(monthlyOperatingProfit, 2),
    monthlyNetCashFlow: roundMoney(monthlyNetCashFlow, 2),
    breakEvenMonthlyRevenue: roundMoney(breakEvenMonthlyRevenue, 2),
    breakEvenDailyRevenue: roundMoney(breakEvenDailyRevenue, 2),
    paybackMonths: paybackMonth,
    npv: roundMoney(npvDecimal, 2),
    irrPercent: irrAnnual !== null ? roundPercent(irrAnnual, 2) : null,
    runwayMonths: runwayMonths !== null ? roundMoney(runwayMonths, 1) : null,
    isViable: npvDecimal.greaterThan(0) && (paybackMonth !== null),
    monthlyCashFlows,
  };
}

/**
 * Newton-Raphson solver for IRR
 */
function calculateIRR(cfs: number[]): number | null {
  const maxIter = 1000;
  const eps = 1e-7;
  let rate = 0.1; // initial guess 10% monthly

  for (let i = 0; i < maxIter; i++) {
    let npv = 0;
    let dNpv = 0;
    for (let t = 0; t < cfs.length; t++) {
      const denom = Math.pow(1 + rate, t);
      npv += cfs[t] / denom;
      if (t > 0) {
        dNpv -= (t * cfs[t]) / Math.pow(1 + rate, t + 1);
      }
    }
    if (Math.abs(npv) < eps) return rate;
    if (Math.abs(dNpv) < 1e-12) return null;
    const newRate = rate - npv / dNpv;
    if (isNaN(newRate) || !isFinite(newRate)) return null;
    rate = newRate;
  }
  return null;
}

/**
 * Simulador Especializado SaaS (Pos-Code)
 */
export interface SaaSSimulationInput {
  monthlyFee: number;
  initialCustomers: number;
  newCustomersPerMonth: number;
  churnRatePercent: number;
  serverCosts: number;
  adSpend: number;
  salesCommissions: number;
  supportCosts: number;
  paymentFeePercent: number;
  devCosts: number;
}

export interface SaaSTierProjection {
  customerCount: number;
  mrr: number;
  arr: number;
  estimatedNetProfit: number;
  marginPercent: number;
}

export interface SaaSSimulationResult {
  mrr: number;
  arr: number;
  arpu: number;
  cac: number;
  ltv: number;
  ltvToCacRatio: number;
  churnRatePercent: number;
  monthlyRevenue: number;
  monthlyTotalCosts: number;
  monthlyNetProfit: number;
  breakEvenCustomers: number;
  tierProjections: SaaSTierProjection[];
}

export function simulateSaaSMetrics(input: SaaSSimulationInput): SaaSSimulationResult {
  const fee = toDecimal(input.monthlyFee);
  const activeCustomers = toDecimal(input.initialCustomers);
  const mrr = activeCustomers.times(fee);
  const arr = mrr.times(12);
  const arpu = fee;

  const newCust = toDecimal(input.newCustomersPerMonth);
  const acquisitionSpend = toDecimal(input.adSpend).plus(toDecimal(input.salesCommissions));
  const cac = newCust.greaterThan(0) ? acquisitionSpend.dividedBy(newCust) : new Decimal(0);

  const churnDecimal = toDecimal(input.churnRatePercent).dividedBy(100);
  // Gross margin assumed around (1 - paymentFeePercent/100)
  const grossMarginRatio = new Decimal(1).minus(toDecimal(input.paymentFeePercent).dividedBy(100));
  const ltv = churnDecimal.greaterThan(0)
    ? arpu.times(grossMarginRatio).dividedBy(churnDecimal)
    : new Decimal(0);
  const ltvToCacRatio = cac.greaterThan(0) ? ltv.dividedBy(cac) : new Decimal(0);

  // Monthly operating costs
  const paymentFees = mrr.times(toDecimal(input.paymentFeePercent).dividedBy(100));
  const fixedTechCosts = toDecimal(input.serverCosts)
    .plus(input.supportCosts)
    .plus(input.devCosts)
    .plus(acquisitionSpend);
  const monthlyTotalCosts = fixedTechCosts.plus(paymentFees);
  const monthlyNetProfit = mrr.minus(monthlyTotalCosts);

  // Break-even customer count: FixedCosts / (Price * (1 - paymentFeePercent) - variableUnitCost)
  const netContributionPerUser = fee.times(grossMarginRatio);
  const breakEvenCustomers = netContributionPerUser.greaterThan(0)
    ? fixedTechCosts.dividedBy(netContributionPerUser).ceil().toNumber()
    : 0;

  // Tier projections: 10, 50, 100, 500, 1000, 5000, 10000 customers
  const tiers = [10, 50, 100, 500, 1000, 5000, 10000];
  const tierProjections: SaaSTierProjection[] = tiers.map((count) => {
    const tierMRR = fee.times(count);
    const tierARR = tierMRR.times(12);
    const tierPaymentFees = tierMRR.times(toDecimal(input.paymentFeePercent).dividedBy(100));
    // Support and server costs scale logarithmically/sub-linearly
    const scaledServer = toDecimal(input.serverCosts).times(Math.pow(count / Math.max(1, input.initialCustomers), 0.6));
    const scaledSupport = toDecimal(input.supportCosts).times(Math.pow(count / Math.max(1, input.initialCustomers), 0.7));
    const tierCosts = fixedTechCosts
      .minus(input.serverCosts)
      .minus(input.supportCosts)
      .plus(scaledServer)
      .plus(scaledSupport)
      .plus(tierPaymentFees);
    const tierProfit = tierMRR.minus(tierCosts);
    const margin = tierMRR.greaterThan(0) ? tierProfit.dividedBy(tierMRR).times(100) : new Decimal(0);

    return {
      customerCount: count,
      mrr: roundMoney(tierMRR, 2),
      arr: roundMoney(tierARR, 2),
      estimatedNetProfit: roundMoney(tierProfit, 2),
      marginPercent: roundPercent(margin, 2),
    };
  });

  return {
    mrr: roundMoney(mrr, 2),
    arr: roundMoney(arr, 2),
    arpu: roundMoney(arpu, 2),
    cac: roundMoney(cac, 2),
    ltv: roundMoney(ltv, 2),
    ltvToCacRatio: roundMoney(ltvToCacRatio, 2),
    churnRatePercent: roundPercent(input.churnRatePercent, 2),
    monthlyRevenue: roundMoney(mrr, 2),
    monthlyTotalCosts: roundMoney(monthlyTotalCosts, 2),
    monthlyNetProfit: roundMoney(monthlyNetProfit, 2),
    breakEvenCustomers,
    tierProjections,
  };
}

/**
 * Módulo de Deudas: Amortización Francesa, Bola de Nieve y Avalancha
 */
export interface DebtInput {
  id: string;
  creditor: string;
  originalAmount: number;
  currentBalance: number;
  interestRateAnnual: number;
  monthlyPayment: number;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

export function generateAmortizationSchedule(
  balance: number,
  annualRatePercent: number,
  monthlyPayment: number,
  maxMonths = 360
): {
  schedule: AmortizationRow[];
  totalInterest: number;
  totalPaid: number;
  hasNegativeAmortization: boolean;
} {
  const monthlyRate = toDecimal(annualRatePercent).dividedBy(100).dividedBy(12);
  let curBal = toDecimal(balance);
  const payment = toDecimal(monthlyPayment);

  const schedule: AmortizationRow[] = [];
  let totalInterest = new Decimal(0);
  let totalPaid = new Decimal(0);
  let hasNegativeAmortization = false;

  for (let m = 1; m <= maxMonths; m++) {
    if (curBal.lessThanOrEqualTo(0.01)) break;

    const interest = curBal.times(monthlyRate);
    totalInterest = totalInterest.plus(interest);

    if (payment.lessThanOrEqualTo(interest)) {
      hasNegativeAmortization = true;
    }

    let actualPayment = payment;
    let principal = payment.minus(interest);

    if (curBal.plus(interest).lessThan(payment)) {
      actualPayment = curBal.plus(interest);
      principal = curBal;
      curBal = new Decimal(0);
    } else {
      curBal = curBal.minus(principal);
    }

    totalPaid = totalPaid.plus(actualPayment);

    schedule.push({
      month: m,
      payment: roundMoney(actualPayment, 2),
      interest: roundMoney(interest, 2),
      principal: roundMoney(principal, 2),
      balance: roundMoney(curBal.greaterThan(0) ? curBal : 0, 2),
    });
  }

  return {
    schedule,
    totalInterest: roundMoney(totalInterest, 2),
    totalPaid: roundMoney(totalPaid, 2),
    hasNegativeAmortization,
  };
}

/**
 * Simulador Inverso de Metas: "¿Qué necesito para alcanzar mi meta?"
 */
export interface InverseGoalInput {
  targetAmount: number;
  currentAmount: number;
  deadlineDays: number;
  averageProfitMarginPercent?: number; // e.g., 35%
  businessSplits?: { businessId: string; name: string; percentage: number }[];
}

export interface BusinessGoalRequirement {
  businessId: string;
  name: string;
  percentage: number;
  targetAmount: number;
  dailyRequiredProfit: number;
  monthlyRequiredProfit: number;
  requiredRevenue: number;
}

export interface InverseGoalResult {
  remainingCapital: number;
  dailyRequiredProfit: number;
  weeklyRequiredProfit: number;
  monthlyRequiredProfit: number;
  estimatedRequiredRevenue: number;
  businessRequirements: BusinessGoalRequirement[];
}

export function calculateInverseGoal(input: InverseGoalInput): InverseGoalResult {
  const target = toDecimal(input.targetAmount);
  const current = toDecimal(input.currentAmount);
  const remainingCapital = Decimal.max(0, target.minus(current));

  const days = Math.max(1, input.deadlineDays);
  const weeks = Math.max(0.1, days / 7);
  const months = Math.max(0.1, days / 30);

  const dailyRequiredProfit = remainingCapital.dividedBy(days);
  const weeklyRequiredProfit = remainingCapital.dividedBy(weeks);
  const monthlyRequiredProfit = remainingCapital.dividedBy(months);

  const marginDecimal = toDecimal(input.averageProfitMarginPercent || 35).dividedBy(100);
  const estimatedRequiredRevenue = marginDecimal.greaterThan(0)
    ? remainingCapital.dividedBy(marginDecimal)
    : remainingCapital;

  const splits = input.businessSplits || [
    { businessId: '1', name: 'Pos-Code', percentage: 40 },
    { businessId: '2', name: 'Microferretería', percentage: 35 },
    { businessId: '3', name: 'Servicios tecnológicos', percentage: 25 },
  ];

  const businessRequirements: BusinessGoalRequirement[] = splits.map((s) => {
    const bPart = remainingCapital.times(toDecimal(s.percentage).dividedBy(100));
    const bDaily = bPart.dividedBy(days);
    const bMonthly = bPart.dividedBy(months);
    const bRevenue = marginDecimal.greaterThan(0) ? bPart.dividedBy(marginDecimal) : bPart;

    return {
      businessId: s.businessId,
      name: s.name,
      percentage: s.percentage,
      targetAmount: roundMoney(bPart, 2),
      dailyRequiredProfit: roundMoney(bDaily, 2),
      monthlyRequiredProfit: roundMoney(bMonthly, 2),
      requiredRevenue: roundMoney(bRevenue, 2),
    };
  });

  return {
    remainingCapital: roundMoney(remainingCapital, 2),
    dailyRequiredProfit: roundMoney(dailyRequiredProfit, 2),
    weeklyRequiredProfit: roundMoney(weeklyRequiredProfit, 2),
    monthlyRequiredProfit: roundMoney(monthlyRequiredProfit, 2),
    estimatedRequiredRevenue: roundMoney(estimatedRequiredRevenue, 2),
    businessRequirements,
  };
}
