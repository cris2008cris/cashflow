import express, { Request, Response } from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma';
import {
  calculateProductFinancials,
  simulateBusinessPlan,
  simulateSaaSMetrics,
  generateAmortizationSchedule,
  calculateInverseGoal,
} from './common/financial-math';
import { roundMoney, toDecimal } from './common/decimal-utils';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'finempire360_secret_key';

app.use(cors());
app.use(express.json());

// Middleware de autenticación simple para desarrollo y producción
const authMiddleware = async (req: Request, res: Response, next: Function) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      (req as any).userId = decoded.userId;
    } else {
      // Usuario por defecto si no se pasa token en desarrollo
      const defaultUser = await prisma.user.findFirst();
      (req as any).userId = defaultUser?.id;
    }
    next();
  } catch (error) {
    const defaultUser = await prisma.user.findFirst();
    (req as any).userId = defaultUser?.id;
    next();
  }
};

app.use(authMiddleware);

// --- 1. HEALTH & METADATA ---
app.get('/api/health', async (req: Request, res: Response) => {
  const usersCount = await prisma.user.count();
  const businessesCount = await prisma.business.count();
  const currentRate = await prisma.exchangeRate.findFirst({
    where: { isCurrent: true },
    orderBy: { date: 'desc' },
  });

  res.json({
    status: 'ONLINE',
    system: 'FinEmpire 360 API',
    version: '1.0.0',
    region: 'Nicaragua',
    timezone: 'America/Managua',
    defaultCurrency: 'NIO',
    exchangeRate: currentRate?.rate || 36.6243,
    database: 'CONNECTED',
    records: { users: usersCount, businesses: businessesCount },
  });
});

// --- 2. AUTHENTICATION ---
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      mainCurrency: user.mainCurrency,
      secondaryCurrency: user.secondaryCurrency,
    },
  });
});

app.get('/api/auth/me', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, mainCurrency: true, secondaryCurrency: true },
  });
  res.json(user);
});

