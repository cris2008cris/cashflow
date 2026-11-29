import React, { useEffect, useState, useMemo } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { fetchProducts, createProduct, updateProduct, deleteProduct, fetchBusinesses, updateBusiness } from '../api';
import { Product, Business } from '../types';
import Decimal from 'decimal.js';
import {
  Package,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Layers,
  Building2,
  Edit2,
  Trash2,
  ShoppingCart,
  Users,
  Calculator,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  X,
  Sliders,
  Truck,
  ArrowRight,
  BarChart3,
  HelpCircle,
  Coins,
  FileText,
  Calendar,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface BusinessClient {
  id: string;
  businessId: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  type: 'B2B' | 'B2C' | 'RECURRENTE' | 'MAYORISTA';
  creditLimit: number;
  balanceDue: number;
  totalPurchased: number;
}

interface SaleRecord {
  id: string;
  businessId: string;
  date: string;
  productName: string;
  clientName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  unitCost: number;
  totalProfit: number;
  paymentMethod: 'CONTADO' | 'TRANSFERENCIA' | 'TARJETA' | 'CREDITO';
}

interface CashMovement {
  id: string;
  businessId: string;
  date: string;
  concept: string;
  type: 'INGRESO' | 'EGRESO';
  amount: number;
  category: string;
}

export const ProductsView: React.FC = () => {
  const { formatMoney, selectedBusinessId, setSelectedBusinessId, currency } = useFinancial();

  // Core Data State
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Sub-Navigation Tabs per Business
  const [activeSubTab, setActiveSubTab] = useState<'products' | 'simulation' | 'inventory' | 'sales' | 'cash' | 'clients'>('products');

  // Business Operational Fixed Costs (Editable per business)
  const [fixedCosts, setFixedCosts] = useState<Record<string, { rent: number; payroll: number; utilities: number; cloud: number; marketing: number; other: number }>>({
    'biz-1': { rent: 0, payroll: 200, utilities: 50, cloud: 120, marketing: 150, other: 50 }, // USD
    'biz-2': { rent: 6000, payroll: 5000, utilities: 1800, cloud: 0, marketing: 1200, other: 800 }, // NIO
    'biz-3': { rent: 3000, payroll: 3500, utilities: 1200, cloud: 600, marketing: 1000, other: 500 }, // NIO
  });

  // Demand Scenario Multiplier (100% normal, 75% conservador, 130% optimista)
  const [demandMultiplier, setDemandMultiplier] = useState<number>(100);

  // Clients Directory (persisted in localStorage)
  const [clients, setClients] = useState<BusinessClient[]>(() => {
    try {
      const saved = localStorage.getItem('finempire_biz_clients');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      // Pos-Code
      { id: 'cli-1', businessId: 'biz-1', name: 'Farmacia Santa Lucía', contactName: 'Lic. Martha Gómez', phone: '+505 8899-1122', email: 'admin@farmaciasantalucia.ni', type: 'RECURRENTE', creditLimit: 100, balanceDue: 0, totalPurchased: 450 },
      { id: 'cli-2', businessId: 'biz-1', name: 'Abarrotería El Ahorro', contactName: 'Carlos Mendieta', phone: '+505 8765-4321', email: 'elahorro@gmail.com', type: 'RECURRENTE', creditLimit: 50, balanceDue: 15, totalPurchased: 300 },
      { id: 'cli-3', businessId: 'biz-1', name: 'Distribuidora San Juan', contactName: 'Ing. Roberto Silva', phone: '+505 8234-5678', email: 'rsilva@dsanjuan.com', type: 'B2B', creditLimit: 200, balanceDue: 0, totalPurchased: 780 },
      // Microferretería
      { id: 'cli-4', businessId: 'biz-2', name: 'Constructora Midence & Asociados', contactName: 'Arq. Javier Midence', phone: '+505 8911-2233', email: 'proyectos@midence.com', type: 'MAYORISTA', creditLimit: 50000, balanceDue: 18500, totalPurchased: 145000 },
      { id: 'cli-5', businessId: 'biz-2', name: 'Maestro de Obras Don Chepe', contactName: 'José Antonio Ruiz', phone: '+505 8444-5566', email: 'donchepeobras@gmail.com', type: 'B2C', creditLimit: 10000, balanceDue: 3200, totalPurchased: 38000 },
      { id: 'cli-6', businessId: 'biz-2', name: 'Instalaciones Eléctricas López', contactName: 'Marcos López', phone: '+505 8333-2211', email: 'lopez.electricas@yahoo.com', type: 'B2B', creditLimit: 15000, balanceDue: 0, totalPurchased: 52000 },
      // TechSolutions
      { id: 'cli-7', businessId: 'biz-3', name: 'Clínica Dental Masaya', contactName: 'Dra. Elena Prado', phone: '+505 8822-3344', email: 'gerencia@dentalmasaya.ni', type: 'RECURRENTE', creditLimit: 8000, balanceDue: 0, totalPurchased: 24500 },
      { id: 'cli-8', businessId: 'biz-3', name: 'Bufete Jurídico Central', contactName: 'Dr. Fernando Somarriba', phone: '+505 8677-8899', email: 'somarriba@bufetecentral.com', type: 'B2B', creditLimit: 12000, balanceDue: 3500, totalPurchased: 31000 },
    ];
  });

  // Sales Records (persisted in localStorage)
  const [sales, setSales] = useState<SaleRecord[]>(() => {
    try {
      const saved = localStorage.getItem('finempire_biz_sales');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: 'sale-1', businessId: 'biz-2', date: '2026-11-28', productName: 'Cemento Gris 42.5kg Canal', clientName: 'Constructora Midence', quantity: 20, unitPrice: 480, totalAmount: 9600, unitCost: 420, totalProfit: 1200, paymentMethod: 'CONTADO' },
      { id: 'sale-2', businessId: 'biz-2', date: '2026-11-27', productName: 'Pintura Látex Blanca Sur', clientName: 'Don Chepe', quantity: 4, unitPrice: 850, totalAmount: 3400, unitCost: 650, totalProfit: 800, paymentMethod: 'CONTADO' },
      { id: 'sale-3', businessId: 'biz-1', date: '2026-11-26', productName: 'Licencia Mensual Pos-Code Cloud', clientName: 'Farmacia Santa Lucía', quantity: 3, unitPrice: 15, totalAmount: 45, unitCost: 1.5, totalProfit: 40.5, paymentMethod: 'TRANSFERENCIA' },
      { id: 'sale-4', businessId: 'biz-3', date: '2026-11-25', productName: 'Mantenimiento Preventivo Servidores', clientName: 'Clínica Dental Masaya', quantity: 1, unitPrice: 1200, totalAmount: 1200, unitCost: 250, totalProfit: 950, paymentMethod: 'TRANSFERENCIA' },
    ];
  });

  // Cash Movements
  const [cashMovements, setCashMovements] = useState<CashMovement[]>([
    { id: 'cash-1', businessId: 'biz-2', date: '2026-11-28', concept: 'Venta Mostrador Lote Cemento', type: 'INGRESO', amount: 9600, category: 'VENTAS' },
    { id: 'cash-2', businessId: 'biz-2', date: '2026-11-26', concept: 'Pago Flete Distribuidora SUR', type: 'EGRESO', amount: 850, category: 'FLETES' },
    { id: 'cash-3', businessId: 'biz-1', date: '2026-11-26', concept: 'Cobro Suscripciones Mensuales Stripe', type: 'INGRESO', amount: 180, category: 'VENTAS' },
    { id: 'cash-4', businessId: 'biz-1', date: '2026-11-20', concept: 'Pago Servidor Cloud Hetzner', type: 'EGRESO', amount: 45, category: 'INFRAESTRUCTURA' },
  ]);

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isStockAdjustModalOpen, setIsStockAdjustModalOpen] = useState(false);
  const [targetStockProduct, setTargetStockProduct] = useState<Product | null>(null);
  const [stockAdjustQty, setStockAdjustQty] = useState<number>(10);

  // Product Form State
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    sku: '',
    category: 'General',
    unit: 'UNIDAD',
    currency: 'NIO',
    purchasePrice: 100,
    retailPrice: 150,
    wholesalePrice: 135,
    transportCost: 5,
    importTax: 0,
    packagingCost: 0,
    otherCosts: 0,
    stock: 50,
    minStock: 10,
    maxStock: 200,
    estDailySales: 3,
    businessId: '',
  });

  // Sale Form State
  const [saleForm, setSaleForm] = useState<{
    productId: string;
    clientId: string;
    quantity: number;
    paymentMethod: 'CONTADO' | 'TRANSFERENCIA' | 'TARJETA' | 'CREDITO';
  }>({
    productId: '',
    clientId: '',
    quantity: 1,
    paymentMethod: 'CONTADO',
  });

  // Client Form State
  const [clientForm, setClientForm] = useState({
    name: '',
    contactName: '',
    phone: '',
    email: '',
    type: 'B2B' as const,
    creditLimit: 10000,
  });

  // Load Data
  const loadData = async () => {
    setLoading(true);
    try {
      const [bizRes, prodRes] = await Promise.all([
        fetchBusinesses(),
        fetchProducts('ALL'),
      ]);
      setBusinesses(bizRes || []);
      setProducts(prodRes || []);
    } catch (err) {
      console.error('Error loading product data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Save changes to localStorage for clients & sales
  useEffect(() => {
    try {
      localStorage.setItem('finempire_biz_clients', JSON.stringify(clients));
    } catch (e) {}
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem('finempire_biz_sales', JSON.stringify(sales));
    } catch (e) {}
  }, [sales]);

  // Current Business Context
  const currentBusiness = useMemo(() => {
    if (selectedBusinessId === 'ALL') return null;
    return businesses.find((b) => b.id === selectedBusinessId) || null;
  }, [businesses, selectedBusinessId]);

  // Filtered Products for Current View
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesBiz = selectedBusinessId === 'ALL' || p.businessId === selectedBusinessId;
      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const query = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        p.name.toLowerCase().includes(query) ||
        p.sku?.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return matchesBiz && matchesCategory && matchesSearch;
    });
  }, [products, selectedBusinessId, categoryFilter, searchTerm]);

  // Unique Categories in Current Business
  const categories = useMemo(() => {
    const list = products
      .filter((p) => selectedBusinessId === 'ALL' || p.businessId === selectedBusinessId)
      .map((p) => p.category);
    return ['ALL', ...Array.from(new Set(list))];
  }, [products, selectedBusinessId]);

  // Simulation & Projections Calculation for Current Business
  const simulation = useMemo(() => {
    const multiplier = new Decimal(demandMultiplier).dividedBy(100);
    const bizProducts = products.filter((p) => selectedBusinessId === 'ALL' || p.businessId === selectedBusinessId);

    let dailyRevenue = new Decimal(0);
    let dailyCOGS = new Decimal(0);
    let inventoryCostValue = new Decimal(0);
    let inventoryRetailValue = new Decimal(0);
    let totalStockUnits = 0;
    let lowStockCount = 0;

    bizProducts.forEach((p) => {
      const unitCost = new Decimal(p.purchasePrice || 0)
        .plus(p.transportCost || 0)
        .plus(p.importTax || 0)
        .plus(p.packagingCost || 0)
        .plus(p.otherCosts || 0);

      const retailPrice = new Decimal(p.retailPrice || 0);
      const estDaily = new Decimal(p.estDailySales || 1).times(multiplier);

      dailyRevenue = dailyRevenue.plus(retailPrice.times(estDaily));
      dailyCOGS = dailyCOGS.plus(unitCost.times(estDaily));

      inventoryCostValue = inventoryCostValue.plus(unitCost.times(p.stock || 0));
      inventoryRetailValue = inventoryRetailValue.plus(retailPrice.times(p.stock || 0));
      totalStockUnits += (p.stock || 0);

      if ((p.stock || 0) <= (p.minStock || 0)) {
        lowStockCount++;
      }
    });

    const monthlyRevenue = dailyRevenue.times(30);
    const monthlyCOGS = dailyCOGS.times(30);
    const monthlyGrossProfit = monthlyRevenue.minus(monthlyCOGS);
    const grossMarginPercent = monthlyRevenue.greaterThan(0)
      ? monthlyGrossProfit.dividedBy(monthlyRevenue).times(100).toDecimalPlaces(1).toNumber()
      : 0;

    // Fixed Operating Expenses
    const bizKey = selectedBusinessId !== 'ALL' ? selectedBusinessId : 'biz-2';
    const costs = fixedCosts[bizKey] || { rent: 0, payroll: 0, utilities: 0, cloud: 0, marketing: 0, other: 0 };
    const monthlyFixedExpenses = new Decimal(costs.rent)
      .plus(costs.payroll)
      .plus(costs.utilities)
      .plus(costs.cloud)
      .plus(costs.marketing)
      .plus(costs.other);

    const monthlyNetProfit = monthlyGrossProfit.minus(monthlyFixedExpenses);
    const annualNetProfit = monthlyNetProfit.times(12);

    // Break-even Revenue (Punto de Equilibrio = Costos Fijos / Margen Bruto %)
    const breakEvenRevenue = grossMarginPercent > 0
      ? monthlyFixedExpenses.dividedBy(new Decimal(grossMarginPercent).dividedBy(100)).toDecimalPlaces(2).toNumber()
      : 0;

    // Days of Inventory Runaway
    const daysOfInventory = dailyCOGS.greaterThan(0)
      ? inventoryCostValue.dividedBy(dailyCOGS).toDecimalPlaces(0).toNumber()
      : 0;

    // ROIC (Return on Invested Capital)
    const bizCapital = currentBusiness?.currentCapital || 100000;
    const roic = bizCapital > 0
      ? annualNetProfit.dividedBy(bizCapital).times(100).toDecimalPlaces(1).toNumber()
      : 0;

    return {
      dailyRevenue: dailyRevenue.toDecimalPlaces(2).toNumber(),
      monthlyRevenue: monthlyRevenue.toDecimalPlaces(2).toNumber(),
      monthlyCOGS: monthlyCOGS.toDecimalPlaces(2).toNumber(),
      monthlyGrossProfit: monthlyGrossProfit.toDecimalPlaces(2).toNumber(),
      grossMarginPercent,
      monthlyFixedExpenses: monthlyFixedExpenses.toNumber(),
      monthlyNetProfit: monthlyNetProfit.toDecimalPlaces(2).toNumber(),
      annualNetProfit: annualNetProfit.toDecimalPlaces(2).toNumber(),
      breakEvenRevenue,
      inventoryCostValue: inventoryCostValue.toDecimalPlaces(2).toNumber(),
      inventoryRetailValue: inventoryRetailValue.toDecimalPlaces(2).toNumber(),
      inventoryProfitPotential: inventoryRetailValue.minus(inventoryCostValue).toDecimalPlaces(2).toNumber(),
      totalStockUnits,
      lowStockCount,
      daysOfInventory,
      roic,
      costs,
    };
  }, [products, selectedBusinessId, demandMultiplier, fixedCosts, currentBusiness]);

  // Chart data for simulation
  const chartSimulationData = useMemo(() => {
    return filteredProducts.slice(0, 6).map((p) => {
      const unitCost = (p.purchasePrice || 0) + (p.transportCost || 0) + (p.packagingCost || 0);
      const estMonthlyUnits = (p.estDailySales || 1) * 30 * (demandMultiplier / 100);
      const ingreso = Math.round((p.retailPrice || 0) * estMonthlyUnits);
      const costo = Math.round(unitCost * estMonthlyUnits);
      const utilidad = ingreso - costo;
      return {
        name: p.name.split(' ')[0] + ' ' + (p.name.split(' ')[1] || ''),
        Ingresos: ingreso,
        Costos: costo,
        Utilidad: utilidad,
      };
    });
  }, [filteredProducts, demandMultiplier]);

  // Handlers for Products
  const openNewProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      id: '',
      name: '',
      sku: '',
      category: 'General',
      unit: 'UNIDAD',
      currency: currentBusiness?.currency || 'NIO',
      purchasePrice: 100,
      retailPrice: 150,
      wholesalePrice: 135,
      transportCost: 5,
      importTax: 0,
      packagingCost: 0,
      otherCosts: 0,
      stock: 50,
      minStock: 10,
      maxStock: 200,
      estDailySales: 3,
      businessId: selectedBusinessId !== 'ALL' ? selectedBusinessId : (businesses[0]?.id || ''),
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      id: product.id,
      name: product.name,
      sku: product.sku || '',
      category: product.category,
      unit: product.unit,
      currency: product.currency,
      purchasePrice: product.purchasePrice,
      retailPrice: product.retailPrice,
      wholesalePrice: product.wholesalePrice || Math.round(product.retailPrice * 0.9),
      transportCost: product.transportCost || 0,
      importTax: product.importTax || 0,
      packagingCost: product.packagingCost || 0,
      otherCosts: product.otherCosts || 0,
      stock: product.stock,
      minStock: product.minStock,
      maxStock: product.maxStock,
      estDailySales: product.estDailySales || 1,
      businessId: product.businessId,
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productForm);
      } else {
        await createProduct({
          ...productForm,
          businessId: productForm.businessId || selectedBusinessId || businesses[0]?.id,
        });
      }
      setIsProductModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Error saving product:', err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('¿Deseas eliminar este producto del catálogo?')) {
      await deleteProduct(id);
      loadData();
    }
  };

  // Quick Stock Adjust (+ / - units)
  const handleQuickStockAdjust = async (product: Product, delta: number) => {
    const newStock = Math.max(0, product.stock + delta);
    await updateProduct(product.id, { stock: newStock });
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p)));
  };

  // Execute Batch Stock Adjustment / Purchase
  const executeStockAdjustment = async () => {
    if (!targetStockProduct) return;
    const newStock = Math.max(0, targetStockProduct.stock + stockAdjustQty);
    await updateProduct(targetStockProduct.id, { stock: newStock });
    
    // Register cash expense
    const costTotal = stockAdjustQty * targetStockProduct.purchasePrice;
    if (stockAdjustQty > 0 && costTotal > 0) {
      const newMovement: CashMovement = {
        id: `cash-${Date.now()}`,
        businessId: targetStockProduct.businessId,
        date: new Date().toISOString().split('T')[0],
        concept: `Compra / Reposición stock: ${targetStockProduct.name} (x${stockAdjustQty})`,
        type: 'EGRESO',
        amount: costTotal,
        category: 'INVENTARIO',
      };
      setCashMovements((prev) => [newMovement, ...prev]);
    }

    setIsStockAdjustModalOpen(false);
    loadData();
  };

  // Register New Sale (Reduces Stock & Adds Cash)
  const handleRegisterSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === saleForm.productId);
    const cli = clients.find((c) => c.id === saleForm.clientId);
    if (!prod) return;

    const qty = Number(saleForm.quantity);
    const unitPrice = prod.retailPrice;
    const totalAmount = unitPrice * qty;
    const unitCost = (prod.purchasePrice || 0) + (prod.transportCost || 0);
    const totalProfit = (unitPrice - unitCost) * qty;

    // Deduct stock
    const newStock = Math.max(0, prod.stock - qty);
    await updateProduct(prod.id, { stock: newStock });

    // Record Sale
    const newSale: SaleRecord = {
      id: `sale-${Date.now()}`,
      businessId: prod.businessId,
      date: new Date().toISOString().split('T')[0],
      productName: prod.name,
      clientName: cli?.name || 'Cliente Mostrador',
      quantity: qty,
      unitPrice,
      totalAmount,
      unitCost,
      totalProfit,
      paymentMethod: saleForm.paymentMethod,
    };
    setSales((prev) => [newSale, ...prev]);

    // Record Cash movement
    if (saleForm.paymentMethod !== 'CREDITO') {
      const newCash: CashMovement = {
        id: `cash-${Date.now()}`,
        businessId: prod.businessId,
        date: new Date().toISOString().split('T')[0],
        concept: `Cobro Venta: ${prod.name} (x${qty}) - ${newSale.clientName}`,
        type: 'INGRESO',
        amount: totalAmount,
        category: 'VENTAS',
      };
      setCashMovements((prev) => [newCash, ...prev]);
    }

    // Update Client metrics if applicable
    if (cli) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === cli.id
            ? {
                ...c,
                totalPurchased: c.totalPurchased + totalAmount,
                balanceDue: saleForm.paymentMethod === 'CREDITO' ? c.balanceDue + totalAmount : c.balanceDue,
              }
            : c
        )
      );
    }

    setIsSaleModalOpen(false);
    loadData();
  };

  // Register Client
  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    const newClient: BusinessClient = {
      id: `cli-${Date.now()}`,
      businessId: selectedBusinessId !== 'ALL' ? selectedBusinessId : businesses[0]?.id,
      name: clientForm.name,
      contactName: clientForm.contactName,
      phone: clientForm.phone,
      email: clientForm.email,
      type: clientForm.type,
      creditLimit: Number(clientForm.creditLimit),
      balanceDue: 0,
      totalPurchased: 0,
    };
    setClients((prev) => [newClient, ...prev]);
    setIsClientModalOpen(false);
    setClientForm({ name: '', contactName: '', phone: '', email: '', type: 'B2B', creditLimit: 10000 });
  };

  // Update Fixed Costs handler
  const handleCostChange = (bizKey: string, field: string, val: number) => {
    setFixedCosts((prev) => ({
      ...prev,
      [bizKey]: {
        ...prev[bizKey],
        [field]: Number(val || 0),
      },
    }));
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header with Business Switcher Strip */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-white">Centro Operativo y Productos</h1>
            <span className="rounded-md bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 px-2 py-0.5 text-xs font-black text-cyan-300 border border-cyan-500/30">
              V3 Simulación en Vivo
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Control de productos, inventario, ventas, clientes y proyecciones como negocio real en marcha.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSaleModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-3.5 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
          >
            <ShoppingCart size={15} />
            <span>Registrar Venta</span>
          </button>
          <button
            onClick={openNewProductModal}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs font-bold text-white hover:border-cyan-500 hover:text-cyan-300 transition"
          >
            <Plus size={15} />
            <span>Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Business Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* All Businesses Card */}
        <div
          onClick={() => setSelectedBusinessId('ALL')}
          className={`cursor-pointer rounded-2xl border p-4 transition shadow-lg ${
            selectedBusinessId === 'ALL'
              ? 'border-cyan-500 bg-cyan-950/30 ring-1 ring-cyan-500'
              : 'border-slate-800 bg-navy-900 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Consolidado</span>
            <Building2 size={16} className={selectedBusinessId === 'ALL' ? 'text-cyan-400' : 'text-slate-500'} />
          </div>
          <p className="mt-2 text-base font-black text-white">Todas las Empresas</p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>{products.length} productos</span>
            <span className="text-cyan-400 font-bold">Multi-negocio</span>
          </div>
        </div>

        {/* Business Cards */}
        {businesses.map((biz) => {
          const bizProds = products.filter((p) => p.businessId === biz.id);
          const isSelected = selectedBusinessId === biz.id;
          return (
            <div
              key={biz.id}
              onClick={() => setSelectedBusinessId(biz.id)}
              className={`cursor-pointer rounded-2xl border p-4 transition shadow-lg ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-950/30 ring-1 ring-emerald-500'
                  : 'border-slate-800 bg-navy-900 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {biz.currency}
                </span>
                <span className={`h-2 w-2 rounded-full ${isSelected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
              </div>
              <p className="mt-2 text-base font-black text-white truncate">{biz.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{biz.industry}</p>
              <div className="mt-2 flex items-center justify-between text-[11px] border-t border-slate-800/80 pt-2">
                <span className="text-slate-400">{bizProds.length} artículos</span>
                <span className="text-emerald-400 font-bold">{formatMoney(biz.currentCapital, biz.currency as any)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Sub-Navigation Tabs within Current Business */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('products')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeSubTab === 'products'
              ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Package size={14} />
          <span>Productos y Servicios ({filteredProducts.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('simulation')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeSubTab === 'simulation'
              ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles size={14} />
          <span>Simulación y Proyección en Vivo</span>
        </button>

        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeSubTab === 'inventory'
              ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Layers size={14} />
          <span>Control de Inventario</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sales')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeSubTab === 'sales'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <ShoppingCart size={14} />
          <span>Ventas y Cobros</span>
        </button>

        <button
          onClick={() => setActiveSubTab('cash')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeSubTab === 'cash'
              ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Coins size={14} />
          <span>Caja y Flujo</span>
        </button>

        <button
          onClick={() => setActiveSubTab('clients')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeSubTab === 'clients'
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Users size={14} />
          <span>Clientes del Negocio</span>
        </button>
      </div>

      {/* 4. TAB CONTENT: PRODUCTS & SERVICES */}
      {activeSubTab === 'products' && (
        <div className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">Total Artículos</span>
              <p className="mt-1 text-2xl font-black text-white">{filteredProducts.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">Existencia (Stock)</span>
              <p className="mt-1 text-2xl font-black text-emerald-400">
                {filteredProducts.reduce((sum, p) => sum + p.stock, 0)} u
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">En Alerta Mínima</span>
              <p className="mt-1 text-2xl font-black text-amber-400">
                {filteredProducts.filter((p) => p.stock <= p.minStock).length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">Valor Inventario Costo</span>
              <p className="mt-1 text-2xl font-black text-cyan-400">
                {formatMoney(
                  filteredProducts.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0),
                  currentBusiness?.currency as any
                )}
              </p>
            </div>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nombre, SKU o categoría..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    categoryFilter === cat
                      ? 'bg-slate-700 text-white font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'Todas las Categorías' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Table of Products (Fully Editable) */}
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-3 px-3">Producto / SKU</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-3 text-right">Costo Unit.</th>
                    <th className="py-3 px-3 text-right">Precio Venta</th>
                    <th className="py-3 px-3 text-right">Ganancia</th>
                    <th className="py-3 px-3 text-right">Margen</th>
                    <th className="py-3 px-3 text-center">Stock Actual</th>
                    <th className="py-3 px-3 text-center">Ventas/Día</th>
                    <th className="py-3 px-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {filteredProducts.map((p) => {
                    const unitCost = (p.purchasePrice || 0) + (p.transportCost || 0) + (p.packagingCost || 0);
                    const profit = (p.retailPrice || 0) - unitCost;
                    const margin = p.retailPrice > 0 ? (profit / p.retailPrice) * 100 : 0;
                    const isLowStock = p.stock <= p.minStock;

                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{p.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            SKU: {p.sku || 'N/A'} • {p.business?.name || 'General'}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-slate-300">
                          {formatMoney(unitCost, p.currency as any)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-white">
                          {formatMoney(p.retailPrice, p.currency as any)}
                        </td>
                        <td className="py-3 px-3 text-right font-black text-emerald-400">
                          +{formatMoney(profit, p.currency as any)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-cyan-400">
                          {margin.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleQuickStockAdjust(p, -1)}
                              className="h-5 w-5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center justify-center font-bold"
                              title="Restar 1 u"
                            >
                              -
                            </button>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isLowStock
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}
                            >
                              {isLowStock && <AlertTriangle size={10} />}
                              {p.stock} {p.unit}
                            </span>
                            <button
                              onClick={() => handleQuickStockAdjust(p, 1)}
                              className="h-5 w-5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 flex items-center justify-center font-bold"
                              title="Sumar 1 u"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center text-slate-300 font-bold">
                          {p.estDailySales || 1} u/día
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => openEditProductModal(p)}
                              className="p-1.5 rounded-lg bg-slate-800 text-cyan-400 hover:bg-slate-700 hover:text-cyan-300 transition"
                              title="Editar producto"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => {
                                setTargetStockProduct(p);
                                setStockAdjustQty(10);
                                setIsStockAdjustModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 text-purple-400 hover:bg-slate-700 hover:text-purple-300 transition"
                              title="Entrada de mercancía / Reponer"
                            >
                              <Truck size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 rounded-lg bg-slate-800 text-rose-400 hover:bg-slate-700 hover:text-rose-300 transition"
                              title="Eliminar producto"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. TAB CONTENT: LIVE BUSINESS SIMULATION & PROJECTION */}
      {activeSubTab === 'simulation' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/40 via-navy-900 to-navy-900 p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Sparkles size={14} />
                  Simulador Operativo en Vivo
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Proyección Real de {currentBusiness ? currentBusiness.name : 'Todas las Empresas'}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Simula los ingresos, costos de ventas, gastos fijos y utilidad neta proyectada según el inventario actual y rotación diaria.
                </p>
              </div>

              {/* Demand Multiplier Slider */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1 w-full sm:w-64">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">Escenario de Ventas:</span>
                  <span className="text-cyan-400">{demandMultiplier}% {demandMultiplier === 100 ? '(Normal)' : demandMultiplier > 100 ? '(Temporada Alta)' : '(Conservador)'}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="200"
                  step="5"
                  value={demandMultiplier}
                  onChange={(e) => setDemandMultiplier(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>
          </div>

          {/* Primary Simulation Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Ventas Mes Proyectadas</span>
              <p className="mt-2 text-2xl font-black text-white">
                {formatMoney(simulation.monthlyRevenue, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Venta diaria: {formatMoney(simulation.dailyRevenue, currentBusiness?.currency as any)}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Costo de Ventas (COGS)</span>
              <p className="mt-2 text-2xl font-black text-rose-400">
                {formatMoney(simulation.monthlyCOGS, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Costo reposición mensual
              </span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Utilidad Bruta Mes</span>
              <p className="mt-2 text-2xl font-black text-cyan-400">
                {formatMoney(simulation.monthlyGrossProfit, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-cyan-400 font-bold mt-1 block">
                Margen Bruto: {simulation.grossMarginPercent}%
              </span>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 shadow-xl glow-emerald">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Utilidad Neta Mensual</span>
              <p className="mt-2 text-2xl font-black text-emerald-400">
                {formatMoney(simulation.monthlyNetProfit, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-slate-300 font-medium mt-1 block">
                Anual: {formatMoney(simulation.annualNetProfit, currentBusiness?.currency as any)}
              </span>
            </div>
          </div>

          {/* Secondary Financial Health Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">Punto de Equilibrio Mensual</span>
              <p className="text-lg font-black text-white mt-1">
                {formatMoney(simulation.breakEvenRevenue, currentBusiness?.currency as any)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Ventas mínimas para cubrir costos fijos ({formatMoney(simulation.monthlyFixedExpenses, currentBusiness?.currency as any)}/mes).
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">Cobertura de Inventario</span>
              <p className="text-lg font-black text-amber-400 mt-1">
                {simulation.daysOfInventory} días
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Tiempo estimado de rotación del stock actual antes de agotarse.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <span className="text-[10px] font-bold uppercase text-slate-400">Retorno sobre Capital (ROIC)</span>
              <p className="text-lg font-black text-emerald-400 mt-1">
                {simulation.roic}% Anual
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Rendimiento neto sobre el capital propio del negocio.
              </p>
            </div>
          </div>

          {/* Monthly Fixed Operating Costs Adjuster (Fully Editable) */}
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders size={16} className="text-cyan-400" />
                  Estructura de Gastos Fijos Mensuales (Editable)
                </h3>
                <p className="text-xs text-slate-400">Modifica los gastos operativos fijos para recalcular el punto de equilibrio y utilidad neta en vivo.</p>
              </div>
              <span className="text-xs font-bold text-slate-300">
                Total Fijos: {formatMoney(simulation.monthlyFixedExpenses, currentBusiness?.currency as any)}/mes
              </span>
            </div>

            {selectedBusinessId !== 'ALL' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Alquiler Local:</label>
                  <input
                    type="number"
                    value={simulation.costs.rent}
                    onChange={(e) => handleCostChange(selectedBusinessId, 'rent', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Nómina / Ayudante:</label>
                  <input
                    type="number"
                    value={simulation.costs.payroll}
                    onChange={(e) => handleCostChange(selectedBusinessId, 'payroll', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Energía / Agua:</label>
                  <input
                    type="number"
                    value={simulation.costs.utilities}
                    onChange={(e) => handleCostChange(selectedBusinessId, 'utilities', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Cloud / Servidores:</label>
                  <input
                    type="number"
                    value={simulation.costs.cloud}
                    onChange={(e) => handleCostChange(selectedBusinessId, 'cloud', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Marketing / Pauta:</label>
                  <input
                    type="number"
                    value={simulation.costs.marketing}
                    onChange={(e) => handleCostChange(selectedBusinessId, 'marketing', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Otros Imprevistos:</label>
                  <input
                    type="number"
                    value={simulation.costs.other}
                    onChange={(e) => handleCostChange(selectedBusinessId, 'other', Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white font-bold text-center focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Visual Chart: Revenue vs Cost Breakdown */}
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white mb-1">Top Artículos: Ingreso vs Costo vs Utilidad Mensual</h3>
            <p className="text-xs text-slate-400 mb-4">Comportamiento financiero individual por producto o servicio</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSimulationData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                  />
                  <Legend />
                  <Bar dataKey="Ingresos" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Costos" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Utilidad" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB CONTENT: INVENTORY & REORDER ALERTS */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Valor de Costo Inmovilizado</span>
              <p className="mt-2 text-2xl font-black text-cyan-400">
                {formatMoney(simulation.inventoryCostValue, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">Capital invertido en bodega</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Valor Potencial de Venta</span>
              <p className="mt-2 text-2xl font-black text-white">
                {formatMoney(simulation.inventoryRetailValue, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">A precio de venta minorista</span>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-navy-900 p-5 shadow-xl glow-emerald">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Ganancia Potencial en Bodega</span>
              <p className="mt-2 text-2xl font-black text-emerald-400">
                +{formatMoney(simulation.inventoryProfitPotential, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-emerald-400 font-semibold mt-1 block">Margen cautivo a realizar</span>
            </div>
          </div>

          {/* Reorder and Stock Table */}
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers size={16} className="text-purple-400" />
                  Existencias y Alertas de Reorden
                </h3>
                <p className="text-xs text-slate-400">Control de rotación, días de cobertura por producto y compras sugeridas a proveedores.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-3 px-3">Producto</th>
                    <th className="py-3 px-3 text-center">Stock Actual</th>
                    <th className="py-3 px-3 text-center">Stock Mínimo</th>
                    <th className="py-3 px-3 text-center">Rotación Diaria</th>
                    <th className="py-3 px-3 text-center">Días de Cobertura</th>
                    <th className="py-3 px-3 text-right">Compra Sugerida</th>
                    <th className="py-3 px-3 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {filteredProducts.map((p) => {
                    const daysLeft = p.estDailySales > 0 ? Math.round(p.stock / p.estDailySales) : 999;
                    const isCritical = p.stock <= p.minStock;
                    const suggestedOrder = Math.max(0, p.maxStock - p.stock);

                    return (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3 font-bold text-white">{p.name}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isCritical ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                          }`}>
                            {p.stock} {p.unit}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-slate-400">{p.minStock} {p.unit}</td>
                        <td className="py-3 px-3 text-center text-slate-300 font-bold">{p.estDailySales} u/día</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`font-bold ${daysLeft <= 7 ? 'text-rose-400' : daysLeft <= 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {daysLeft} días
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-cyan-400">
                          {suggestedOrder > 0 ? `${suggestedOrder} u (${formatMoney(suggestedOrder * p.purchasePrice, p.currency as any)})` : 'Stock Óptimo'}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => {
                              setTargetStockProduct(p);
                              setStockAdjustQty(suggestedOrder > 0 ? suggestedOrder : 10);
                              setIsStockAdjustModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 hover:bg-purple-500/30 text-[11px] font-bold transition"
                          >
                            + Reponer Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. TAB CONTENT: SALES & INVOICING */}
      {activeSubTab === 'sales' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Registro de Ventas y Cobranza</h3>
              <p className="text-xs text-slate-400">Historial de facturación con descuento automático de inventario.</p>
            </div>
            <button
              onClick={() => setIsSaleModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
            >
              <Plus size={14} />
              <span>Nueva Venta</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-3 px-3">Fecha</th>
                    <th className="py-3 px-3">Cliente</th>
                    <th className="py-3 px-3">Producto / Servicio</th>
                    <th className="py-3 px-3 text-center">Cantidad</th>
                    <th className="py-3 px-3 text-right">Precio Venta</th>
                    <th className="py-3 px-3 text-right">Total Cobrado</th>
                    <th className="py-3 px-3 text-right">Ganancia Neta</th>
                    <th className="py-3 px-3 text-center">Método</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {sales
                    .filter((s) => selectedBusinessId === 'ALL' || s.businessId === selectedBusinessId)
                    .map((s) => (
                      <tr key={s.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3 text-slate-400 font-mono">{s.date}</td>
                        <td className="py-3 px-3 font-bold text-white">{s.clientName}</td>
                        <td className="py-3 px-3 text-slate-200">{s.productName}</td>
                        <td className="py-3 px-3 text-center font-bold text-white">{s.quantity}</td>
                        <td className="py-3 px-3 text-right font-medium text-slate-300">
                          {formatMoney(s.unitPrice, currentBusiness?.currency as any)}
                        </td>
                        <td className="py-3 px-3 text-right font-black text-white">
                          {formatMoney(s.totalAmount, currentBusiness?.currency as any)}
                        </td>
                        <td className="py-3 px-3 text-right font-black text-emerald-400">
                          +{formatMoney(s.totalProfit, currentBusiness?.currency as any)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.paymentMethod === 'CONTADO' ? 'bg-emerald-500/20 text-emerald-400' :
                            s.paymentMethod === 'TRANSFERENCIA' ? 'bg-cyan-500/20 text-cyan-400' :
                            'bg-amber-500/20 text-amber-400'
                          }`}>
                            {s.paymentMethod}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 8. TAB CONTENT: CASH & FLOW */}
      {activeSubTab === 'cash' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Capital de Trabajo Actual</span>
              <p className="mt-2 text-2xl font-black text-white">
                {formatMoney(currentBusiness?.currentCapital || 120000, currentBusiness?.currency as any)}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">Saldo inicial: {formatMoney(currentBusiness?.initialCapital || 100000, currentBusiness?.currency as any)}</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Ingresos Totales Caja</span>
              <p className="mt-2 text-2xl font-black text-emerald-400">
                +{formatMoney(
                  cashMovements
                    .filter((c) => (selectedBusinessId === 'ALL' || c.businessId === selectedBusinessId) && c.type === 'INGRESO')
                    .reduce((sum, c) => sum + c.amount, 0),
                  currentBusiness?.currency as any
                )}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">Flujo de cobranza operativa</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Egresos Totales Caja</span>
              <p className="mt-2 text-2xl font-black text-rose-400">
                -{formatMoney(
                  cashMovements
                    .filter((c) => (selectedBusinessId === 'ALL' || c.businessId === selectedBusinessId) && c.type === 'EGRESO')
                    .reduce((sum, c) => sum + c.amount, 0),
                  currentBusiness?.currency as any
                )}
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">Pagos proveedores y fletes</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white">Libro de Caja y Movimientos</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                    <th className="py-3 px-3">Fecha</th>
                    <th className="py-3 px-3">Concepto</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-3 text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {cashMovements
                    .filter((c) => selectedBusinessId === 'ALL' || c.businessId === selectedBusinessId)
                    .map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3 text-slate-400 font-mono">{c.date}</td>
                        <td className="py-3 px-3 text-white font-bold">{c.concept}</td>
                        <td className="py-3 px-3">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                            {c.category}
                          </span>
                        </td>
                        <td className={`py-3 px-3 text-right font-black ${c.type === 'INGRESO' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {c.type === 'INGRESO' ? '+' : '-'}{formatMoney(c.amount, currentBusiness?.currency as any)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 9. TAB CONTENT: CLIENTS DIRECTORY */}
      {activeSubTab === 'clients' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Directorio de Clientes Comerciales</h3>
              <p className="text-xs text-slate-400">Gestión de cartera de clientes, límites de crédito y saldos pendientes.</p>
            </div>
            <button
              onClick={() => setIsClientModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
            >
              <Plus size={14} />
              <span>Nuevo Cliente</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients
              .filter((c) => selectedBusinessId === 'ALL' || c.businessId === selectedBusinessId)
              .map((c) => (
                <div key={c.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-5 shadow-xl space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-sm">{c.name}</h4>
                      <p className="text-xs text-slate-400">{c.contactName}</p>
                    </div>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-cyan-400">
                      {c.type}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-slate-300 border-t border-slate-800 pt-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Teléfono:</span>
                      <span className="font-mono text-slate-200">{c.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Comprado:</span>
                      <span className="font-bold text-emerald-400">{formatMoney(c.totalPurchased, currentBusiness?.currency as any)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Saldo Pendiente:</span>
                      <span className={`font-bold ${c.balanceDue > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                        {formatMoney(c.balanceDue, currentBusiness?.currency as any)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* MODAL: REGISTRAR / EDITAR PRODUCTO */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Package className="text-emerald-400" size={18} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {editingProduct ? 'Editar Producto o Servicio' : 'Registrar Producto o Servicio'}
                </h3>
              </div>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-slate-300 font-semibold mb-1 block">Nombre del Producto / Servicio:</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="Ej: Varilla de Acero 3/8 o Licencia Mensual"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Empresa Asignada:</label>
                  <select
                    value={productForm.businessId}
                    onChange={(e) => setProductForm({ ...productForm, businessId: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.currency})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Código SKU:</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
                    placeholder="Ej: FER-VAR-01"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Categoría:</label>
                  <input
                    type="text"
                    required
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="Ej: Construcción, SaaS, Hardware"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Unidad de Medida:</label>
                  <select
                    value={productForm.unit}
                    onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="UNIDAD">UNIDAD</option>
                    <option value="MES">MES (Suscripción)</option>
                    <option value="AÑO">AÑO (Suscripción)</option>
                    <option value="SERVICIO">SERVICIO (Horas/Contrato)</option>
                    <option value="BOLSA">BOLSA</option>
                    <option value="GALÓN">GALÓN</option>
                    <option value="TUBO">TUBO</option>
                    <option value="VARILLA">VARILLA</option>
                    <option value="LIBRA">LIBRA</option>
                  </select>
                </div>
              </div>

              {/* Cost & Price Structure */}
              <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 block">
                  Estructura de Precios y Costos
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Precio Compra:</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={productForm.purchasePrice}
                      onChange={(e) => setProductForm({ ...productForm, purchasePrice: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Flete / Transporte:</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.transportCost}
                      onChange={(e) => setProductForm({ ...productForm, transportCost: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="text-emerald-400 block mb-1 font-bold">Precio Venta:</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={productForm.retailPrice}
                      onChange={(e) => setProductForm({ ...productForm, retailPrice: Number(e.target.value) })}
                      className="w-full rounded-lg border border-emerald-500/50 bg-slate-900 px-2 py-1.5 text-emerald-400 font-black text-center"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Precio Mayorista:</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.wholesalePrice}
                      onChange={(e) => setProductForm({ ...productForm, wholesalePrice: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Stock and Sales Estimation */}
              <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 block">
                  Inventario y Rotación Diaria Estimada
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Stock Actual:</label>
                    <input
                      type="number"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Stock Mínimo:</label>
                    <input
                      type="number"
                      value={productForm.minStock}
                      onChange={(e) => setProductForm({ ...productForm, minStock: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Stock Máximo:</label>
                    <input
                      type="number"
                      value={productForm.maxStock}
                      onChange={(e) => setProductForm({ ...productForm, maxStock: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="text-cyan-400 block mb-1 font-bold">Ventas/Día Est.:</label>
                    <input
                      type="number"
                      step="0.1"
                      value={productForm.estDailySales}
                      onChange={(e) => setProductForm({ ...productForm, estDailySales: Number(e.target.value) })}
                      className="w-full rounded-lg border border-cyan-500/50 bg-slate-900 px-2 py-1.5 text-cyan-400 font-bold text-center"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REGISTRAR VENTA */}
      {isSaleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="text-emerald-400" size={18} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Registrar Venta / Facturación
                </h3>
              </div>
              <button onClick={() => setIsSaleModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRegisterSale} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Producto o Servicio Vendido:</label>
                <select
                  required
                  value={saleForm.productId}
                  onChange={(e) => setSaleForm({ ...saleForm, productId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">-- Seleccionar Producto --</option>
                  {filteredProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stock: {p.stock} | {formatMoney(p.retailPrice, p.currency as any)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Cliente:</label>
                <select
                  value={saleForm.clientId}
                  onChange={(e) => setSaleForm({ ...saleForm, clientId: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">Cliente Mostrador / Ocasional</option>
                  {clients
                    .filter((c) => selectedBusinessId === 'ALL' || c.businessId === selectedBusinessId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.type})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Cantidad a Vender:</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={saleForm.quantity}
                    onChange={(e) => setSaleForm({ ...saleForm, quantity: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-bold text-center focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold mb-1 block">Método de Pago:</label>
                  <select
                    value={saleForm.paymentMethod}
                    onChange={(e) => setSaleForm({ ...saleForm, paymentMethod: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="CONTADO">Contado / Efectivo</option>
                    <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                    <option value="TARJETA">Tarjeta Débito/Crédito</option>
                    <option value="CREDITO">Crédito Comercial (CxC)</option>
                  </select>
                </div>
              </div>

              <div className="bg-emerald-950/30 p-3 rounded-xl border border-emerald-500/20 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400">Impacto Inmediato:</span>
                <p className="text-slate-300">
                  Descontará unidades del inventario y registrará el cobro en la caja operativa del negocio.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSaleModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
                >
                  Confirmar Venta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ENTRADA DE STOCK / COMPRA A PROVEEDOR */}
      {isStockAdjustModalOpen && targetStockProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Entrada de Mercancía / Reponer
              </h3>
              <button onClick={() => setIsStockAdjustModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="text-xs space-y-2">
              <p className="text-white font-bold">{targetStockProduct.name}</p>
              <p className="text-slate-400">Stock actual: {targetStockProduct.stock} {targetStockProduct.unit}</p>
              <div>
                <label className="text-slate-300 font-semibold mb-1 block">Unidades a Ingresar:</label>
                <input
                  type="number"
                  min="1"
                  value={stockAdjustQty}
                  onChange={(e) => setStockAdjustQty(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white font-black text-center text-lg focus:border-purple-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-cyan-400 font-semibold">
                Costo total estimado: {formatMoney(stockAdjustQty * targetStockProduct.purchasePrice, targetStockProduct.currency as any)}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setIsStockAdjustModalOpen(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeStockAdjustment}
                className="rounded-xl bg-purple-500 px-5 py-2 font-bold text-white shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 transition"
              >
                Ingresar a Inventario
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NUEVO CLIENTE */}
      {isClientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-navy-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Registrar Cliente Comercial
              </h3>
              <button onClick={() => setIsClientModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Nombre o Razón Social:</label>
                <input
                  type="text"
                  required
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  placeholder="Ej: Distribuidora El Centro"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Persona de Contacto:</label>
                <input
                  type="text"
                  value={clientForm.contactName}
                  onChange={(e) => setClientForm({ ...clientForm, contactName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  placeholder="Ej: Lic. Mario Torres"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Teléfono:</label>
                  <input
                    type="text"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="+505 8888-0000"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Tipo de Cliente:</label>
                  <select
                    value={clientForm.type}
                    onChange={(e) => setClientForm({ ...clientForm, type: e.target.value as any })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="B2B">B2B Empresa</option>
                    <option value="RECURRENTE">Recurrente / SaaS</option>
                    <option value="MAYORISTA">Mayorista</option>
                    <option value="B2C">Minorista</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-black shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition"
                >
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
