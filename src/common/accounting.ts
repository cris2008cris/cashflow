import { Decimal } from 'decimal.js';
import { toDecimal, roundMoney } from './decimal-utils';
import { CurrencyType } from '../types';

export type AccountClass = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'COST' | 'EXPENSE' | 'MEMORANDUM';
export type NormalBalance = 'DEBIT' | 'CREDIT';

export interface AccountingAccount {
  id: string;
  code: string;
  name: string;
  accountClass: AccountClass;
  normalBalance: NormalBalance;
  parentCode?: string;
  level: number;
  balance: number;
  currency: CurrencyType;
  description?: string;
  isPersonal: boolean;
  businessId?: string;
  isActive: boolean;
}

export interface JournalEntryLine {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  memo?: string;
  businessId?: string;
}

export interface JournalEntry {
  id: string;
  entryNumber: number;
  date: string;
  description: string;
  reference?: string;
  lines: JournalEntryLine[];
  isBalanced: boolean;
  totalDebit: number;
  totalCredit: number;
  status: 'DRAFT' | 'POSTED' | 'REVERSED';
  isPersonal: boolean;
  businessId?: string;
  createdAt: string;
}

export interface TrialBalanceItem {
  code: string;
  name: string;
  accountClass: AccountClass;
  initialBalance: number;
  totalDebit: number;
  totalCredit: number;
  finalBalance: number;
  normalBalance: NormalBalance;
}

export interface LedgerAccount {
  account: AccountingAccount;
  initialBalance: number;
  entries: Array<{
    date: string;
    entryNumber: number;
    description: string;
    debit: number;
    credit: number;
    runningBalance: number;
  }>;
  totalDebit: number;
  totalCredit: number;
  finalBalance: number;
}

/**
 * Catálogo Maestro Estándar de Cuentas Contables (Nicaragua / Empresarial)
 */