// --- 3. DASHBOARD CONSOLIDADO EJECUTIVO (Sección 4) ---
app.get('/api/dashboard', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { businessId, currency = 'NIO' } = req.query;

  const rateRecord = await prisma.exchangeRate.findFirst({
    where: { isCurrent: true },
    orderBy: { date: 'desc' },
  });
  const currentExchangeRate = rateRecord?.rate || 36.6243;

  // Filtrado opcional por negocio
  const businessFilter = businessId && businessId !== 'ALL' ? { businessId: String(businessId) } : {};

  // Cuentas financieras
  const accounts = await prisma.financialAccount.findMany({
    where: { userId, ...businessFilter, isActive: true },
  });

  let totalCashNIO = 0;
  let emergencyFundNIO = 0;
  let savingsNIO = 0;

  accounts.forEach((acc) => {
    const balNIO = acc.currency === 'USD' ? acc.currentBalance * currentExchangeRate : acc.currentBalance;
    totalCashNIO += balNIO;
    if (acc.type === 'EMERGENCY_FUND') emergencyFundNIO += balNIO;
    if (acc.type === 'SAVINGS') savingsNIO += balNIO;
  });

  // Ingresos personales recurrentes
  const incomeSources = await prisma.incomeSource.findMany({
    where: { userId, isActive: true },
  });
  let personalMonthlyIncomeNIO = 0;
  incomeSources.forEach((inc) => {
    const amtNIO = inc.currency === 'USD' ? inc.amount * currentExchangeRate : inc.amount;
    personalMonthlyIncomeNIO += amtNIO;
  });

  // Transacciones
  const transactions = await prisma.transaction.findMany({
    where: { userId, ...businessFilter },
    include: { category: true, business: true, account: true },
    orderBy: { date: 'desc' },
  });

  let totalIncomeNIO = 0;
  let totalExpenseNIO = 0;
  let personalExpenseNIO = 0;
  let businessExpenseNIO = 0;
  let recurringIncomeNIO = 0;
  let extraordinaryIncomeNIO = 0;
  let cogsNIO = 0;
  let operatingCostsNIO = 0;

  transactions.forEach((tx) => {
    if (tx.type === 'INCOME') {
      totalIncomeNIO += tx.amountNIO;
      if (tx.isRecurring) recurringIncomeNIO += tx.amountNIO;
      if (tx.isExtraordinary) extraordinaryIncomeNIO += tx.amountNIO;
    } else if (tx.type === 'EXPENSE') {
      totalExpenseNIO += tx.amountNIO;
      if (tx.businessId) {
        businessExpenseNIO += tx.amountNIO;
        operatingCostsNIO += tx.amountNIO;
      } else {
        personalExpenseNIO += tx.amountNIO;
      }
    }
  });

  // Activos y Pasivos (Sección 14)
  const assets = await prisma.asset.findMany({
    where: { userId, ...businessFilter, status: 'ACTIVE' },
  });
  let totalAssetsNIO = 0;
  assets.forEach((a) => {
    const valNIO = a.currency === 'USD' ? a.currentEstimatedValue * currentExchangeRate : a.currentEstimatedValue;
    totalAssetsNIO += valNIO;
  });
  // Sumar efectivo en cuentas a los activos
  totalAssetsNIO += totalCashNIO;

  const debts = await prisma.debt.findMany({
    where: { userId, ...businessFilter, status: 'ACTIVE' },
  });
  let totalDebtsNIO = 0;
  debts.forEach((d) => {
    const dNIO = d.currency === 'USD' ? d.currentBalance * currentExchangeRate : d.currentBalance;
    totalDebtsNIO += dNIO;
  });

  const netWorthNIO = totalAssetsNIO - totalDebtsNIO;
  const freeCashFlowNIO = totalIncomeNIO - totalExpenseNIO;
  const grossProfitNIO = totalIncomeNIO - cogsNIO;
  const operatingProfitNIO = grossProfitNIO - operatingCostsNIO;
  const netProfitNIO = operatingProfitNIO - (totalExpenseNIO - operatingCostsNIO - cogsNIO);

  // Factor de conversión a USD si corresponde
  const isUSD = currency === 'USD';
  const cFactor = isUSD ? 1 / currentExchangeRate : 1;

  // Empresas y rentabilidad
  const businesses = await prisma.business.findMany({
    where: { userId },
    include: { products: true, accounts: true },
  });

  const businessProfitability = businesses.map((b) => {
    const bTxs = transactions.filter((t) => t.businessId === b.id);
    const inc = bTxs.filter((t) => t.type === 'INCOME').reduce((sum, t) => sum + t.amountNIO, 0);
    const exp = bTxs.filter((t) => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amountNIO, 0);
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
  const goals = await prisma.financialGoal.findMany({
    where: { userId, ...businessFilter },
    orderBy: { deadline: 'asc' },
  });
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
  const categories = await prisma.expenseCategory.findMany({
    where: { userId },
    include: { transactions: true },
  });
  const spendingByCategory = categories
    .map((c) => {
      const spent = c.transactions.reduce((sum, t) => sum + t.amountNIO, 0);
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

  // Evolución mensual para gráficos (últimos 6 meses)
  const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const cashFlowHistory = [
    { month: 'Jul 2025', income: 24500, expenses: 14200, netWorth: 785000 },
    { month: 'Ago 2025', income: 26800, expenses: 15400, netWorth: 796400 },
    { month: 'Sep 2025', income: 25900, expenses: 16100, netWorth: 806200 },
    { month: 'Oct 2025', income: 28400, expenses: 15800, netWorth: 818800 },
    { month: 'Nov 2025', income: 30200, expenses: 17200, netWorth: 831800 },
    { month: 'Dic 2025', income: 35600, expenses: 19500, netWorth: 847900 },
  ];

  // Si la moneda solicitada es USD, convertir los totales

  res.json({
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
    recentTransactions: transactions.slice(0, 8),
  });
});

// --- 4. FINANZAS PERSONALES (Sección 5) ---
app.get('/api/personal-finance', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const incomeSources = await prisma.incomeSource.findMany({ where: { userId } });
  const expenseCategories = await prisma.expenseCategory.findMany({
    where: { userId },
    include: { transactions: true },
  });

  const categoriesWithSpent = expenseCategories.map((c) => {
    const spent = c.transactions.reduce((sum, t) => sum + t.amountNIO, 0);
    const available = Math.max(0, c.monthlyBudget - spent);
    const exceeded = Math.max(0, spent - c.monthlyBudget);
    const percentUsed = c.monthlyBudget > 0 ? (spent / c.monthlyBudget) * 100 : 0;
    return {
      ...c,
      spent: roundMoney(spent),
      available: roundMoney(available),
      exceeded: roundMoney(exceeded),
      percentUsed: roundMoney(percentUsed, 1),
    };
  });

  res.json({
    incomeSources,
    expenseCategories: categoriesWithSpent,
  });
});

app.post('/api/income-sources', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const item = await prisma.incomeSource.create({
    data: { ...req.body, userId },
  });
  res.json(item);
});

app.put('/api/income-sources/:id', async (req: Request, res: Response) => {
  const item = await prisma.incomeSource.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json(item);
});

app.delete('/api/income-sources/:id', async (req: Request, res: Response) => {
  await prisma.incomeSource.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

app.post('/api/expense-categories', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const item = await prisma.expenseCategory.create({
    data: { ...req.body, userId },
  });
  res.json(item);
});

app.put('/api/expense-categories/:id', async (req: Request, res: Response) => {
  const item = await prisma.expenseCategory.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json(item);
});

app.delete('/api/expense-categories/:id', async (req: Request, res: Response) => {
  await prisma.expenseCategory.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

// --- 5. CUENTAS FINANCIERAS Y TRANSFERENCIAS (Sección 6) ---
app.get('/api/accounts', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const accounts = await prisma.financialAccount.findMany({
    where: { userId },
    include: { business: true },
    orderBy: { createdAt: 'asc' },
  });
  res.json(accounts);
});

app.post('/api/accounts', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const account = await prisma.financialAccount.create({
    data: {
      ...req.body,
      userId,
      currentBalance: req.body.initialBalance || 0,
    },
  });
  res.json(account);
});

app.put('/api/accounts/:id', async (req: Request, res: Response) => {
  const account = await prisma.financialAccount.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json(account);
});

app.delete('/api/accounts/:id', async (req: Request, res: Response) => {
  await prisma.financialAccount.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

app.post('/api/transfers', async (req: Request, res: Response) => {
  const { sourceAccountId, destinationAccountId, amount, notes } = req.body;
  const source = await prisma.financialAccount.findUnique({ where: { id: sourceAccountId } });
  const destination = await prisma.financialAccount.findUnique({ where: { id: destinationAccountId } });

  if (!source || !destination) {
    return res.status(404).json({ error: 'Cuentas no encontradas' });
  }

  const amt = Number(amount);
  if (amt <= 0) return res.status(400).json({ error: 'Monto inválido' });
  if (source.currentBalance < amt) return res.status(400).json({ error: 'Saldo insuficiente' });

  // Actualizar saldos atómicamente
  await prisma.$transaction([
    prisma.financialAccount.update({
      where: { id: sourceAccountId },
      data: { currentBalance: { decrement: amt } },
    }),
    prisma.financialAccount.update({
      where: { id: destinationAccountId },
      data: { currentBalance: { increment: amt } },
    }),
    prisma.transfer.create({
      data: {
        sourceAccountId,
        destinationAccountId,
        amount: amt,
        currency: source.currency,
        notes,
      },
    }),
  ]);

  res.json({ success: true, message: 'Transferencia realizada con éxito sin afectar P&L' });
});

// --- 6. TRANSACCIONES CRUD (Ingresos y Egresos) ---
app.get('/api/transactions', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { businessId, type, accountId } = req.query;

  const where: any = { userId };
  if (businessId && businessId !== 'ALL') where.businessId = String(businessId);
  if (type) where.type = String(type);
  if (accountId) where.accountId = String(accountId);

  const transactions = await prisma.transaction.findMany({
    where,
    include: { account: true, category: true, business: true },
    orderBy: { date: 'desc' },
  });
  res.json(transactions);
});

app.post('/api/transactions', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { accountId, amount, currency = 'NIO', type, description, categoryId, businessId, isRecurring, isExtraordinary, date } = req.body;

  const rateRecord = await prisma.exchangeRate.findFirst({
    where: { isCurrent: true },
    orderBy: { date: 'desc' },
  });
  const rate = rateRecord?.rate || 36.6243;
  const numAmount = Number(amount);

  const amountNIO = currency === 'USD' ? numAmount * rate : numAmount;
  const amountUSD = currency === 'USD' ? numAmount : numAmount / rate;

  const tx = await prisma.transaction.create({
    data: {
      userId,
      accountId,
      amount: numAmount,
      currency,
      exchangeRate: rate,
      amountNIO,
      amountUSD,
      type,
      description,
      categoryId,
      businessId,
      isRecurring: Boolean(isRecurring),
      isExtraordinary: Boolean(isExtraordinary),
      date: date ? new Date(date) : new Date(),
    },
  });

  // Ajustar saldo de la cuenta
  if (type === 'INCOME') {
    await prisma.financialAccount.update({
      where: { id: accountId },
      data: { currentBalance: { increment: numAmount } },
    });
  } else if (type === 'EXPENSE') {
    await prisma.financialAccount.update({
      where: { id: accountId },
      data: { currentBalance: { decrement: numAmount } },
    });
  }

  res.json(tx);
});

// --- 7. EMPRESAS Y NEGOCIOS ILIMITADOS (Sección 7) ---
app.get('/api/businesses', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const businesses = await prisma.business.findMany({
    where: { userId },
    include: {
      accounts: true,
      products: true,
      services: true,
      members: true,
    },
    orderBy: { createdAt: 'asc' },
  });
  res.json(businesses);
});

app.post('/api/businesses', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const business = await prisma.business.create({
    data: {
      ...req.body,
      userId,
      currentCapital: req.body.initialCapital || 0,
    },
  });
  res.json(business);
});

