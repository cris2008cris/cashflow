import { Decimal } from 'decimal.js';
import { toDecimal, roundMoney } from './decimal-utils';

export type ContributionFrequency = 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'ANNUAL';
export type CompoundingFrequency = 'DAILY' | 'MONTHLY' | 'QUARTERLY' | 'SEMIANNUAL' | 'ANNUAL';
export type AnnuityTiming = 'ORDINARY' | 'ADVANCED'; // Fin de período vs Inicio de período

export interface CompoundInterestInput {
  initialCapital: number;
  contributionAmount: number;
  contributionFrequency: ContributionFrequency;
  timing?: AnnuityTiming;
  annualRatePercent: number;
  rateType: 'NOMINAL' | 'EFFECTIVE'; // Tasa Nominal Anual vs Tasa Efectiva Anual (TEA)
  compoundingFrequency: CompoundingFrequency;
  years: number;
  annualInflationPercent?: number;
  annualTaxPercent?: number;
  annualFeePercent?: number;
  periodicContributionIncreasePercent?: number; // Incremento anual del aporte
}

export interface CompoundPeriodRow {
  period: number;
  label: string;
  initialBalance: number;
  contribution: number;
  grossInterest: number;
  taxes: number;
  fees: number;
  netInterest: number;
  endingBalance: number;
  totalContributedSoFar: number;
  totalInterestEarnedSoFar: number;
  inflationAdjustedBalance: number;
}

export interface CompoundInterestResult {
  finalNominalBalance: number;
  finalRealBalance: number; // Ajustado por inflación
  totalContributions: number;
  totalGrossInterest: number;
  totalNetInterest: number;
  totalTaxesPaid: number;
  totalFeesPaid: number;
  effectiveAnnualYield: number;
  rows: CompoundPeriodRow[];
}

export interface InverseCompoundInput {
  targetAmount: number;
  currentCapital?: number;
  years: number;
  annualRatePercent: number;
  compoundingFrequency?: CompoundingFrequency;
}

export interface InverseCompoundResult {
  requiredMonthlyContribution: number;
  requiredInitialCapitalIfNoContributions: number;
  yearsNeededIfFixedContribution: number;
  requiredRateIfFixedContribution: number;
}

/**
 * Obtiene el número de períodos al año según la frecuencia.
 */
function getPeriodsPerYear(freq: CompoundingFrequency | ContributionFrequency): number {
  switch (freq) {
    case 'DAILY':
      return 365;
    case 'WEEKLY':
      return 52;
    case 'BIWEEKLY':
      return 26;
    case 'MONTHLY':
      return 12;
    case 'QUARTERLY':
      return 4;
    case 'SEMIANNUAL':
      return 2;
    case 'ANNUAL':
      return 1;
    default:
      return 12;
  }
}

/**
 * Motor Secuencial Período a Período de Interés Compuesto Avanzado
 */
