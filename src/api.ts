import {
  CurrencyType,
  Business,
  FinancialAccount,
  IncomeSource,
  ExpenseCategory,
  Transaction,
  Product,
  Debt,
  Asset,
  FinancialGoal,
  FinancialScenario,
  ExchangeRate,
} from './types';
import { firestoreService } from './firebase/firestoreService';
import {
  calculateProductFinancials,
  simulateBusinessPlan,
  simulateSaaSMetrics,
  calculateInverseGoal,
  generateAmortizationSchedule
} from './common/financial-math';
import { roundMoney } from './common/decimal-utils';

export async function fetchHealth() {
  return {
    status: 'ok',
    mode: 'React Pure + Firebase Client',
    firebase: 'cashflow-e57bf',
    timestamp: new Date().toISOString(),
  };
}

export async function fetchExchangeRates(): Promise<ExchangeRate[]> {
  return firestoreService.getExchangeRates();
}

export async function createExchangeRate(data: { rate: number; source?: string }): Promise<ExchangeRate> {
  const newRate = {
    id: `rate-${Date.now()}`,
    fromCurrency: 'USD',
    toCurrency: 'NIO',
    rate: Number(data.rate),
    date: new Date().toISOString().split('T')[0],
    source: data.source || 'Ajuste Manual',
    isCurrent: true,
  };
  return firestoreService.addExchangeRate(newRate);
}

export async function fetchBusinesses(): Promise<Business[]> {
  return firestoreService.getBusinesses();
}

export async function createBusiness(data: any): Promise<Business> {
  return firestoreService.addBusiness({
    ...data,
    initialCapital: Number(data.initialCapital || 0),
    currentCapital: Number(data.initialCapital || 0),
    status: data.status || 'ACTIVE',
  });
}

export async function fetchAccounts(): Promise<FinancialAccount[]> {
  const accounts: FinancialAccount[] = await firestoreService.getAccounts();
  const businesses: Business[] = await firestoreService.getBusinesses();

  return accounts.map((acc) => ({
    ...acc,
    business: businesses.find((b) => b.id === acc.businessId),
  }));
}

export async function createAccount(data: any): Promise<FinancialAccount> {
  return firestoreService.addAccount({
    ...data,
    initialBalance: Number(data.initialBalance || 0),
    currentBalance: Number(data.initialBalance || 0),
  });
}

export async function transferFunds(data: {
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  notes?: string;
}): Promise<{ success?: boolean; error?: string; sourceBalance?: number; destinationBalance?: number }> {
  const accounts: FinancialAccount[] = await firestoreService.getAccounts();
  const src = accounts.find((a) => a.id === data.sourceAccountId);
  const dst = accounts.find((a) => a.id === data.destinationAccountId);

  if (!src || !dst) {
    return { error: 'Una de las cuentas seleccionadas no existe.' };
  }

  if (src.currentBalance < data.amount) {
    return { error: 'Saldo insuficiente en la cuenta de origen.' };
  }

  src.currentBalance -= data.amount;
  dst.currentBalance += data.amount;

  // Registrar transacción de transferencia
  await firestoreService.addTransaction({
    id: `tx-tf-${Date.now()}`,
    type: 'TRANSFER',
    amount: data.amount,
    currency: src.currency || 'NIO',
    exchangeRate: 1.0,
    amountNIO: data.amount,
    amountUSD: data.amount / 36.6243,
    description: `Transferencia de ${src.name} a ${dst.name}${data.notes ? ` (${data.notes})` : ''}`,
    isRecurring: false,
    isExtraordinary: false,
    accountId: src.id,
    date: new Date().toISOString().split('T')[0],
  });

  return { success: true, sourceBalance: src.currentBalance, destinationBalance: dst.currentBalance };
}

export async function fetchPersonalFinance(): Promise<{ incomeSources: IncomeSource[]; expenseCategories: ExpenseCategory[] }> {
  const incomeSources: IncomeSource[] = await firestoreService.getIncomeSources();
  const categories: ExpenseCategory[] = await firestoreService.getExpenseCategories();
  const transactions: any[] = await firestoreService.getTransactions();

  // Calcular gasto real acumulado por categoría
  const expenseCategories = categories.map((cat) => {
    const catTxs = transactions.filter((t) => t.categoryId === cat.id && t.type === 'EXPENSE');
    const spent = catTxs.reduce((sum, t) => sum + (t.amountNIO || t.amount || 0), 0);
    const available = Math.max(0, (cat.monthlyBudget || 0) - spent);
    const exceeded = Math.max(0, spent - (cat.monthlyBudget || 0));
    const percentUsed = cat.monthlyBudget > 0 ? (spent / cat.monthlyBudget) * 100 : 0;

    return {
      ...cat,
      spent: roundMoney(spent),
      available: roundMoney(available),
      exceeded: roundMoney(exceeded),
      percentUsed: roundMoney(percentUsed, 1),
    };
  });

  return { incomeSources, expenseCategories };
}