app.put('/api/businesses/:id', async (req: Request, res: Response) => {
  const business = await prisma.business.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json(business);
});

app.delete('/api/businesses/:id', async (req: Request, res: Response) => {
  await prisma.business.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

// --- 8. PRODUCTOS Y SERVICIOS (Sección 8) ---
app.get('/api/products', async (req: Request, res: Response) => {
  const { businessId } = req.query;
  const where: any = {};
  if (businessId && businessId !== 'ALL') where.businessId = String(businessId);

  const products = await prisma.product.findMany({
    where,
    include: { business: true },
    orderBy: { createdAt: 'desc' },
  });

  const calculatedProducts = products.map((p) => {
    const calc = calculateProductFinancials(
      {
        purchasePrice: p.purchasePrice,
        transportCost: p.transportCost,
        importTax: p.importTax,
        storageCost: p.storageCost,
        packagingCost: p.packagingCost,
        commissionCost: p.commissionCost,
        otherCosts: p.otherCosts,
        discount: p.discount,
      },
      p.retailPrice,
      p.estDailySales,
      30
    );
    return {
      ...p,
      metrics: calc,
    };
  });

  res.json(calculatedProducts);
});

app.post('/api/products', async (req: Request, res: Response) => {
  const product = await prisma.product.create({
    data: req.body,
  });
  res.json(product);
});

app.put('/api/products/:id', async (req: Request, res: Response) => {
  const product = await prisma.product.update({
    where: { id: String(req.params.id) },
    data: req.body,
  });
  res.json(product);
});

app.delete('/api/products/:id', async (req: Request, res: Response) => {
  await prisma.product.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

// --- 9. SIMULADOR INTERACTIVO DE PRODUCTOS (Sección 9) ---
app.post('/api/simulations/calculate-product', (req: Request, res: Response) => {
  const { purchasePrice, transportCost, importTax, packagingCost, otherCosts, sellingPrice, dailySales, operatingDays, fixedCosts } = req.body;
  const result = calculateProductFinancials(
    {
      purchasePrice: Number(purchasePrice || 0),
      transportCost: Number(transportCost || 0),
      importTax: Number(importTax || 0),
      packagingCost: Number(packagingCost || 0),
      otherCosts: Number(otherCosts || 0),
    },
    Number(sellingPrice || 0),
    Number(dailySales || 1),
    Number(operatingDays || 30),
    Number(fixedCosts || 0)
  );
  res.json(result);
});

// --- 10. SIMULADOR DE NEGOCIOS (Sección 10) ---
app.post('/api/simulations/business', async (req: Request, res: Response) => {
  const result = simulateBusinessPlan(req.body);
  res.json(result);
});

// --- 11. SIMULADOR SAAS POS-CODE (Sección 11) ---
app.get('/api/simulations/saas', async (req: Request, res: Response) => {
  const sim = await prisma.saaSSimulation.findFirst({
    orderBy: { createdAt: 'desc' },
  });
  const input = sim || {
    monthlyFee: 15,
    initialCustomers: 1,
    newCustomersPerMonth: 5,
    churnRate: 3.0,
    serverCosts: 50,
    adSpend: 100,
    salesCommissions: 50,
    supportCosts: 50,
    paymentFeePercent: 3.5,
    devCosts: 200,
  };
  const result = simulateSaaSMetrics({
    monthlyFee: input.monthlyFee,
    initialCustomers: input.initialCustomers,
    newCustomersPerMonth: input.newCustomersPerMonth,
    churnRatePercent: input.churnRate,
    serverCosts: input.serverCosts,
    adSpend: input.adSpend,
    salesCommissions: input.salesCommissions,
    supportCosts: input.supportCosts,
    paymentFeePercent: input.paymentFeePercent,
    devCosts: input.devCosts,
  });
  res.json({ config: input, result });
});

app.post('/api/simulations/saas', async (req: Request, res: Response) => {
  const result = simulateSaaSMetrics(req.body);
  res.json(result);
});

// --- 12. ESCENARIOS FINANCIEROS (Sección 12) ---
app.get('/api/scenarios', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const scenarios = await prisma.financialScenario.findMany({
    where: { userId },
  });
  res.json(scenarios);
});

app.post('/api/scenarios', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const scenario = await prisma.financialScenario.create({
    data: { ...req.body, userId },
  });
  res.json(scenario);
});

// --- 13. DEUDAS Y FINANCIAMIENTO (Sección 13) ---
app.get('/api/debts', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const debts = await prisma.debt.findMany({
    where: { userId },
    include: { payments: true },
  });

  const enrichedDebts = debts.map((d) => {
    const amort = generateAmortizationSchedule(d.currentBalance, d.interestRate, d.monthlyPayment);
    return {
      ...d,
      totalInterestRemaining: amort.totalInterest,
      monthsToPayoff: amort.schedule.length,
      hasNegativeAmortization: amort.hasNegativeAmortization,
      schedulePreview: amort.schedule.slice(0, 12),
    };
  });

  res.json(enrichedDebts);
});

app.post('/api/debts', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const debt = await prisma.debt.create({
    data: { ...req.body, userId },
  });
  res.json(debt);
});

