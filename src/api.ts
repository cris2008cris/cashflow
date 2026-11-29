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

export async function updateProduct(id: string, data: any): Promise<Product | null> {
  const updates: any = { ...data };
  if ('purchasePrice' in data) updates.purchasePrice = Number(data.purchasePrice || 0);
  if ('retailPrice' in data) updates.retailPrice = Number(data.retailPrice || 0);
  if ('stock' in data) updates.stock = Number(data.stock || 0);
  if ('minStock' in data) updates.minStock = Number(data.minStock || 0);
  if ('maxStock' in data) updates.maxStock = Number(data.maxStock || 0);
  if ('estDailySales' in data) updates.estDailySales = Number(data.estDailySales || 1);
  if ('transportCost' in data) updates.transportCost = Number(data.transportCost || 0);
  if ('importTax' in data) updates.importTax = Number(data.importTax || 0);
  if ('packagingCost' in data) updates.packagingCost = Number(data.packagingCost || 0);
  if ('otherCosts' in data) updates.otherCosts = Number(data.otherCosts || 0);
  return firestoreService.updateProduct(id, updates) as any;
}

export async function deleteProduct(id: string): Promise<boolean> {
  return firestoreService.deleteProduct(id);
}

export async function updateBusiness(id: string, data: any): Promise<Business | null> {
  return firestoreService.updateBusiness(id, data) as any;
}

export async function deleteBusiness(id: string): Promise<boolean> {
  return firestoreService.deleteBusiness(id);
}

export async function updateAccount(id: string, data: any): Promise<FinancialAccount | null> {
  const updates: any = { ...data };
  if ('currentBalance' in data) updates.currentBalance = Number(data.currentBalance || 0);
  if ('initialBalance' in data) updates.initialBalance = Number(data.initialBalance || 0);
  return firestoreService.updateAccount(id, updates) as any;
}

export async function deleteAccount(id: string): Promise<boolean> {
  return firestoreService.deleteAccount(id);
}

export async function updateIncomeSource(id: string, data: any): Promise<IncomeSource | null> {
  const updates: any = { ...data };
  if ('amount' in data) updates.amount = Number(data.amount || 0);
  return firestoreService.updateIncomeSource(id, updates) as any;
}

export async function deleteIncomeSource(id: string): Promise<boolean> {
  return firestoreService.deleteIncomeSource(id);
}

export async function updateExpenseCategory(id: string, data: any): Promise<ExpenseCategory | null> {
  const updates: any = { ...data };
  if ('monthlyBudget' in data) updates.monthlyBudget = Number(data.monthlyBudget || 0);
  if ('spent' in data) updates.spent = Number(data.spent || 0);
  return firestoreService.updateExpenseCategory(id, updates) as any;
}

export async function updateDebt(id: string, data: any): Promise<Debt | null> {
  const updates: any = { ...data };
  if ('currentBalance' in data) updates.currentBalance = Number(data.currentBalance || 0);
  if ('originalAmount' in data) updates.originalAmount = Number(data.originalAmount || 0);
  if ('monthlyPayment' in data) updates.monthlyPayment = Number(data.monthlyPayment || 0);
  if ('interestRate' in data) updates.interestRate = Number(data.interestRate || 0);
  return firestoreService.updateDebt(id, updates) as any;
}

export async function deleteDebt(id: string): Promise<boolean> {
  return firestoreService.deleteDebt(id);
}

export async function updateAsset(id: string, data: any): Promise<Asset | null> {
  const updates: any = { ...data };
  if ('currentEstimatedValue' in data) updates.currentEstimatedValue = Number(data.currentEstimatedValue || 0);
  if ('acquisitionCost' in data) updates.acquisitionCost = Number(data.acquisitionCost || 0);
  return firestoreService.updateAsset(id, updates) as any;
}