export async function fetchTransactions(businessId = 'ALL'): Promise<Transaction[]> {
  const transactions: any[] = await firestoreService.getTransactions();
  const accounts: FinancialAccount[] = await firestoreService.getAccounts();
  const categories: ExpenseCategory[] = await firestoreService.getExpenseCategories();
  const businesses: Business[] = await firestoreService.getBusinesses();

  let list = transactions;
  if (businessId && businessId !== 'ALL') {
    list = list.filter((t) => t.businessId === businessId);
  }

  return list.map((tx) => ({
    ...tx,
    account: accounts.find((a) => a.id === tx.accountId),
    category: categories.find((c) => c.id === tx.categoryId),
    business: businesses.find((b) => b.id === tx.businessId),
  }));
}

export async function createTransaction(data: any): Promise<Transaction> {
  const accounts: FinancialAccount[] = await firestoreService.getAccounts();
  const acc = accounts.find((a) => a.id === data.accountId);
  const amt = Number(data.amount || 0);

  const exchangeRate = data.currency === 'USD' ? 36.6243 : 1.0;
  const amountNIO = data.currency === 'USD' ? amt * 36.6243 : amt;
  const amountUSD = data.currency === 'USD' ? amt : amt / 36.6243;

  // Ajustar saldo de la cuenta
  if (acc) {
    if (data.type === 'INCOME') {
      acc.currentBalance += amt;
    } else if (data.type === 'EXPENSE') {
      acc.currentBalance -= amt;
    }
  }

  const tx = {
    ...data,
    amount: amt,
    exchangeRate,
    amountNIO: roundMoney(amountNIO),
    amountUSD: roundMoney(amountUSD),
    date: data.date || new Date().toISOString().split('T')[0],
  };

  return firestoreService.addTransaction(tx);
}

export async function fetchProducts(businessId = 'ALL'): Promise<Product[]> {
  const products: any[] = await firestoreService.getProducts();
  const businesses: Business[] = await firestoreService.getBusinesses();

  let list = products;
  if (businessId && businessId !== 'ALL') {
    list = list.filter((p) => p.businessId === businessId);
  }

  return list.map((p) => {
    const biz = businesses.find((b) => b.id === p.businessId);
    const metrics = calculateProductFinancials(
      {
        purchasePrice: p.purchasePrice,
        transportCost: p.transportCost || 0,
        importTax: p.importTax || 0,
        packagingCost: p.packagingCost || 0,
        otherCosts: p.otherCosts || 0,
        discount: p.discount || 0,
      },
      p.retailPrice,
      p.estDailySales || 1,
      30,
      0
    );

    return {
      ...p,
      business: biz,
      metrics,
    };
  });
}

export async function createProduct(data: any): Promise<Product> {
  return firestoreService.addProduct({
    ...data,
    purchasePrice: Number(data.purchasePrice || 0),
    retailPrice: Number(data.retailPrice || 0),
    stock: Number(data.stock || 0),
    minStock: Number(data.minStock || 0),
    maxStock: Number(data.maxStock || 0),
    estDailySales: Number(data.estDailySales || 1),
    transportCost: Number(data.transportCost || 0),
    importTax: Number(data.importTax || 0),
    packagingCost: Number(data.packagingCost || 0),
    otherCosts: Number(data.otherCosts || 0),
    discount: Number(data.discount || 0),
  });
}

export async function simulateProductCalc(data: any) {
  const {
    purchasePrice,
    transportCost,
    importTax,
    packagingCost,
    otherCosts,
    sellingPrice,
    dailySales,
    operatingDays,
    fixedCosts,
    discount,
  } = data;

  return calculateProductFinancials(
    {
      purchasePrice: Number(purchasePrice || 0),
      transportCost: Number(transportCost || 0),
      importTax: Number(importTax || 0),
      packagingCost: Number(packagingCost || 0),
      otherCosts: Number(otherCosts || 0),
      discount: Number(discount || 0),
    },
    Number(sellingPrice || 0),
    Number(dailySales || 1),
    Number(operatingDays || 30),
    Number(fixedCosts || 0)
  );
}