app.delete('/api/debts/:id', async (req: Request, res: Response) => {
  await prisma.debt.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

// --- 14. ACTIVOS Y PATRIMONIO (Sección 14) ---
app.get('/api/assets', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const assets = await prisma.asset.findMany({
    where: { userId },
    include: { business: true },
  });
  res.json(assets);
});

app.post('/api/assets', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const asset = await prisma.asset.create({
    data: { ...req.body, userId },
  });
  res.json(asset);
});

app.delete('/api/assets/:id', async (req: Request, res: Response) => {
  await prisma.asset.delete({ where: { id: String(req.params.id) } });
  res.json({ success: true });
});

// --- 15. METAS FINANCIERAS Y SIMULADOR INVERSO (Sección 15 & 17) ---
app.get('/api/goals', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const goals = await prisma.financialGoal.findMany({
    where: { userId },
    include: { contributions: true },
    orderBy: { priority: 'desc' },
  });
  res.json(goals);
});

app.post('/api/goals', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const goal = await prisma.financialGoal.create({
    data: { ...req.body, userId },
  });
  res.json(goal);
});

app.post('/api/goals/inverse-simulation', (req: Request, res: Response) => {
  const result = calculateInverseGoal(req.body);
  res.json(result);
});

// --- 16. INTELIGENCIA COMERCIAL (Sección 19) ---
app.get('/api/market-research', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const list = await prisma.marketResearch.findMany({ where: { userId } });
  res.json(list);
});