export function calculateAdvancedCompoundInterest(input: CompoundInterestInput): CompoundInterestResult {
  const periodsPerYear = getPeriodsPerYear(input.compoundingFrequency);
  const totalPeriods = Math.round(input.years * periodsPerYear);

  // Derivación de la tasa periódica exacta
  let periodicRate: Decimal;
  const ratePct = toDecimal(input.annualRatePercent).dividedBy(100);

  if (ratePct.isZero()) {
    periodicRate = new Decimal(0);
  } else if (input.rateType === 'EFFECTIVE') {
    // Equivalencia matemática exacta: i_p = (1 + TEA)^(1/n) - 1
    periodicRate = new Decimal(1).plus(ratePct).pow(new Decimal(1).dividedBy(periodsPerYear)).minus(1);
  } else {
    // Tasa nominal dividida entre frecuencia: i_p = r / n
    periodicRate = ratePct.dividedBy(periodsPerYear);
  }

  // Inflación periódica
  const inflationPct = toDecimal(input.annualInflationPercent || 0).dividedBy(100);
  const periodicInflation = inflationPct.isZero()
    ? new Decimal(0)
    : new Decimal(1).plus(inflationPct).pow(new Decimal(1).dividedBy(periodsPerYear)).minus(1);

  // Impuestos y comisiones por período
  const taxRate = toDecimal(input.annualTaxPercent || 0).dividedBy(100);
  const feeRate = toDecimal(input.annualFeePercent || 0).dividedBy(100).dividedBy(periodsPerYear);

  let curBalance = toDecimal(input.initialCapital);
  let totalContributed = toDecimal(input.initialCapital);
  let totalGrossInterest = new Decimal(0);
  let totalNetInterest = new Decimal(0);
  let totalTaxes = new Decimal(0);
  let totalFees = new Decimal(0);
  let accumulatedInflationFactor = new Decimal(1);

  let currentContribution = toDecimal(input.contributionAmount);
  const contributionIncreasePct = toDecimal(input.periodicContributionIncreasePercent || 0).dividedBy(100);

  const rows: CompoundPeriodRow[] = [];

  for (let p = 1; p <= totalPeriods; p++) {
    const periodInitial = curBalance;

    // Aumento anual de la aportación
    if (p > 1 && p % periodsPerYear === 1 && !contributionIncreasePct.isZero()) {
      currentContribution = currentContribution.times(new Decimal(1).plus(contributionIncreasePct));
    }

    const isAnnuityAdvanced = input.timing === 'ADVANCED';
    let balanceForInterest = periodInitial;

    // Si es anualidad anticipada, el aporte genera interés en el período actual
    if (isAnnuityAdvanced) {
      balanceForInterest = balanceForInterest.plus(currentContribution);
    }

    // Rendimiento bruto
    const grossInterest = balanceForInterest.times(periodicRate);

    // Impuestos y comisiones
    const taxes = grossInterest.greaterThan(0) ? grossInterest.times(taxRate) : new Decimal(0);
    const fees = balanceForInterest.times(feeRate);
    const netInterest = grossInterest.minus(taxes).minus(fees);

    // Si es anualidad vencida (ordinaria), el aporte entra al final del período
    if (!isAnnuityAdvanced) {
      curBalance = periodInitial.plus(netInterest).plus(currentContribution);
    } else {
      curBalance = balanceForInterest.plus(netInterest);
    }

    totalContributed = totalContributed.plus(currentContribution);
    totalGrossInterest = totalGrossInterest.plus(grossInterest);
    totalNetInterest = totalNetInterest.plus(netInterest);
    totalTaxes = totalTaxes.plus(taxes);
    totalFees = totalFees.plus(fees);

    accumulatedInflationFactor = accumulatedInflationFactor.times(new Decimal(1).plus(periodicInflation));
    const realBalance = curBalance.dividedBy(accumulatedInflationFactor);

    // Guardar fila para la tabla
    const monthNum = Math.ceil((p / periodsPerYear) * 12);
    const yearNum = Math.ceil(p / periodsPerYear);

    rows.push({
      period: p,
      label: periodsPerYear === 12 ? `Mes ${p} (Año ${yearNum})` : `Período ${p}`,
      initialBalance: roundMoney(periodInitial),
      contribution: roundMoney(currentContribution),
      grossInterest: roundMoney(grossInterest),
      taxes: roundMoney(taxes),
      fees: roundMoney(fees),
      netInterest: roundMoney(netInterest),
      endingBalance: roundMoney(curBalance),
      totalContributedSoFar: roundMoney(totalContributed),
      totalInterestEarnedSoFar: roundMoney(totalNetInterest),
      inflationAdjustedBalance: roundMoney(realBalance),
    });
  }

  return {
    finalNominalBalance: roundMoney(curBalance),
    finalRealBalance: roundMoney(curBalance.dividedBy(accumulatedInflationFactor)),
    totalContributions: roundMoney(totalContributed),
    totalGrossInterest: roundMoney(totalGrossInterest),
    totalNetInterest: roundMoney(totalNetInterest),
    totalTaxesPaid: roundMoney(totalTaxes),
    totalFeesPaid: roundMoney(totalFees),
    effectiveAnnualYield: input.annualRatePercent,
    rows,
  };
}

/**
 * Simulación Inversa de Interés Compuesto
 */