export async function simulateBusinessCalc(data: any) {
  return simulateBusinessPlan(data);
}

export async function fetchSaaSSimulation() {
  const config = await firestoreService.getSaaSSimulation();
  const result = simulateSaaSMetrics({
    monthlyFee: config.monthlyFee,
    initialCustomers: config.initialCustomers,
    newCustomersPerMonth: config.newCustomersPerMonth,
    churnRatePercent: config.churnRate,
    serverCosts: config.serverCosts,
    adSpend: config.adSpend,
    salesCommissions: config.salesCommissions,
    supportCosts: config.supportCosts,
    paymentFeePercent: config.paymentFeePercent,
    devCosts: config.devCosts,
  });

  return { config, result };
}

export async function simulateSaaSCalc(data: any) {
  await firestoreService.updateSaaSSimulation(data);
  return simulateSaaSMetrics(data);
}

export async function fetchScenarios(): Promise<FinancialScenario[]> {
  return firestoreService.getScenarios();
}

export async function fetchDebts(): Promise<Debt[]> {
  const debts: any[] = await firestoreService.getDebts();
  return debts.map((d) => {
    const schedule = generateAmortizationSchedule(
      Number(d.currentBalance || 0),
      Number(d.interestRate || 0),
      Number(d.monthlyPayment || 0)
    );

    return {
      ...d,
      totalInterestRemaining: schedule.totalInterest,
      monthsToPayoff: schedule.schedule.length,
      hasNegativeAmortization: schedule.hasNegativeAmortization,
    };
  });
}

export async function createDebt(data: any): Promise<Debt> {
  return firestoreService.addDebt({
    ...data,
    originalAmount: Number(data.originalAmount || 0),
    currentBalance: Number(data.currentBalance || 0),
    interestRate: Number(data.interestRate || 0),
    monthlyPayment: Number(data.monthlyPayment || 0),
    status: data.status || 'ACTIVE',
  });
}

export async function fetchAssets(): Promise<Asset[]> {
  return firestoreService.getAssets();
}

export async function createAsset(data: any): Promise<Asset> {
  return firestoreService.addAsset({
    ...data,
    acquisitionCost: Number(data.acquisitionCost || 0),
    currentEstimatedValue: Number(data.currentEstimatedValue || 0),
    status: data.status || 'ACTIVE',
  });
}

export async function fetchGoals(): Promise<FinancialGoal[]> {
  const goals: FinancialGoal[] = await firestoreService.getGoals();
  return goals.map((g) => {
    const percent = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
    return {
      ...g,
      percent: Math.min(100, roundMoney(percent, 1)),
    };
  });
}

export async function createGoal(data: any): Promise<FinancialGoal> {
  return firestoreService.addGoal({
    ...data,
    targetAmount: Number(data.targetAmount || 0),
    currentAmount: Number(data.currentAmount || 0),
    monthlyContribution: Number(data.monthlyContribution || 0),
    status: data.status || 'IN_PROGRESS',
  });
}

export async function simulateInverseGoal(data: any) {
  return calculateInverseGoal(data);
}

export async function fetchMarketResearch() {
  return firestoreService.getMarketResearch();
}

export async function fetchMoneyDistribution(): Promise<any> {
  return firestoreService.getMoneyDistribution();
}

export async function updateMoneyDistribution(data: any): Promise<any> {
  return firestoreService.updateMoneyDistribution(data);
}