app.post('/api/market-research', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const item = await prisma.marketResearch.create({
    data: { ...req.body, userId },
  });
  res.json(item);
});

// --- 17. REGLAS DE DISTRIBUCIÓN DEL DINERO (Sección 20) ---
app.get('/api/money-distribution', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const rule = await prisma.moneyDistributionRule.findUnique({
    where: { userId },
  });
  res.json(rule);
});

app.put('/api/money-distribution', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { reinvestmentPercent, emergencyFundPercent, goalSavingsPercent, debtPayoffPercent, personalExpensePercent, educationPercent, otherPercent } = req.body;
  const total =
    Number(reinvestmentPercent || 0) +
    Number(emergencyFundPercent || 0) +
    Number(goalSavingsPercent || 0) +
    Number(debtPayoffPercent || 0) +
    Number(personalExpensePercent || 0) +
    Number(educationPercent || 0) +
    Number(otherPercent || 0);

  if (total > 100) {
    return res.status(400).json({ error: `La suma de porcentajes es ${total}%, no puede exceder el 100%` });
  }

  const updated = await prisma.moneyDistributionRule.upsert({
    where: { userId },
    update: req.body,
    create: { ...req.body, userId },
  });
  res.json(updated);
});

// --- 18. ASISTENTE FINANCIERO INTELIGENTE (Sección 21) ---
app.get('/api/assistant/insights', async (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const accounts = await prisma.financialAccount.findMany({ where: { userId } });
  const debts = await prisma.debt.findMany({ where: { userId } });
  const products = await prisma.product.findMany();
  const txs = await prisma.transaction.findMany({ where: { userId } });

  const insights: any[] = [];

  // Regla 1: Fondo de emergencia insuficiente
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

  // Regla 2: Productos con margen bajo o negativo
  products.forEach((p) => {
    const margin = p.retailPrice > 0 ? ((p.retailPrice - p.purchasePrice) / p.retailPrice) * 100 : 0;
    if (margin < 12) {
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

  // Regla 3: Tasa de endeudamiento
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

  // Regla 4: Diversificación de ingresos
  const incomeSources = await prisma.incomeSource.findMany({ where: { userId } });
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

  res.json(insights);
});

// --- 19. CONFIGURACIÓN Y TIPOS DE CAMBIO (Sección 3 & 23) ---
app.get('/api/settings/exchange-rates', async (req: Request, res: Response) => {
  const rates = await prisma.exchangeRate.findMany({
    orderBy: { date: 'desc' },
  });
  res.json(rates);
});

app.post('/api/settings/exchange-rates', async (req: Request, res: Response) => {
  const { rate, source = 'Manual' } = req.body;
  // Desactivar anterior
  await prisma.exchangeRate.updateMany({
    data: { isCurrent: false },
  });
  const newRate = await prisma.exchangeRate.create({
    data: {
      fromCurrency: 'USD',
      toCurrency: 'NIO',
      rate: Number(rate),
      source,
      isCurrent: true,
      date: new Date(),
    },
  });
  res.json(newRate);
});

// Servir Frontend en Producción (Render / Docker / Unificado)
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistPath));

app.get('*', (req: Request, res: Response) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Endpoint no encontrado' });
  }
  const indexPath = path.join(frontendDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send('FinEmpire 360 API Activa. Frontend compilado en frontend/dist.');
    }
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 FinEmpire 360 Backend API corriendo en http://localhost:${PORT}`);
});