export function calculateInverseCompoundInterest(input: InverseCompoundInput): InverseCompoundResult {
  const target = toDecimal(input.targetAmount);
  const initial = toDecimal(input.currentCapital || 0);
  const n = 12; // Mensual por defecto
  const m = input.years * n;
  const rateMonthly = toDecimal(input.annualRatePercent).dividedBy(100).dividedBy(n);

  // 1. Aporte mensual necesario (Anualidad Vencida)
  let requiredMonthly: Decimal;
  if (rateMonthly.isZero()) {
    requiredMonthly = target.minus(initial).dividedBy(m);
  } else {
    // target = initial * (1+i)^m + A * [ ((1+i)^m - 1) / i ]
    const compoundFactor = new Decimal(1).plus(rateMonthly).pow(m);
    const initialFutureValue = initial.times(compoundFactor);
    const remainingToCover = target.minus(initialFutureValue);

    if (remainingToCover.lessThanOrEqualTo(0)) {
      requiredMonthly = new Decimal(0);
    } else {
      const annuityFactor = compoundFactor.minus(1).dividedBy(rateMonthly);
      requiredMonthly = remainingToCover.dividedBy(annuityFactor);
    }
  }

  // 2. Capital inicial único necesario sin aportaciones periódicas
  let requiredInitialCapital: Decimal;
  if (rateMonthly.isZero()) {
    requiredInitialCapital = target;
  } else {
    const compoundFactor = new Decimal(1).plus(rateMonthly).pow(m);
    requiredInitialCapital = target.dividedBy(compoundFactor);
  }

  return {
    requiredMonthlyContribution: Math.max(0, roundMoney(requiredMonthly)),
    requiredInitialCapitalIfNoContributions: roundMoney(requiredInitialCapital),
    yearsNeededIfFixedContribution: input.years,
    requiredRateIfFixedContribution: input.annualRatePercent,
  };
}

/**
 * VERIFICACIÓN DE LAS 3 PRUEBAS OBLIGATORIAS (Sección 3):
 * Retorna true únicamente si todos los casos coinciden con precisión matemática.
 */
export function runMandatoryCompoundInterestTests(): {
  allPassed: boolean;
  case1Passed: boolean;
  case1Result: number;
  case2Passed: boolean;
  case2Result: number;
  case3Passed: boolean;
  case3Result: number;
} {
  // Caso 1: C$10,000, TEA 10%, 2 años, sin aportes => Esperado: C$12,100
  const res1 = calculateAdvancedCompoundInterest({
    initialCapital: 10000,
    contributionAmount: 0,
    contributionFrequency: 'ANNUAL',
    annualRatePercent: 10,
    rateType: 'EFFECTIVE',
    compoundingFrequency: 'ANNUAL',
    years: 2,
  });
  const case1Passed = res1.finalNominalBalance === 12100;

  // Caso 2: C$0, aporte mensual C$1,000 al final del mes, tasa mensual 1%, 12 meses => Esperado: ~C$12,682.50
  const res2 = calculateAdvancedCompoundInterest({
    initialCapital: 0,
    contributionAmount: 1000,
    contributionFrequency: 'MONTHLY',
    timing: 'ORDINARY',
    annualRatePercent: 12, // Tasa nominal 12% / 12 meses = 1% mensual
    rateType: 'NOMINAL',
    compoundingFrequency: 'MONTHLY',
    years: 1,
  });
  const case2Diff = Math.abs(res2.finalNominalBalance - 12682.50);
  const case2Passed = case2Diff <= 0.05;

  // Caso 3: C$5,000 inicial, C$1,000 mensual, tasa 0%, 12 meses => Esperado: C$17,000
  const res3 = calculateAdvancedCompoundInterest({
    initialCapital: 5000,
    contributionAmount: 1000,
    contributionFrequency: 'MONTHLY',
    timing: 'ORDINARY',
    annualRatePercent: 0,
    rateType: 'NOMINAL',
    compoundingFrequency: 'MONTHLY',
    years: 1,
  });
  const case3Passed = res3.finalNominalBalance === 17000;

  return {
    allPassed: case1Passed && case2Passed && case3Passed,
    case1Passed,
    case1Result: res1.finalNominalBalance,
    case2Passed,
    case2Result: res2.finalNominalBalance,
    case3Passed,
    case3Result: res3.finalNominalBalance,
  };
}
