import { prisma } from './prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('🌱 Sembrando datos iniciales de FinEmpire 360 (Nicaragua)...');

  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('ℹ️ Base de datos ya inicializada con datos previos. Omitiendo seed para preservar registros.');
    return;
  }

  // Limpiar datos previos si existen
  await prisma.goalContribution.deleteMany();
  await prisma.financialGoal.deleteMany();
  await prisma.debtPayment.deleteMany();
  await prisma.debt.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.service.deleteMany();
  await prisma.transfer.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.expenseCategory.deleteMany();
  await prisma.incomeSource.deleteMany();
  await prisma.financialAccount.deleteMany();
  await prisma.businessMember.deleteMany();
  await prisma.productSimulation.deleteMany();
  await prisma.businessSimulation.deleteMany();
  await prisma.saaSSimulation.deleteMany();
  await prisma.financialScenario.deleteMany();
  await prisma.marketResearch.deleteMany();
  await prisma.financialAlert.deleteMany();
  await prisma.moneyDistributionRule.deleteMany();
  await prisma.business.deleteMany();
  await prisma.exchangeRate.deleteMany();
  await prisma.user.deleteMany();

  // 1. Tipo de cambio inicial referencial (C$36.6243 por US$1)
  const exchangeRate = await prisma.exchangeRate.create({
    data: {
      fromCurrency: 'USD',
      toCurrency: 'NIO',
      rate: 36.6243,
      source: 'Banco Central de Nicaragua (Referencial)',
      isCurrent: true,
    },
  });

  // 2. Usuario Principal
  const passwordHash = await bcrypt.hash('admin123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'alex@finempire.com',
      name: 'Alex Developer',
      passwordHash,
      role: 'ADMIN',
      mainCurrency: 'NIO',
      secondaryCurrency: 'USD',
    },
  });

  // 3. Regla de Distribución de Excedente (Sección 20)
  await prisma.moneyDistributionRule.create({
    data: {
      userId: user.id,
      reinvestmentPercent: 30.0,
      emergencyFundPercent: 10.0,
      goalSavingsPercent: 60.0,
      debtPayoffPercent: 0.0,
      personalExpensePercent: 0.0,
      educationPercent: 0.0,
      otherPercent: 0.0,
      isActive: true,
    },
  });

  // 4. Tres empresas iniciales (Sección 7)
  const posCode = await prisma.business.create({
    data: {
      userId: user.id,
      name: 'Pos-Code',
      commercialName: 'Pos-Code Software & POS Cloud',
      industry: 'Software & SaaS',
      businessModel: 'Suscripción B2B (US$15/mes)',
      currency: 'USD',
      initialCapital: 3500,
      currentCapital: 6800,
      status: 'ACTIVE',
      description: 'Plataforma SaaS de punto de venta, inventario y facturación para pymes en Centroamérica.',
    },
  });

  const ferreteria = await prisma.business.create({
    data: {
      userId: user.id,
      name: 'Microferretería',
      commercialName: 'Microferretería El Roble',
      industry: 'Comercio Minorista / Ferretería',
      businessModel: 'Venta de Mostrador y Materiales de Construcción',
      currency: 'NIO',
      initialCapital: 120000,
      currentCapital: 165000,
      status: 'ACTIVE',
      description: 'Venta al detalle y por mayor de materiales de construcción, fontanería, electricidad y pinturas.',
    },
  });

  const servicios = await prisma.business.create({
    data: {
      userId: user.id,
      name: 'Servicios tecnológicos',
      commercialName: 'TechSolutions Pro Nicaragua',
      industry: 'Servicios Profesionales / TI',
      businessModel: 'Consultoría, Desarrollo de Software y Soporte Técnico',
      currency: 'NIO',
      initialCapital: 40000,
      currentCapital: 85000,
      status: 'ACTIVE',
      description: 'Desarrollo web a la medida, redes estructuradas, consultoría contable y soporte TI corporativo.',
    },
  });

  // 5. Cuentas Financieras (Sección 6)
  const cuentaCaja = await prisma.financialAccount.create({
    data: {
      userId: user.id,
      name: 'Efectivo en Caja Personal',
      type: 'PERSONAL_CASH',
      currency: 'NIO',
      initialBalance: 12500,
      currentBalance: 12500,
      institution: 'Billetera Física',
    },
  });

  const cuentaBanpro = await prisma.financialAccount.create({
    data: {
      userId: user.id,
      name: 'Billetera Digital Banpro Móvil',
      type: 'WALLET',
      currency: 'NIO',
      initialBalance: 6800,
      currentBalance: 6800,
      accountNumber: 'BP-883492',
      institution: 'Banco de la Producción (Banpro)',
    },
  });

  const cuentaBAC = await prisma.financialAccount.create({
    data: {
      userId: user.id,
      name: 'Cuenta Ahorro BAC Dólares',
      type: 'SAVINGS',
      currency: 'USD',
      initialBalance: 2500,
      currentBalance: 2500,
      accountNumber: 'BAC-USD-449102',
      institution: 'BAC Credomatic',
    },
  });

  const cuentaEmergencia = await prisma.financialAccount.create({
    data: {
      userId: user.id,
      name: 'Fondo de Emergencia',
      type: 'EMERGENCY_FUND',
      currency: 'NIO',
      initialBalance: 45000,
      currentBalance: 45000,
      institution: 'Banco Lafise',
    },
  });

  const cuentaFerreteria = await prisma.financialAccount.create({
    data: {
      userId: user.id,
      businessId: ferreteria.id,
      name: 'Caja Operativa Ferretería',
      type: 'BUSINESS_CASH',
      currency: 'NIO',
      initialBalance: 28000,
      currentBalance: 28000,
      institution: 'Caja Fuerte Local',
    },
  });

  const cuentaPosCode = await prisma.financialAccount.create({
    data: {
      userId: user.id,
      businessId: posCode.id,
      name: 'Cuenta Recaudadora Pos-Code USD',
      type: 'BANK',
      currency: 'USD',
      initialBalance: 1200,
      currentBalance: 1200,
      institution: 'Stripe / Lafise Dólares',
    },
  });

  // 6. Ingresos Personales (Sección 5: Salario Alcaldía C$9,600, Universidad C$8,000)
  await prisma.incomeSource.createMany({
    data: [
      {
        userId: user.id,
        name: 'Salario Alcaldía',
        amount: 9600,
        currency: 'NIO',
        frequency: 'MONTHLY',
        type: 'SALARY',
        isRecurring: true,
        isPersonal: true,
      },
      {
        userId: user.id,
        name: 'Salario universidad',
        amount: 8000,
        currency: 'NIO',
        frequency: 'MONTHLY',
        type: 'SALARY',
        isRecurring: true,
        isPersonal: true,
      },
      {
        userId: user.id,
        name: 'Otros ingresos',
        amount: 0,
        currency: 'NIO',
        frequency: 'MONTHLY',
        type: 'OTHER',
        isRecurring: false,
        isPersonal: true,
      },
    ],
  });

  // 7. Categorías de Gastos (Sección 5)
  const categoriesList = [
    { name: 'Alimentación', isEssential: true, isFixed: false, budget: 4500, icon: 'Utensils', color: '#10B981' },
    { name: 'Mercado', isEssential: true, isFixed: false, budget: 3500, icon: 'ShoppingCart', color: '#06B6D4' },
    { name: 'Transporte', isEssential: true, isFixed: false, budget: 1200, icon: 'Bus', color: '#3B82F6' },
    { name: 'Combustible', isEssential: true, isFixed: false, budget: 2000, icon: 'Fuel', color: '#F59E0B' },
    { name: 'Vivienda', isEssential: true, isFixed: true, budget: 5000, icon: 'Home', color: '#8B5CF6' },
    { name: 'Energía eléctrica', isEssential: true, isFixed: false, budget: 1800, icon: 'Zap', color: '#EAB308' },
    { name: 'Agua potable', isEssential: true, isFixed: true, budget: 450, icon: 'Droplet', color: '#0EA5E9' },
    { name: 'Internet', isEssential: true, isFixed: true, budget: 1200, icon: 'Wifi', color: '#6366F1' },
    { name: 'Telefonía', isEssential: true, isFixed: true, budget: 600, icon: 'Smartphone', color: '#EC4899' },
    { name: 'Salud', isEssential: true, isFixed: false, budget: 1000, icon: 'HeartPulse', color: '#EF4444' },
    { name: 'Medicamentos', isEssential: true, isFixed: false, budget: 800, icon: 'Pill', color: '#F43F5E' },
    { name: 'Ropa', isEssential: false, isFixed: false, budget: 1200, icon: 'Shirt', color: '#A855F7' },
    { name: 'Calzado', isEssential: false, isFixed: false, budget: 1000, icon: 'Footprints', color: '#D946EF' },
    { name: 'Educación', isEssential: true, isFixed: true, budget: 2500, icon: 'GraduationCap', color: '#14B8A6' },
    { name: 'Gimnasio', isEssential: false, isFixed: true, budget: 700, icon: 'Dumbbell', color: '#F97316' },
    { name: 'Entretenimiento', isEssential: false, isFixed: false, budget: 1500, icon: 'Film', color: '#84CC16' },
    { name: 'Gustos personales', isEssential: false, isFixed: false, budget: 1500, icon: 'Coffee', color: '#E11D48' },
    { name: 'Vacaciones', isEssential: false, isFixed: false, budget: 2000, icon: 'Plane', color: '#06B6D4' },
    { name: 'Mantenimiento', isEssential: true, isFixed: false, budget: 1500, icon: 'Wrench', color: '#64748B' },
    { name: 'Seguros', isEssential: true, isFixed: true, budget: 1100, icon: 'ShieldCheck', color: '#0284C7' },
    { name: 'Deudas', isEssential: true, isFixed: true, budget: 3150, icon: 'CreditCard', color: '#B91C1C' },
    { name: 'Otros', isEssential: false, isFixed: false, budget: 1000, icon: 'MoreHorizontal', color: '#475569' },
  ];

  for (const cat of categoriesList) {
    await prisma.expenseCategory.create({
      data: {
        userId: user.id,
        name: cat.name,
        isEssential: cat.isEssential,
        isFixed: cat.isFixed,
        monthlyBudget: cat.budget,
        currency: 'NIO',
        icon: cat.icon,
        color: cat.color,
      },
    });
  }

  // 8. Productos iniciales Microferretería (Sección 9)
  await prisma.product.createMany({
    data: [
      {
        businessId: ferreteria.id,
        sku: 'FER-CEM-01',
        name: 'Cemento Gris 42.5kg Canal',
        category: 'Construcción',
        brand: 'Canal',
        unit: 'BOLSA',
        currency: 'NIO',
        purchasePrice: 420,
        retailPrice: 480,
        wholesalePrice: 460,
        stock: 85,
        minStock: 20,
        maxStock: 200,
        estDailySales: 10,
        estWeeklySales: 60,
        estMonthlySales: 260,
      },
      {
        businessId: ferreteria.id,
        sku: 'FER-PIN-02',
        name: 'Pintura Látex Blanca 1 Galón Sur',
        category: 'Pinturas',
        brand: 'Sur',
        unit: 'GALÓN',
        currency: 'NIO',
        purchasePrice: 650,
        retailPrice: 850,
        wholesalePrice: 780,
        stock: 35,
        minStock: 10,
        maxStock: 80,
        estDailySales: 3,
        estWeeklySales: 18,
        estMonthlySales: 75,
      },
      {
        businessId: ferreteria.id,
        sku: 'FER-PVC-03',
        name: 'Tubo PVC 1/2 pulgada Presión 6m',
        category: 'Fontanería',
        brand: 'Amanco',
        unit: 'TUBO',
        currency: 'NIO',
        purchasePrice: 90,
        retailPrice: 130,
        wholesalePrice: 115,
        stock: 120,
        minStock: 30,
        maxStock: 300,
        estDailySales: 8,
        estWeeklySales: 48,
        estMonthlySales: 200,
      },
    ],
  });

  // 9. Productos de Pos-Code SaaS
  await prisma.product.create({
    data: {
      businessId: posCode.id,
      sku: 'POS-SUB-BASIC',
      name: 'Licencia Mensual Pos-Code Cloud',
      category: 'Suscripciones',
      unit: 'MES',
      currency: 'USD',
      purchasePrice: 1.5, // Costo de servidor por usuario
      retailPrice: 15.0,
      stock: 9999,
      minStock: 0,
      maxStock: 99999,
      estDailySales: 0.2,
      estMonthlySales: 5,
    },
  });

  // 10. Deudas Iniciales (Sección 13)
  await prisma.debt.createMany({
    data: [
      {
        userId: user.id,
        creditor: 'Banco BAC Credomatic - Préstamo Personal',
        originalAmount: 50000,
        currentBalance: 32000,
        currency: 'NIO',
        interestRate: 16.5,
        ratePeriod: 'ANNUAL',
        interestType: 'COMPOUND',
        monthlyPayment: 2200,
        startDate: new Date('2024-01-15'),
        endDate: new Date('2026-12-15'),
        collateral: 'Firma personal',
        status: 'ACTIVE',
      },
      {
        userId: user.id,
        creditor: 'Tarjeta Premia Banpro',
        originalAmount: 15000,
        currentBalance: 7800,
        currency: 'NIO',
        interestRate: 28.0,
        ratePeriod: 'ANNUAL',
        interestType: 'COMPOUND',
        monthlyPayment: 950,
        startDate: new Date('2024-05-01'),
        endDate: new Date('2025-11-01'),
        collateral: 'Línea de crédito',
        status: 'ACTIVE',
      },
    ],
  });

  // 11. Activos (Sección 14)
  await prisma.asset.createMany({
    data: [
      {
        userId: user.id,
        name: 'Terreno Residencial Km 14 Carretera a Masaya',
        category: 'REAL_ESTATE',
        acquisitionCost: 550000,
        currentEstimatedValue: 680000,
        currency: 'NIO',
        acquisitionDate: new Date('2022-03-10'),
        usefulLifeYears: 50,
        depreciationMethod: 'NONE',
        status: 'ACTIVE',
      },
      {
        userId: user.id,
        name: 'Motocicleta Honda XR150 (Uso empresarial y personal)',
        category: 'VEHICLE',
        acquisitionCost: 45000,
        currentEstimatedValue: 34000,
        currency: 'NIO',
        acquisitionDate: new Date('2023-08-20'),
        usefulLifeYears: 5,
        depreciationMethod: 'STRAIGHT_LINE',
        status: 'ACTIVE',
      },
      {
        userId: user.id,
        businessId: servicios.id,
        name: 'Lote de Computadoras Portátiles y Servidor de Laboratorio',
        category: 'EQUIPMENT',
        acquisitionCost: 65000,
        currentEstimatedValue: 48000,
        currency: 'NIO',
        acquisitionDate: new Date('2023-01-15'),
        usefulLifeYears: 4,
        depreciationMethod: 'STRAIGHT_LINE',
        status: 'ACTIVE',
      },
    ],
  });

  // 12. Metas Financieras (Sección 15)
  await prisma.financialGoal.createMany({
    data: [
      {
        userId: user.id,
        name: 'Meta C$100,000 (Fondo de Liquidez Rápida)',
        targetAmount: 100000,
        currentAmount: 45000,
        currency: 'NIO',
        deadline: new Date('2025-06-30'),
        priority: 'HIGH',
        monthlyContribution: 8000,
        status: 'IN_PROGRESS',
      },
      {
        userId: user.id,
        name: 'Meta C$300,000 (Expansión Inventario Ferretería)',
        targetAmount: 300000,
        currentAmount: 165000,
        currency: 'NIO',
        deadline: new Date('2025-12-31'),
        priority: 'MEDIUM',
        monthlyContribution: 12000,
        status: 'IN_PROGRESS',
      },
      {
        userId: user.id,
        name: 'Meta C$750,000 (Capital de Crecimiento 90 Días)',
        targetAmount: 750000,
        currentAmount: 250000,
        currency: 'NIO',
        deadline: new Date('2025-09-30'),
        priority: 'HIGH',
        monthlyContribution: 25000,
        status: 'IN_PROGRESS',
      },
      {
        userId: user.id,
        name: 'Meta US$25,000 (Fondo Inversión Tecnológica)',
        targetAmount: 25000,
        currentAmount: 3700,
        currency: 'USD',
        deadline: new Date('2026-06-30'),
        priority: 'MEDIUM',
        monthlyContribution: 800,
        status: 'IN_PROGRESS',
      },
      {
        userId: user.id,
        name: 'Meta US$100,000 (Fondo de Libertad Financiera)',
        targetAmount: 100000,
        currentAmount: 12500,
        currency: 'USD',
        deadline: new Date('2028-12-31'),
        priority: 'HIGH',
        monthlyContribution: 1500,
        status: 'IN_PROGRESS',
      },
      {
        userId: user.id,
        name: 'Meta US$1,000,000 en Activos Líquidos',
        targetAmount: 1000000,
        currentAmount: 18500,
        currency: 'USD',
        deadline: new Date('2035-12-31'),
        priority: 'MEDIUM',
        monthlyContribution: 2500,
        status: 'IN_PROGRESS',
      },
      {
        userId: user.id,
        name: 'Meta US$1,000,000 en Patrimonio Inmobiliario y Otros Bienes',
        targetAmount: 1000000,
        currentAmount: 24500,
        currency: 'USD',
        deadline: new Date('2038-12-31'),
        priority: 'MEDIUM',
        monthlyContribution: 3000,
        status: 'IN_PROGRESS',
      },
    ],
  });

  // 13. Escenarios Financieros (Sección 12)
  await prisma.financialScenario.createMany({
    data: [
      {
        userId: user.id,
        name: 'Pesimista',
        type: 'PESSIMISTIC',
        salesMultiplier: 0.75,
        priceMultiplier: 0.95,
        costMultiplier: 1.15,
        expenseMultiplier: 1.10,
        inflationRate: 8.5,
        notes: 'Caída de ventas por contracción del consumo y aumento de costos de importación.',
      },
      {
        userId: user.id,
        name: 'Conservador',
        type: 'CONSERVATIVE',
        salesMultiplier: 0.90,
        priceMultiplier: 1.0,
        costMultiplier: 1.05,
        expenseMultiplier: 1.02,
        inflationRate: 5.5,
        notes: 'Crecimiento nulo con ligero incremento en costos operativos.',
      },
      {
        userId: user.id,
        name: 'Realista',
        type: 'REALISTIC',
        salesMultiplier: 1.0,
        priceMultiplier: 1.0,
        costMultiplier: 1.0,
        expenseMultiplier: 1.0,
        inflationRate: 4.8,
        notes: 'Escenario base basado en los promedios históricos actuales.',
      },
      {
        userId: user.id,
        name: 'Optimista',
        type: 'OPTIMISTIC',
        salesMultiplier: 1.25,
        priceMultiplier: 1.05,
        costMultiplier: 0.96,
        expenseMultiplier: 0.98,
        inflationRate: 4.0,
        notes: 'Apertura de nuevos canales de venta y mejores precios con proveedores.',
      },
      {
        userId: user.id,
        name: 'Crecimiento acelerado',
        type: 'ACCELERATED',
        salesMultiplier: 1.60,
        priceMultiplier: 1.10,
        costMultiplier: 0.92,
        expenseMultiplier: 1.05,
        inflationRate: 4.5,
        notes: 'Expansión agresiva de Pos-Code en varios departamentos y sucursal secundaria de ferretería.',
      },
      {
        userId: user.id,
        name: 'Crisis económica',
        type: 'CRISIS',
        salesMultiplier: 0.55,
        priceMultiplier: 0.85,
        costMultiplier: 1.25,
        expenseMultiplier: 1.15,
        inflationRate: 12.0,
        notes: 'Shock cambiario y pérdida severa de poder adquisitivo.',
      },
    ],
  });

  // 14. Simulación SaaS Pos-Code inicial (Sección 11)
  await prisma.saaSSimulation.create({
    data: {
      userId: user.id,
      businessId: posCode.id,
      name: 'Pos-Code SaaS Baseline',
      monthlyFee: 15,
      initialCustomers: 1,
      newCustomersPerMonth: 6,
      churnRate: 3.5,
      serverCosts: 60,
      adSpend: 120,
      salesCommissions: 60,
      supportCosts: 40,
      paymentFeePercent: 3.5,
      devCosts: 180,
      conversionRate: 3.0,
      notes: 'Modelo de suscripción estándar para pulperías, farmacias y ferreterías.',
    },
  });

  // 15. Investigación de mercado inicial (Sección 19)
  await prisma.marketResearch.create({
    data: {
      userId: user.id,
      country: 'Nicaragua',
      department: 'Managua',
      municipality: 'Distrito IV y Carretera Norte',
      economicSector: 'Ferretería y Materiales de Construcción',
      productOrService: 'Cemento, Bloques y Acero de Refuerzo',
      confidenceLevel: 'HIGH',
      source: 'Muestreo de precios ferreterías locales y mayoristas CEMEX/Holcim',
      competitorsJson: JSON.stringify([
        { name: 'Ferretería Jenny', price: 495, margin: 14.5 },
        { name: 'Ferretería El Halcón', price: 485, margin: 13.0 },
        { name: 'Distribuidora Sinsa', price: 510, margin: 17.5 },
      ]),
      marketPricesJson: JSON.stringify({
        wholesaleAverage: 420,
        retailAverage: 490,
        potentialMargin: 16.6,
      }),
      notes: 'Alta rotación de cemento por remodelaciones residenciales de fin de año.',
    },
  });

  // 16. Transacciones demostrativas de prueba para el Dashboard (Ingresos y Egresos reales)
  const catAlimentacion = await prisma.expenseCategory.findFirst({ where: { name: 'Alimentación' } });
  const catTransporte = await prisma.expenseCategory.findFirst({ where: { name: 'Transporte' } });
  const catEnergia = await prisma.expenseCategory.findFirst({ where: { name: 'Energía eléctrica' } });

  await prisma.transaction.createMany({
    data: [
      {
        userId: user.id,
        accountId: cuentaCaja.id,
        type: 'INCOME',
        amount: 9600,
        currency: 'NIO',
        exchangeRate: 1.0,
        amountNIO: 9600,
        amountUSD: 9600 / 36.6243,
        description: 'Cobro Salario Alcaldía - Quincena y fin de mes',
        isRecurring: true,
        isExtraordinary: false,
        status: 'COMPLETED',
        date: new Date(),
      },
      {
        userId: user.id,
        accountId: cuentaBanpro.id,
        type: 'INCOME',
        amount: 8000,
        currency: 'NIO',
        exchangeRate: 1.0,
        amountNIO: 8000,
        amountUSD: 8000 / 36.6243,
        description: 'Cobro Salario Universidad docencia e investigación',
        isRecurring: true,
        isExtraordinary: false,
        status: 'COMPLETED',
        date: new Date(),
      },
      {
        userId: user.id,
        accountId: cuentaCaja.id,
        categoryId: catAlimentacion?.id,
        type: 'EXPENSE',
        amount: 2850,
        currency: 'NIO',
        exchangeRate: 1.0,
        amountNIO: 2850,
        amountUSD: 2850 / 36.6243,
        description: 'Compras semanales de supermercado y carnes',
        isRecurring: false,
        isExtraordinary: false,
        status: 'COMPLETED',
        date: new Date(),
      },
      {
        userId: user.id,
        accountId: cuentaBanpro.id,
        categoryId: catEnergia?.id,
        type: 'EXPENSE',
        amount: 1420,
        currency: 'NIO',
        exchangeRate: 1.0,
        amountNIO: 1420,
        amountUSD: 1420 / 36.6243,
        description: 'Pago mensual de recibo Disnorte-Dissur',
        isRecurring: true,
        isExtraordinary: false,
        status: 'COMPLETED',
        date: new Date(),
      },
      {
        userId: user.id,
        businessId: ferreteria.id,
        accountId: cuentaFerreteria.id,
        type: 'INCOME',
        amount: 4800,
        currency: 'NIO',
        exchangeRate: 1.0,
        amountNIO: 4800,
        amountUSD: 4800 / 36.6243,
        description: 'Venta 10 bolsas de Cemento Gris Canal',
        isRecurring: false,
        isExtraordinary: false,
        status: 'COMPLETED',
        date: new Date(),
      },
      {
        userId: user.id,
        businessId: posCode.id,
        accountId: cuentaPosCode.id,
        type: 'INCOME',
        amount: 15,
        currency: 'USD',
        exchangeRate: 36.6243,
        amountNIO: 15 * 36.6243,
        amountUSD: 15,
        description: 'Cobro mensual suscripción Pos-Code cliente #1',
        isRecurring: true,
        isExtraordinary: false,
        status: 'COMPLETED',
        date: new Date(),
      },
    ],
  });

  console.log('✅ Datos iniciales sembrados con éxito.');
}

main()
  .catch((e) => {
    console.error('Error al sembrar datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