export async function deleteAsset(id: string): Promise<boolean> {
  return firestoreService.deleteAsset(id);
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

export async function updateGoal(id: string, data: any): Promise<FinancialGoal | null> {
  const updates: any = { ...data };
  if ('targetAmount' in data) updates.targetAmount = Number(data.targetAmount || 0);
  if ('currentAmount' in data) updates.currentAmount = Number(data.currentAmount || 0);
  if ('monthlyContribution' in data) updates.monthlyContribution = Number(data.monthlyContribution || 0);
  return firestoreService.updateGoal(id, updates) as any;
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
      problem: `El saldo actual del fondo de emergencia es de C$${roundMoney(emergencyBalance).toLocaleString()}, inferior a los 3 meses de gastos fijos recomendados (C$50,000).`,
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

  // Regla 3: Deudas caras (Banpro u otros pasivos > 20% TEA)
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

  // Regla 4: Concentración excesiva de capital en una sola entidad
  const totalLiquid = accounts.reduce((sum, a) => sum + (a.currentBalance || 0), 0);
  const lafiseAccount = accounts.find((a) => (a.institution || a.name || '').toLowerCase().includes('lafise'));
  if (totalLiquid > 0 && lafiseAccount && (lafiseAccount.currentBalance / totalLiquid) > 0.6) {
    insights.push({
      id: 'ins-bank-concentration',
      severity: 'WARNING',
      title: 'Concentración excesiva de liquidez en Banco Lafise',
      problem: `Más del ${roundMoney((lafiseAccount.currentBalance / totalLiquid) * 100, 1)}% de la liquidez total está en una sola entidad financiera.`,
      detectedData: `Saldo Lafise: C$${lafiseAccount.currentBalance.toLocaleString()} (${roundMoney((lafiseAccount.currentBalance / totalLiquid) * 100)}% del total)`,
      cause: 'Falta de distribución estratégica de tesorería institucional y reservas.',
      suggestedAction: 'Distribuir excedentes entre BAC Credomatic y Banpro para diversificar riesgo operativo e institucional.',
      estimatedImpact: 'Mitigación de riesgo de indisponibilidad temporal por bloqueo o fallas de plataforma bancaria.',
      priority: 'MEDIUM',
    });
  }

  // Regla 5: Descalce cambiario y protección contra devaluación
  const usdAccounts = accounts.filter((a) => a.currency === 'USD');
  const usdBalance = usdAccounts.reduce((sum, a) => sum + (a.currentBalance || 0), 0);
  if (usdBalance < 1000) {
    insights.push({
      id: 'ins-forex-mismatch',
      severity: 'WARNING',
      title: 'Exposición cambiaria: Baja tenencia de reservas en Dólares (USD)',
      problem: 'Menos de $1,000 USD en reservas líquidas mientras existen costos de servidores e insumos cotizados en divisas.',
      detectedData: `Reserva USD actual: $${usdBalance.toFixed(2)} USD`,
      cause: 'Cobranza y facturación predominantemente en Córdobas sin conversión periódica de resguardo.',
      suggestedAction: 'Establecer compra periódica de $100-$200 USD mensuales para crear un escudo cambiario ante cualquier deslizamiento.',
      estimatedImpact: 'Cobertura del 100% de los costos de infraestructura Cloud (Hetzner, AWS) contra fluctuaciones de tipo de cambio.',
      priority: 'MEDIUM',
    });
  }

  // Regla 6: Alta dependencia de ingresos salariales activos
  const salaryIncome = incomeSources
    .filter((s) => s.type === 'SALARY' || s.name.toLowerCase().includes('alcaldia') || s.name.toLowerCase().includes('universidad'))
    .reduce((sum, s) => sum + (s.amount || 0), 0);
  const totalIncome = incomeSources.reduce((sum, s) => sum + (s.amount || 0), 0);
  if (totalIncome > 0 && (salaryIncome / totalIncome) > 0.5) {
    insights.push({
      id: 'ins-salary-dependence',
      severity: 'WARNING',
      title: 'Alta dependencia de salario activo personal (>50%)',
      problem: `Los empleos fijos (Alcaldía C$9,600 y Universidad C$8,000) representan el ${roundMoney((salaryIncome / totalIncome) * 100, 1)}% de los ingresos totales.`,
      detectedData: `Ingreso laboral: C$${salaryIncome.toLocaleString()} / Total: C$${totalIncome.toLocaleString()}`,
      cause: 'Los negocios propios aún no alcanzan la escala necesaria para reemplazar los ingresos por tiempo laboral.',
      suggestedAction: 'Acelerar el plan de captación de Pos-Code SaaS hasta alcanzar 50 comercios activos (C$37,500/mes).',
      estimatedImpact: 'Reducción de la dependencia laboral por debajo del 30%, facilitando la transición a dedicación completa.',
      priority: 'HIGH',
    });
  }

  // Regla 7: Capital Ocioso sin rentabilidad
  const checkingAccounts = accounts.filter((a) => a.type === 'CHECKING' || a.type === 'WALLET');
  const idleBalance = checkingAccounts.reduce((sum, a) => sum + (a.currentBalance || 0), 0);
  if (idleBalance > 20000) {
    insights.push({
      id: 'ins-idle-capital',
      severity: 'INFO',
      title: 'Capital ocioso disponible para optimización de tesorería',
      problem: `Se mantienen C$${idleBalance.toLocaleString()} en cuentas corrientes con tasa de interés del 0%.`,
      detectedData: `Saldo disponible ocioso: C$${idleBalance.toLocaleString()}`,
      cause: 'Acumulación de flujos de cobranza no canalizados a compras mayoristas o inversiones líquidas.',
      suggestedAction: 'Aprovechar compras por volumen de cemento o alambre en Ferretería para capturar margen del 28-35% en 30 días.',
      estimatedImpact: 'Rendimiento comercial proyectado de +C$4,500 en rotación de 45 días.',
      priority: 'LOW',
    });
  }

  // Regla 8: Cobertura de servicio de la deuda (DTI)
  const totalMonthlyDebtService = debts.reduce((sum, d) => sum + (d.monthlyPayment || 0), 0);
  if (totalIncome > 0 && (totalMonthlyDebtService / totalIncome) > 0.25) {
    insights.push({
      id: 'ins-debt-service-ratio',
      severity: 'CRITICAL',
      title: 'Ratio de servicio de deuda (DTI) en zona de precaución',
      problem: `El servicio mensual de pasivos (C$${totalMonthlyDebtService.toLocaleString()}) absorbe el ${roundMoney((totalMonthlyDebtService / totalIncome) * 100, 1)}% del flujo bruto.`,
      detectedData: `Cuota mensual deudas: C$${totalMonthlyDebtService.toLocaleString()} | Ingreso: C$${totalIncome.toLocaleString()}`,
      cause: 'Cuotas concentradas en plazos cortos con tasas de interés superiores al 18%.',
      suggestedAction: 'Prepagar capital de Banpro con utilidades de ventas extraordinarias para reducir la cuota mensual en C$1,850.',
      estimatedImpact: 'Liberación inmediata de flujo de caja libre mensual para reinversión.',
      priority: 'HIGH',
    });
  }

  // Regla 9: Oportunidad de expansión B2B en Pos-Code SaaS
  insights.push({
    id: 'ins-saas-scaling',
    severity: 'INFO',
    title: 'Oportunidad de Escalamiento: Pos-Code SaaS',
    problem: 'El software POS cuenta con validación técnica y comercial pero opera por debajo de su capacidad de mercado.',
    detectedData: 'Clientes actuales: 12 comercios | Mercado potencial inmediato: 150 ferreterías y abarroterías locales',
    cause: 'Falta de embudo comercial formal y demostraciones activas en campo.',
    suggestedAction: 'Ejecutar campaña B2B ofreciendo 14 días de prueba gratuita y migración de inventario sin costo.',
    estimatedImpact: 'Incremento proyectado de +C$18,000/mes en ingresos recurrentes predecibles (MRR).',
    priority: 'MEDIUM',
  });

  // Regla 10: Optimización de descuentos por pronto pago a proveedores
  insights.push({
    id: 'ins-supplier-discounts',
    severity: 'INFO',
    title: 'Descuento por Pronto Pago: Oportunidad con CEMEX y Pinturas SUR',
    problem: 'Las compras a distribuidores se realizan a precio de lista estándar de contado contra entrega.',
    detectedData: 'Volumen mensual compras ferretería: C$35,000+ | Descuento pronto pago disponible: 4-6%',
    cause: 'No se ha solicitado línea de crédito comercial con descuento a 10 días.',
    suggestedAction: 'Negociar pago en 7 días calendario a cambio de descuento del 5% en facturación de cemento y zinc.',
    estimatedImpact: 'Ahorro directo de C$1,750 a C$2,100 mensuales en costo de ventas.',
    priority: 'LOW',
  });

  // Regla 11: Rotación de inventario en ferretería
  insights.push({
    id: 'ins-inventory-turnover',
    severity: 'WARNING',
    title: 'Rotación lenta detectada en categorías de baja demanda',
    problem: 'Artículos de fontanería pesada y accesorios eléctricos especializados tienen más de 75 días en bodega.',
    detectedData: 'Capital inmovilizado en stock de baja rotación: C$18,400',
    cause: 'Adquisición de lotes completos sin pedido previo de clientes institucionales.',
    suggestedAction: 'Lanzar combo promocional de remodelación con instaladores locales para liquidar stock al costo + 5%.',
    estimatedImpact: 'Recuperación de C$18,400 en capital de trabajo líquido para reinvertir en cemento y varilla.',
    priority: 'MEDIUM',
  });

  // Regla 12: Índice de Libertad Financiera en fase de construcción
  insights.push({
    id: 'ins-freedom-index',
    severity: 'INFO',
    title: 'Monitoreo de Libertad Financiera V3.0',
    problem: 'Los ingresos puramente pasivos (sin horas del titular) cubren actualmente el 18% del costo de vida básico.',
    detectedData: 'Índice de Libertad actual: 18.2% | Meta Etapa 1: 50% (C$15,000/mes pasivo)',
    cause: 'El portafolio se encuentra en fase de acumulación activa y pago acelerado de pasivos.',
    suggestedAction: 'Consolidar el fondo de emergencia a C$50,000 y dirigir el 100% del excedente libre al SaaS y stock ferretero.',
    estimatedImpact: 'Alcanzar el 50% de libertad financiera en un horizonte estimado de 18 meses.',
    priority: 'MEDIUM',
  });

  // Regla 13: Cuello de botella operacional del titular
  insights.push({
    id: 'ins-founder-bottleneck',
    severity: 'WARNING',
    title: 'Cuello de botella en la operación física de la ferretería',
    problem: 'El fundador dedica 14 horas semanales a atención de mostrador y despacho físico.',
    detectedData: 'Horas semanales titular: 79 hrs totales en todas las actividades',
    cause: 'Inexistencia de un colaborador de medio tiempo para despacho y cobranza física.',
    suggestedAction: 'Contratar asistente de mostrador por C$75/hora durante 10 hrs semanales para liberar tiempo estratégico.',
    estimatedImpact: 'Liberación de 43 horas mensuales del titular para cerrar ventas de software y asesoría TI de alto valor.',
    priority: 'MEDIUM',
  });

  // Regla 14: Fondo de amortización y reposición tecnológica
  insights.push({
    id: 'ins-tech-replacement',
    severity: 'INFO',
    title: 'Fondo de reposición tecnológica para equipos y servidores',
    problem: 'No existe una provisión contable separada para reemplazo de laptops de desarrollo y equipos de red.',
    detectedData: 'Valor en libros de equipos activos: C$68,000 | Vida útil remanente estimada: 24 meses',
    cause: 'La depreciación se calcula pero no se aparta en cuenta de tesorería líquida.',
    suggestedAction: 'Apartar C$1,200 mensuales en subcuenta contable de Reserva de Reposición de Activos.',
    estimatedImpact: 'Renovación de infraestructura sin descapitalizar la empresa ni acudir a crédito bancario.',
    priority: 'LOW',
  });

  // Regla 15: Simulación de cese laboral voluntario
  insights.push({
    id: 'ins-job-transition',
    severity: 'INFO',
    title: 'Preparación para eventual cese en Alcaldía Municipal',
    problem: 'La renuncia voluntaria al empleo de C$9,600 requiere un colchón de seguridad de 6 meses de gastos fijos.',
    detectedData: 'Costo de vida básico mensual: C$18,500 | Cobertura actual del fondo: 2.1 meses',
    cause: 'El fondo de emergencia aún no alcanza los C$110,000 requeridos para transición laboral sin sobresaltos.',
    suggestedAction: 'Mantener el empleo mientras se construye el fondo y el MRR de Pos-Code alcanza C$25,000/mes.',
    estimatedImpact: 'Transición laboral con 100% de certidumbre patrimonial y cero estrés de flujo de caja.',
    priority: 'HIGH',
  });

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