export const defaultChartOfAccounts: AccountingAccount[] = [
  // 1. ACTIVOS (Normal Débito)
  { id: 'acc-1', code: '1', name: 'ACTIVO', accountClass: 'ASSET', normalBalance: 'DEBIT', level: 1, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-11', code: '1.1', name: 'Activo Corriente', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-1101', code: '1.1.01', name: 'Caja y Bóvedas de Efectivo', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.1', level: 3, balance: 40500, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-1102', code: '1.1.02', name: 'Bancos y Billeteras Digitales', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.1', level: 3, balance: 98360.75, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-1103', code: '1.1.03', name: 'Fondo de Emergencia Líquido', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.1', level: 3, balance: 45000, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-1104', code: '1.1.04', name: 'Cuentas por Cobrar Comerciales', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.1', level: 3, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-1105', code: '1.1.05', name: 'Inventario de Mercaderías (Ferretería)', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.1', level: 3, balance: 69250, currency: 'NIO', isPersonal: false, businessId: 'biz-2', isActive: true },

  { id: 'acc-12', code: '1.2', name: 'Activo No Corriente', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-1201', code: '1.2.01', name: 'Terrenos e Inmuebles', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.2', level: 3, balance: 680000, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-1202', code: '1.2.02', name: 'Vehículos y Equipo de Transporte', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.2', level: 3, balance: 34000, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-1203', code: '1.2.03', name: 'Equipo de Cómputo y Servidores TI', accountClass: 'ASSET', normalBalance: 'DEBIT', parentCode: '1.2', level: 3, balance: 48000, currency: 'NIO', isPersonal: false, businessId: 'biz-3', isActive: true },
  { id: 'acc-1209', code: '1.2.09', name: '(-) Depreciación Acumulada', accountClass: 'ASSET', normalBalance: 'CREDIT', parentCode: '1.2', level: 3, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },

  // 2. PASIVOS (Normal Crédito)
  { id: 'acc-2', code: '2', name: 'PASIVO', accountClass: 'LIABILITY', normalBalance: 'CREDIT', level: 1, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-21', code: '2.1', name: 'Pasivo Corriente', accountClass: 'LIABILITY', normalBalance: 'CREDIT', parentCode: '2', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-2101', code: '2.1.01', name: 'Proveedores y Cuentas por Pagar', accountClass: 'LIABILITY', normalBalance: 'CREDIT', parentCode: '2.1', level: 3, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-2102', code: '2.1.02', name: 'Tarjetas de Crédito (Banpro Premia)', accountClass: 'LIABILITY', normalBalance: 'CREDIT', parentCode: '2.1', level: 3, balance: 7800, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-2103', code: '2.1.03', name: 'Porción Corriente de Préstamos Bancarios', accountClass: 'LIABILITY', normalBalance: 'CREDIT', parentCode: '2.1', level: 3, balance: 18000, currency: 'NIO', isPersonal: true, isActive: true },

  { id: 'acc-22', code: '2.2', name: 'Pasivo No Corriente', accountClass: 'LIABILITY', normalBalance: 'CREDIT', parentCode: '2', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-2201', code: '2.2.01', name: 'Préstamos Bancarios a Largo Plazo (BAC)', accountClass: 'LIABILITY', normalBalance: 'CREDIT', parentCode: '2.2', level: 3, balance: 14000, currency: 'NIO', isPersonal: true, isActive: true },

  // 3. PATRIMONIO (Normal Crédito)
  { id: 'acc-3', code: '3', name: 'PATRIMONIO NETO', accountClass: 'EQUITY', normalBalance: 'CREDIT', level: 1, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-3101', code: '3.1.01', name: 'Capital Personal Acumulado', accountClass: 'EQUITY', normalBalance: 'CREDIT', parentCode: '3', level: 2, balance: 650000, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-3102', code: '3.1.02', name: 'Capital Social / Aportado en Empresas', accountClass: 'EQUITY', normalBalance: 'CREDIT', parentCode: '3', level: 2, balance: 200000, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-3103', code: '3.1.03', name: 'Utilidades Retenidas de Ejercicios Anteriores', accountClass: 'EQUITY', normalBalance: 'CREDIT', parentCode: '3', level: 2, balance: 45000, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-3104', code: '3.1.04', name: 'Resultado del Ejercicio Actual', accountClass: 'EQUITY', normalBalance: 'CREDIT', parentCode: '3', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },

  // 4. INGRESOS (Normal Crédito)
  { id: 'acc-4', code: '4', name: 'INGRESOS', accountClass: 'REVENUE', normalBalance: 'CREDIT', level: 1, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-41', code: '4.1', name: 'Ingresos Laborales Personales', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4', level: 2, balance: 0, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-4101', code: '4.1.01', name: 'Salario Alcaldía de Managua', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4.1', level: 3, balance: 9600, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-4102', code: '4.1.02', name: 'Salario Universidad (Docencia)', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4.1', level: 3, balance: 8000, currency: 'NIO', isPersonal: true, isActive: true },

  { id: 'acc-42', code: '4.2', name: 'Ingresos Operativos Empresariales', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-4201', code: '4.2.01', name: 'Ingresos Suscripciones SaaS (Pos-Code Cloud)', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4.2', level: 3, balance: 549.36, currency: 'USD', isPersonal: false, businessId: 'biz-1', isActive: true },
  { id: 'acc-4202', code: '4.2.02', name: 'Ventas de Mostrador (Microferretería)', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4.2', level: 3, balance: 4800, currency: 'NIO', isPersonal: false, businessId: 'biz-2', isActive: true },
  { id: 'acc-4203', code: '4.2.03', name: 'Honorarios Servicios TI (TechSolutions)', accountClass: 'REVENUE', normalBalance: 'CREDIT', parentCode: '4.2', level: 3, balance: 0, currency: 'NIO', isPersonal: false, businessId: 'biz-3', isActive: true },

  // 5. COSTOS (Normal Débito)
  { id: 'acc-5', code: '5', name: 'COSTOS DE VENTAS Y SERVICIOS', accountClass: 'COST', normalBalance: 'DEBIT', level: 1, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-5101', code: '5.1.01', name: 'Costo de Mercadería Vendida (Ferretería)', accountClass: 'COST', normalBalance: 'DEBIT', parentCode: '5', level: 2, balance: 4200, currency: 'NIO', isPersonal: false, businessId: 'biz-2', isActive: true },
  { id: 'acc-5102', code: '5.1.02', name: 'Costo Servidores e Infraestructura SaaS (Pos-Code)', accountClass: 'COST', normalBalance: 'DEBIT', parentCode: '5', level: 2, balance: 54.94, currency: 'USD', isPersonal: false, businessId: 'biz-1', isActive: true },

  // 6. GASTOS (Normal Débito)
  { id: 'acc-6', code: '6', name: 'GASTOS OPERATIVOS Y PERSONALES', accountClass: 'EXPENSE', normalBalance: 'DEBIT', level: 1, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-61', code: '6.1', name: 'Gastos Personales y Familiares', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6', level: 2, balance: 0, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-6101', code: '6.1.01', name: 'Alimentación y Supermercado', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6.1', level: 3, balance: 2850, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-6102', code: '6.1.02', name: 'Servicios Básicos (Luz Disnorte, Agua)', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6.1', level: 3, balance: 1420, currency: 'NIO', isPersonal: true, isActive: true },
  { id: 'acc-6103', code: '6.1.03', name: 'Transporte y Combustible', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6.1', level: 3, balance: 0, currency: 'NIO', isPersonal: true, isActive: true },

  { id: 'acc-62', code: '6.2', name: 'Gastos Operativos Empresariales', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6', level: 2, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-6201', code: '6.2.01', name: 'Alquiler y Local Comercial', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6.2', level: 3, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-6202', code: '6.2.02', name: 'Publicidad y Marketing Digital', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6.2', level: 3, balance: 0, currency: 'NIO', isPersonal: false, isActive: true },
  { id: 'acc-6301', code: '6.3.01', name: 'Gastos Financieros e Intereses Bancarios', accountClass: 'EXPENSE', normalBalance: 'DEBIT', parentCode: '6', level: 2, balance: 650, currency: 'NIO', isPersonal: true, isActive: true },
];

/**
 * Crea y valida un asiento contable en el Libro Diario asegurando balance estricto: Debe == Haber.
 */
export function createBalancedJournalEntry(input: {
  id?: string;
  entryNumber: number;
  date: string;
  description: string;
  reference?: string;
  lines: Array<{
    accountId: string;
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
    memo?: string;
    businessId?: string;
  }>;
  isPersonal: boolean;
  businessId?: string;
}): JournalEntry {
  let totalDebit = new Decimal(0);
  let totalCredit = new Decimal(0);

  const formattedLines: JournalEntryLine[] = input.lines.map((l, index) => {
    const deb = toDecimal(l.debit || 0);
    const cred = toDecimal(l.credit || 0);
    totalDebit = totalDebit.plus(deb);
    totalCredit = totalCredit.plus(cred);

    return {
      id: `line-${index + 1}`,
      accountId: l.accountId,
      accountCode: l.accountCode,
      accountName: l.accountName,
      debit: roundMoney(deb),
      credit: roundMoney(cred),
      memo: l.memo,
      businessId: l.businessId,
    };
  });

  const diff = totalDebit.minus(totalCredit).abs();
  const isBalanced = diff.lessThanOrEqualTo(0.01); // Tolerancia máxima a 1 centavo por redondeos

  if (!isBalanced) {
    throw new Error(
      `Error de partida doble: El asiento no cuadra. Total Debe (C$${totalDebit.toFixed(2)}) != Total Haber (C$${totalCredit.toFixed(2)}). Diferencia: C$${diff.toFixed(2)}`
    );
  }

  return {
    id: input.id || `je-${Date.now()}`,
    entryNumber: input.entryNumber,
    date: input.date,
    description: input.description,
    reference: input.reference,
    lines: formattedLines,
    isBalanced,
    totalDebit: roundMoney(totalDebit),
    totalCredit: roundMoney(totalCredit),
    status: 'POSTED',
    isPersonal: input.isPersonal,
    businessId: input.businessId,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Genera la Balanza de Comprobación formal a partir del Catálogo y los Asientos del Libro Diario.
 */
export function generateTrialBalance(
  accounts: AccountingAccount[],
  journalEntries: JournalEntry[]
): {
  items: TrialBalanceItem[];
  totalDebitSum: number;
  totalCreditSum: number;
  isBalanced: boolean;
} {
  let totalDebitSum = new Decimal(0);
  let totalCreditSum = new Decimal(0);

  const items: TrialBalanceItem[] = accounts.map((acc) => {
    let debits = new Decimal(0);
    let credits = new Decimal(0);

    journalEntries.forEach((entry) => {
      if (entry.status !== 'POSTED') return;
      entry.lines.forEach((line) => {
        if (line.accountId === acc.id || line.accountCode === acc.code) {
          debits = debits.plus(toDecimal(line.debit));
          credits = credits.plus(toDecimal(line.credit));
        }
      });
    });

    totalDebitSum = totalDebitSum.plus(debits);
    totalCreditSum = totalCreditSum.plus(credits);

    const netChange = acc.normalBalance === 'DEBIT'
      ? debits.minus(credits)
      : credits.minus(debits);

    const finalBal = toDecimal(acc.balance || 0).plus(netChange);

    return {
      code: acc.code,
      name: acc.name,
      accountClass: acc.accountClass,
      initialBalance: roundMoney(acc.balance || 0),
      totalDebit: roundMoney(debits),
      totalCredit: roundMoney(credits),
      finalBalance: roundMoney(finalBal),
      normalBalance: acc.normalBalance,
    };
  });

  const diff = totalDebitSum.minus(totalCreditSum).abs();
  const isBalanced = diff.lessThanOrEqualTo(0.01);

  return {
    items,
    totalDebitSum: roundMoney(totalDebitSum),
    totalCreditSum: roundMoney(totalCreditSum),
    isBalanced,
  };
}

/**
 * Genera el Libro Mayor para una cuenta o para todo el catálogo.
 */
export function generateGeneralLedger(
  account: AccountingAccount,
  journalEntries: JournalEntry[]
): LedgerAccount {
  let running = toDecimal(account.balance || 0);
  let totalDebit = new Decimal(0);
  let totalCredit = new Decimal(0);

  const entries: LedgerAccount['entries'] = [];

  journalEntries
    .filter((e) => e.status === 'POSTED')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .forEach((entry) => {
      entry.lines.forEach((line) => {
        if (line.accountId === account.id || line.accountCode === account.code) {
          const deb = toDecimal(line.debit);
          const cred = toDecimal(line.credit);
          totalDebit = totalDebit.plus(deb);
          totalCredit = totalCredit.plus(cred);

          if (account.normalBalance === 'DEBIT') {
            running = running.plus(deb).minus(cred);
          } else {
            running = running.plus(cred).minus(deb);
          }

          entries.push({
            date: entry.date,
            entryNumber: entry.entryNumber,
            description: entry.description,
            debit: roundMoney(deb),
            credit: roundMoney(cred),
            runningBalance: roundMoney(running),
          });
        }
      });
    });

  return {
    account,
    initialBalance: roundMoney(account.balance || 0),
    entries,
    totalDebit: roundMoney(totalDebit),
    totalCredit: roundMoney(totalCredit),
    finalBalance: roundMoney(running),
  };
}