export async function fetchAssistantInsights() {
  const accounts: FinancialAccount[] = await firestoreService.getAccounts();
  const debts: any[] = await firestoreService.getDebts();
  const products: any[] = await firestoreService.getProducts();
  const incomeSources: IncomeSource[] = await firestoreService.getIncomeSources();

  const insights: any[] = [];

  // Regla 1: Fondo de emergencia
  const emergencyAcc = accounts.find((a) => a.type === 'EMERGENCY_FUND');
  const emergencyBalance = emergencyAcc?.currentBalance || 0;
  if (emergencyBalance < 50000) {
    insights.push({
      id: 'ins-01',
      severity: 'WARNING',
      title: 'Fondo de Emergencia por debajo del umbral recomendado',
      problem: `El saldo actual del fondo de emergencia es de C$${roundMoney(emergencyBalance).toLocaleString()}, inferior a los 3 meses de gastos fijos recomendados.`,
      detectedData: `Saldo: C$${roundMoney(emergencyBalance)} | Mínimo sugerido: C$50,000`,
      cause: 'Aportes mensuales al fondo por debajo de la regla del 10% del excedente.',
      suggestedAction: 'Asignar al menos el 10% del flujo de caja mensual al Fondo de Emergencia hasta alcanzar C$50,000.',
      estimatedImpact: 'Protección contra contingencias sin necesidad de recurrir a deuda de alto costo (tarjetas).',
      priority: 'HIGH',
    });
  }

  // Regla 2: Productos con bajo margen
  products.forEach((p) => {
    const margin = p.retailPrice > 0 ? ((p.retailPrice - p.purchasePrice) / p.retailPrice) * 100 : 0;
    if (margin < 15) {
      insights.push({
        id: `ins-prod-${p.id}`,
        severity: 'CRITICAL',
        title: `Margen reducido detectado en ${p.name}`,
        problem: `El producto ${p.name} tiene un margen bruto de apenas ${roundMoney(margin, 1)}%, lo que deja poco margen para absorber fletes y comisiones.`,
        detectedData: `Precio de compra: C$${p.purchasePrice} | Venta: C$${p.retailPrice}`,
        cause: 'Incremento de costos de adquisición o política de precios por debajo de la competencia.',
        suggestedAction: `Ajustar precio de venta minorista a C$${roundMoney(p.purchasePrice * 1.25)} para garantizar un margen del 20%.`,
        estimatedImpact: `Incremento de margen bruto a +C$${roundMoney(p.purchasePrice * 0.25)} por unidad vendida.`,
        priority: 'MEDIUM',
      });
    }
  });

  // Regla 3: Deudas caras
  const highInterestDebt = debts.find((d) => d.interestRate > 24);
  if (highInterestDebt) {
    insights.push({
      id: `ins-debt-${highInterestDebt.id}`,
      severity: 'CRITICAL',
      title: `Deuda de alto interés activa: ${highInterestDebt.creditor}`,
      problem: `La deuda tiene una tasa del ${highInterestDebt.interestRate}% anual, lo que genera una carga financiera desproporcionada.`,
      detectedData: `Saldo actual: C$${highInterestDebt.currentBalance.toLocaleString()} | Tasa: ${highInterestDebt.interestRate}%`,
      cause: 'Uso de financiamiento rotativo o tarjeta de crédito sin liquidar saldo de contado.',
      suggestedAction: 'Aplicar estrategia Avalancha: destinar todo excedente libre a cancelar esta deuda primero.',
      estimatedImpact: 'Ahorro estimado de más de C$3,500 en intereses anuales.',
      priority: 'HIGH',
    });
  }

  // Regla 4: Diversificación
  if (incomeSources.length <= 2) {
    insights.push({
      id: 'ins-income-diversity',
      severity: 'INFO',
      title: 'Oportunidad de diversificación de ingresos pasivos',
      problem: 'La economía personal depende fuertemente de salarios laborales activos.',
      detectedData: `Fuentes actuales: ${incomeSources.map((s) => s.name).join(', ')}`,
      cause: 'Las utilidades de las empresas recién creadas aún están en fase de reinversión.',
      suggestedAction: 'Escalar las ventas de Pos-Code SaaS y Microferretería para lograr que aporten el 40% del ingreso total.',
      estimatedImpact: 'Mayor resiliencia financiera y menor dependencia laboral.',
      priority: 'LOW',
    });
  }

  return insights;
}

