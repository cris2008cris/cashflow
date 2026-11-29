import { Decimal } from 'decimal.js';

// Configure Decimal precision for financial calculations (28 digits, HALF_UP rounding)
Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export function toDecimal(val: number | string | Decimal | null | undefined): Decimal {
  if (val === null || val === undefined || val === '') return new Decimal(0);
  try {
    return new Decimal(val);
  } catch {
    return new Decimal(0);
  }
}

export function roundMoney(val: Decimal | number, decimals = 2): number {
  return toDecimal(val).toDecimalPlaces(decimals).toNumber();
}

export function roundPercent(val: Decimal | number, decimals = 4): number {
  return toDecimal(val).toDecimalPlaces(decimals).toNumber();
}
