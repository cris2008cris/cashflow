export type CurrencyType = 'NIO' | 'USD';

export interface ExchangeRate {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  date: string;
  source: string;
  isCurrent: boolean;
}

export interface Business {
  id: string;
  name: string;
  commercialName: string;
  logo?: string;
  description?: string;
  industry: string;
  businessModel: string;
  currency: string;
  initialCapital: number;
  currentCapital: number;
  status: 'IDEA' | 'PLANNING' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
}

export interface FinancialAccount {
  id: string;
  name: string;
  type: string;
  currency: string;
  currentBalance: number;
  initialBalance: number;
  accountNumber?: string;
  institution?: string;
  businessId?: string;
  business?: Business;
}

export interface IncomeSource {
  id: string;
  name: string;
  amount: number;
  currency: string;
  frequency: string;
  type: string;
  isRecurring: boolean;
  isPersonal: boolean;
  isActive: boolean;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  isEssential: boolean;
  isFixed: boolean;
  monthlyBudget: number;
  currency: string;
  spent?: number;
  available?: number;
  exceeded?: number;
  percentUsed?: number;
}

export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  amount: number;
  currency: string;
  exchangeRate: number;
  amountNIO: number;
  amountUSD: number;
  description: string;
  date: string;
  isRecurring: boolean;
  isExtraordinary: boolean;
  accountId: string;
  account?: FinancialAccount;
  categoryId?: string;
  category?: ExpenseCategory;
  businessId?: string;
  business?: Business;
}

export interface Product {
  id: string;
  businessId: string;
  business?: Business;
  sku?: string;
  barcode?: string;
  name: string;
  description?: string;
  category: string;
  brand?: string;
  unit: string;
  currency: string;
  purchasePrice: number;
  retailPrice: number;
  wholesalePrice?: number;
  transportCost?: number;
  importTax?: number;
  storageCost?: number;
  packagingCost?: number;
  commissionCost?: number;
  otherCosts?: number;
  discount?: number;
  stock: number;
  minStock: number;
  maxStock: number;
  estDailySales: number;
  metrics?: {
    totalUnitCost: number;
    netSellingPrice: number;
    unitGrossProfit: number;
    grossMarginPercent: number;
    markupPercent: number;
    dailyUnits: number;
    monthlyUnits: number;
    projectedMonthlyRevenue: number;
    projectedMonthlyCOGS: number;
    projectedMonthlyGrossProfit: number;
    unitContributionMargin: number;
    operatingProfit?: number;
    breakEvenUnits?: number;
    breakEvenRevenue?: number;
  };
}

export interface Debt {
  id: string;
  creditor: string;
  originalAmount: number;
  currentBalance: number;
  currency: string;
  interestRate: number;
  ratePeriod: string;
  interestType: string;
  monthlyPayment: number;
  startDate: string;
  endDate: string;
  status: string;
  totalInterestRemaining?: number;
  monthsToPayoff?: number;
  hasNegativeAmortization?: boolean;
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  acquisitionCost: number;
  currentEstimatedValue: number;
  currency: string;
  acquisitionDate: string;
  usefulLifeYears: number;
  status: string;
  businessId?: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  deadline: string;
  priority: string;
  monthlyContribution: number;
  status: string;
  percent?: number;
}

export interface FinancialScenario {
  id: string;
  name: string;
  type: string;
  salesMultiplier: number;
  priceMultiplier: number;
  costMultiplier: number;
  expenseMultiplier: number;
  inflationRate: number;
  notes?: string;
}

export interface FinancialAlert {
  id: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  problem: string;
  detectedData: string;
  cause: string;
  suggestedAction: string;
  estimatedImpact: string;
  priority: string;
}

export interface MoneyDistributionRule {
  id: string;
  reinvestmentPercent: number;
  emergencyFundPercent: number;
  goalSavingsPercent: number;
  debtPayoffPercent: number;
  personalExpensePercent: number;
  educationPercent: number;
  otherPercent: number;
  isActive: boolean;
}