export async function fetchDashboard(businessId = 'ALL', currency: CurrencyType = 'NIO') {
  const currentExchangeRate = 36.6243;
  const isUSD = currency === 'USD';
  const cFactor = isUSD ? 1 / currentExchangeRate : 1;

  const accounts: FinancialAccount[] = await firestoreService.getAccounts();
  const incomeSources: IncomeSource[] = await firestoreService.getIncomeSources();
  const transactions: any[] = await firestoreService.getTransactions();
  const businesses: Business[] = await firestoreService.getBusinesses();
  const assets: Asset[] = await firestoreService.getAssets();
  const debts: any[] = await firestoreService.getDebts();
  const goals: FinancialGoal[] = await firestoreService.getGoals();
  const categories: ExpenseCategory[] = await firestoreService.getExpenseCategories();

  // Filtrado de cuentas
  const filteredAccounts = businessId !== 'ALL'
    ? accounts.filter((a) => a.businessId === businessId)
    : accounts;

  let totalCashNIO = 0;
  let emergencyFundNIO = 0;
  let savingsNIO = 0;

  filteredAccounts.forEach((acc) => {
    const bal = acc.currency === 'USD' ? acc.currentBalance * currentExchangeRate : acc.currentBalance;
    totalCashNIO += bal;
    if (acc.type === 'EMERGENCY_FUND') emergencyFundNIO += bal;
    if (acc.type === 'SAVINGS') savingsNIO += bal;
  });

  // Ingresos personales recurrentes
  let personalMonthlyIncomeNIO = 0;
  incomeSources.forEach((inc) => {
    const amt = inc.currency === 'USD' ? inc.amount * currentExchangeRate : inc.amount;
    personalMonthlyIncomeNIO += amt;
  });

  // Transacciones
  const filteredTxs = businessId !== 'ALL'
    ? transactions.filter((t) => t.businessId === businessId)
    : transactions;

  let totalIncomeNIO = 0;
  let totalExpenseNIO = 0;
  let personalExpenseNIO = 0;
  let businessExpenseNIO = 0;
  let recurringIncomeNIO = 0;
  let extraordinaryIncomeNIO = 0;
  let cogsNIO = 0;
  let operatingCostsNIO = 0;

  filteredTxs.forEach((tx) => {
    const amtNIO = tx.amountNIO || (tx.currency === 'USD' ? tx.amount * currentExchangeRate : tx.amount);
    if (tx.type === 'INCOME') {
      totalIncomeNIO += amtNIO;
      if (tx.isRecurring) recurringIncomeNIO += amtNIO;
      if (tx.isExtraordinary) extraordinaryIncomeNIO += amtNIO;
    } else if (tx.type === 'EXPENSE') {
      totalExpenseNIO += amtNIO;
      if (tx.businessId) {
        businessExpenseNIO += amtNIO;
        operatingCostsNIO += amtNIO;
      } else {
        personalExpenseNIO += amtNIO;
      }
    }
  });

  // Activos y Pasivos
  let totalAssetsNIO = 0;
  assets.forEach((a) => {
    const val = a.currency === 'USD' ? a.currentEstimatedValue * currentExchangeRate : a.currentEstimatedValue;
    totalAssetsNIO += val;
  });
  totalAssetsNIO += totalCashNIO;

  let totalDebtsNIO = 0;
  debts.forEach((d) => {
    const val = d.currency === 'USD' ? d.currentBalance * currentExchangeRate : d.currentBalance;
    totalDebtsNIO += val;
  });

  const netWorthNIO = totalAssetsNIO - totalDebtsNIO;
  const freeCashFlowNIO = totalIncomeNIO - totalExpenseNIO;
  const grossProfitNIO = totalIncomeNIO - cogsNIO;
  const operatingProfitNIO = grossProfitNIO - operatingCostsNIO;
  const netProfitNIO = operatingProfitNIO - (totalExpenseNIO - operatingCostsNIO - cogsNIO);

  // Rentabilidad por negocio
  const businessProfitability = businesses.map((b) => {
    const bTxs = transactions.filter((t) => t.businessId === b.id);
    const inc = bTxs.filter((t) => t.type === 'INCOME').reduce((sum, t) => sum + (t.amountNIO || t.amount), 0);
    const exp = bTxs.filter((t) => t.type === 'EXPENSE').reduce((sum, t) => sum + (t.amountNIO || t.amount), 0);
    const profit = inc - exp;
    const margin = inc > 0 ? (profit / inc) * 100 : 0;

    return {
      id: b.id,
      name: b.name,
      commercialName: b.commercialName,
      industry: b.industry,
      incomeNIO: roundMoney(inc * cFactor),
      expenseNIO: roundMoney(exp * cFactor),
      profitNIO: roundMoney(profit * cFactor),
      marginPercent: roundMoney(margin, 2),
    };
  });

  // Progreso de Metas
  const goalsProgress = goals.map((g) => {
    const targetNIO = g.currency === 'USD' ? g.targetAmount * currentExchangeRate : g.targetAmount;
    const currentNIO = g.currency === 'USD' ? g.currentAmount * currentExchangeRate : g.currentAmount;
    const percent = targetNIO > 0 ? (currentNIO / targetNIO) * 100 : 0;

    return {
      id: g.id,
      name: g.name,
      targetAmount: roundMoney(isUSD ? targetNIO / currentExchangeRate : targetNIO),
      currentAmount: roundMoney(isUSD ? currentNIO / currentExchangeRate : currentNIO),
      currency: isUSD ? 'USD' : 'NIO',
      percent: Math.min(100, roundMoney(percent, 2)),
      priority: g.priority,
      deadline: g.deadline,
    };
  });

  // Categorías de gastos para el gráfico de dona
  const spendingByCategory = categories
    .map((c) => {
      const spent = transactions
        .filter((t) => t.categoryId === c.id)
        .reduce((sum, t) => sum + (t.amountNIO || t.amount || 0), 0);
      return {
        id: c.id,
        name: c.name,
        spentNIO: roundMoney(spent * cFactor),
        color: c.color || '#10B981',
        budgetNIO: roundMoney(c.monthlyBudget * cFactor),
      };
    })
    .filter((c) => c.spentNIO > 0 || c.budgetNIO > 0)
    .sort((a, b) => b.spentNIO - a.spentNIO);

  // Evolución mensual para gráficos
  const cashFlowHistory = [
    { month: 'Jul 2025', income: roundMoney(24500 * cFactor), expenses: roundMoney(14200 * cFactor), netWorth: roundMoney(785000 * cFactor) },
    { month: 'Ago 2025', income: roundMoney(26800 * cFactor), expenses: roundMoney(15400 * cFactor), netWorth: roundMoney(796400 * cFactor) },
    { month: 'Sep 2025', income: roundMoney(25900 * cFactor), expenses: roundMoney(16100 * cFactor), netWorth: roundMoney(806200 * cFactor) },
    { month: 'Oct 2025', income: roundMoney(28400 * cFactor), expenses: roundMoney(15800 * cFactor), netWorth: roundMoney(818800 * cFactor) },
    { month: 'Nov 2025', income: roundMoney(30200 * cFactor), expenses: roundMoney(17200 * cFactor), netWorth: roundMoney(831800 * cFactor) },
    { month: 'Dic 2025', income: roundMoney(35600 * cFactor), expenses: roundMoney(19500 * cFactor), netWorth: roundMoney(847900 * cFactor) },
  ];

  const recentTransactions = filteredTxs.slice(0, 8).map((tx) => ({
    ...tx,
    account: accounts.find((a) => a.id === tx.accountId),
    category: categories.find((c) => c.id === tx.categoryId),
    business: businesses.find((b) => b.id === tx.businessId),
  }));

  return {
    currency: isUSD ? 'USD' : 'NIO',
    exchangeRate: currentExchangeRate,
    summary: {
      personalMonthlyIncome: roundMoney(personalMonthlyIncomeNIO * cFactor),
      totalIncome: roundMoney(totalIncomeNIO * cFactor),
      recurringIncome: roundMoney(recurringIncomeNIO * cFactor),
      extraordinaryIncome: roundMoney(extraordinaryIncomeNIO * cFactor),
      personalExpense: roundMoney(personalExpenseNIO * cFactor),
      businessExpense: roundMoney(businessExpenseNIO * cFactor),
      totalExpense: roundMoney(totalExpenseNIO * cFactor),
      operatingCosts: roundMoney(operatingCostsNIO * cFactor),
      cogs: roundMoney(cogsNIO * cFactor),
      grossProfit: roundMoney(grossProfitNIO * cFactor),
      operatingProfit: roundMoney(operatingProfitNIO * cFactor),
      netProfit: roundMoney(netProfitNIO * cFactor),
      freeCashFlow: roundMoney(freeCashFlowNIO * cFactor),
      cashAvailable: roundMoney(totalCashNIO * cFactor),
      totalAssets: roundMoney(totalAssetsNIO * cFactor),
      totalDebts: roundMoney(totalDebtsNIO * cFactor),
      netWorth: roundMoney(netWorthNIO * cFactor),
      emergencyFund: roundMoney(emergencyFundNIO * cFactor),
      savings: roundMoney(savingsNIO * cFactor),
      accountsReceivable: 0,
      accountsPayable: 0,
    },
    businessProfitability,
    goalsProgress,
    spendingByCategory,
    cashFlowHistory,
    recentTransactions,
  };
}
