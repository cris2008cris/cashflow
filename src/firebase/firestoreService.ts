import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './config';
import * as Seed from './seed-data';
import {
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
  MoneyDistributionRule
} from '../types';

// Helper to load or initialize local storage cache
function getLocal<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(`finempire_${key}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(`Error reading local cache for ${key}`, e);
  }
  return defaultVal;
}

function setLocal<T>(key: string, val: T): void {
  try {
    localStorage.setItem(`finempire_${key}`, JSON.stringify(val));
  } catch (e) {
    console.warn(`Error writing local cache for ${key}`, e);
  }
}

// Initial state cache
const state = {
  exchangeRates: getLocal('exchangeRates', Seed.initialExchangeRates as ExchangeRate[]),
  businesses: getLocal('businesses', Seed.initialBusinesses as Business[]),
  accounts: getLocal('accounts', Seed.initialAccounts as FinancialAccount[]),
  incomeSources: getLocal('incomeSources', Seed.initialIncomeSources as IncomeSource[]),
  expenseCategories: getLocal('expenseCategories', Seed.initialExpenseCategories as ExpenseCategory[]),
  products: getLocal('products', Seed.initialProducts as any[]),
  debts: getLocal('debts', Seed.initialDebts as any[]),
  assets: getLocal('assets', Seed.initialAssets as Asset[]),
  goals: getLocal('goals', Seed.initialGoals as FinancialGoal[]),
  scenarios: getLocal('scenarios', Seed.initialScenarios as FinancialScenario[]),
  saaSSimulation: getLocal('saaSSimulation', Seed.initialSaaSSimulation),
  marketResearch: getLocal('marketResearch', Seed.initialMarketResearch),
  moneyDistribution: getLocal('moneyDistribution', Seed.initialMoneyDistribution as any),
  transactions: getLocal('transactions', Seed.initialTransactions as any[]),
};

let isInitialized = false;

export async function initFirestore(): Promise<void> {
  if (isInitialized) return;
  isInitialized = true;

  try {
    const checkColl = async (collName: string, initialItems: any[], stateKey: keyof typeof state) => {
      try {
        const snap = await getDocs(collection(db, collName));
        if (snap.empty) {
          console.log(`🌱 Sembrando ${collName} en Firestore (cashflow-e57bf)...`);
          const writes = initialItems.map(async (item) => {
            const id = item.id || String(Date.now() + Math.random());
            await setDoc(doc(db, collName, id), { ...item, id });
          });
          await Promise.all(writes);
        } else {
          const remoteItems = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          state[stateKey] = remoteItems as any;
          setLocal(stateKey, remoteItems);
        }
      } catch (err: any) {
        console.warn(`Firestore collection ${collName} note:`, err.message || err);
      }
    };

    await Promise.all([
      checkColl('businesses', Seed.initialBusinesses, 'businesses'),
      checkColl('accounts', Seed.initialAccounts, 'accounts'),
      checkColl('incomeSources', Seed.initialIncomeSources, 'incomeSources'),
      checkColl('expenseCategories', Seed.initialExpenseCategories, 'expenseCategories'),
      checkColl('products', Seed.initialProducts, 'products'),
      checkColl('debts', Seed.initialDebts, 'debts'),
      checkColl('assets', Seed.initialAssets, 'assets'),
      checkColl('goals', Seed.initialGoals, 'goals'),
      checkColl('scenarios', Seed.initialScenarios, 'scenarios'),
      checkColl('marketResearch', Seed.initialMarketResearch, 'marketResearch'),
      checkColl('transactions', Seed.initialTransactions, 'transactions'),
    ]);
  } catch (err) {
    console.warn('Firestore sync note:', err);
  }
}

// Ensure init is invoked
initFirestore();

// Generic helper to get collection items
export async function getCollectionItems<T>(collName: string, stateKey: keyof typeof state): Promise<T[]> {
  try {
    const snap = await getDocs(collection(db, collName));
    if (!snap.empty) {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as unknown as T[];
      state[stateKey] = items as any;
      setLocal(stateKey, items);
      return items;
    }
  } catch (err) {
    // Fall back to state / local cache
  }
  return state[stateKey] as unknown as T[];
}

// Generic helper to add item
export async function addItem<T extends { id?: string }>(collName: string, stateKey: keyof typeof state, item: T): Promise<T> {
  const id = item.id || `${collName.substring(0, 3)}-${Date.now()}`;
  const newItem = { ...item, id };

  (state[stateKey] as any[]).unshift(newItem);
  setLocal(stateKey, state[stateKey]);

  try {
    await setDoc(doc(db, collName, id), newItem);
  } catch (err) {
    console.warn(`Firestore write note for ${collName}:`, err);
  }
  return newItem;
}

// Generic helper to update item
export async function updateItem<T extends { id: string }>(collName: string, stateKey: keyof typeof state, id: string, updates: Partial<T>): Promise<T | null> {
  const list = state[stateKey] as any[];
  const idx = list.findIndex((x) => x.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updates };
    setLocal(stateKey, list);
    try {
      await updateDoc(doc(db, collName, id), updates as any);
    } catch (err) {
      console.warn(`Firestore update note for ${collName}:`, err);
    }
    return list[idx];
  }
  return null;
}

// Generic helper to delete item
export async function deleteItem(collName: string, stateKey: keyof typeof state, id: string): Promise<boolean> {
  const list = state[stateKey] as any[];
  const idx = list.findIndex((x) => x.id === id);
  if (idx !== -1) {
    list.splice(idx, 1);
    setLocal(stateKey, list);
    try {
      await deleteDoc(doc(db, collName, id));
    } catch (err) {
      console.warn(`Firestore delete note for ${collName}:`, err);
    }
    return true;
  }
  return false;
}

export const firestoreService = {
  getState: () => state,
  getExchangeRates: (): Promise<ExchangeRate[]> => getCollectionItems<ExchangeRate>('exchangeRates', 'exchangeRates'),
  getBusinesses: (): Promise<Business[]> => getCollectionItems<Business>('businesses', 'businesses'),
  getAccounts: (): Promise<FinancialAccount[]> => getCollectionItems<FinancialAccount>('accounts', 'accounts'),
  getIncomeSources: (): Promise<IncomeSource[]> => getCollectionItems<IncomeSource>('incomeSources', 'incomeSources'),
  getExpenseCategories: (): Promise<ExpenseCategory[]> => getCollectionItems<ExpenseCategory>('expenseCategories', 'expenseCategories'),
  getProducts: (): Promise<any[]> => {
    // If local list is missing items from expanded seed, auto-merge
    const currentList = state.products as any[];
    if (currentList.length < Seed.initialProducts.length) {
      const existingIds = new Set(currentList.map((p) => p.id));
      const missing = Seed.initialProducts.filter((p) => !existingIds.has(p.id));
      if (missing.length > 0) {
        state.products = [...currentList, ...missing];
        setLocal('products', state.products);
      }
    }
    return getCollectionItems<any>('products', 'products');
  },
  getDebts: (): Promise<any[]> => getCollectionItems<any>('debts', 'debts'),
  getAssets: (): Promise<Asset[]> => getCollectionItems<Asset>('assets', 'assets'),
  getGoals: (): Promise<FinancialGoal[]> => getCollectionItems<FinancialGoal>('goals', 'goals'),
  getScenarios: (): Promise<FinancialScenario[]> => getCollectionItems<FinancialScenario>('scenarios', 'scenarios'),
  getMarketResearch: (): Promise<any[]> => getCollectionItems<any>('marketResearch', 'marketResearch'),
  getTransactions: (): Promise<any[]> => getCollectionItems<any>('transactions', 'transactions'),

  addExchangeRate: (data: any) => addItem('exchangeRates', 'exchangeRates', data),
  addBusiness: (data: any) => addItem('businesses', 'businesses', data),
  updateBusiness: (id: string, updates: any) => updateItem('businesses', 'businesses', id, updates),
  deleteBusiness: (id: string) => deleteItem('businesses', 'businesses', id),

  addAccount: (data: any) => addItem('accounts', 'accounts', data),
  updateAccount: (id: string, updates: any) => updateItem('accounts', 'accounts', id, updates),
  deleteAccount: (id: string) => deleteItem('accounts', 'accounts', id),

  addIncomeSource: (data: any) => addItem('incomeSources', 'incomeSources', data),
  updateIncomeSource: (id: string, updates: any) => updateItem('incomeSources', 'incomeSources', id, updates),
  deleteIncomeSource: (id: string) => deleteItem('incomeSources', 'incomeSources', id),

  addExpenseCategory: (data: any) => addItem('expenseCategories', 'expenseCategories', data),
  updateExpenseCategory: (id: string, updates: any) => updateItem('expenseCategories', 'expenseCategories', id, updates),
  deleteExpenseCategory: (id: string) => deleteItem('expenseCategories', 'expenseCategories', id),

  addTransaction: (data: any) => addItem('transactions', 'transactions', data),
  updateTransaction: (id: string, updates: any) => updateItem('transactions', 'transactions', id, updates),
  deleteTransaction: (id: string) => deleteItem('transactions', 'transactions', id),

  addProduct: (data: any) => addItem('products', 'products', data),
  updateProduct: (id: string, updates: any) => updateItem('products', 'products', id, updates),
  deleteProduct: (id: string) => deleteItem('products', 'products', id),

  addDebt: (data: any) => addItem('debts', 'debts', data),
  updateDebt: (id: string, updates: any) => updateItem('debts', 'debts', id, updates),
  deleteDebt: (id: string) => deleteItem('debts', 'debts', id),

  addAsset: (data: any) => addItem('assets', 'assets', data),
  updateAsset: (id: string, updates: any) => updateItem('assets', 'assets', id, updates),
  deleteAsset: (id: string) => deleteItem('assets', 'assets', id),

  addGoal: (data: any) => addItem('goals', 'goals', data),
  updateGoal: (id: string, updates: any) => updateItem('goals', 'goals', id, updates),
  deleteGoal: (id: string) => deleteItem('goals', 'goals', id),

  addMarketResearch: (data: any) => addItem('marketResearch', 'marketResearch', data),

  getMoneyDistribution: async (): Promise<any> => {
    try {
      const snap = await getDocs(collection(db, 'moneyDistribution'));
      if (!snap.empty) {
        const d = snap.docs[0].data();
        state.moneyDistribution = d as any;
        setLocal('moneyDistribution', d);
        return d;
      }
    } catch (e) {}
    return state.moneyDistribution;
  },

  updateMoneyDistribution: async (data: any): Promise<any> => {
    state.moneyDistribution = { ...state.moneyDistribution, ...data };
    setLocal('moneyDistribution', state.moneyDistribution);
    try {
      await setDoc(doc(db, 'moneyDistribution', 'main-rule'), state.moneyDistribution);
    } catch (e) {}
    return state.moneyDistribution;
  },

  getSaaSSimulation: async () => {
    try {
      const snap = await getDocs(collection(db, 'saaSSimulations'));
      if (!snap.empty) {
        const d = snap.docs[0].data();
        state.saaSSimulation = d as any;
        setLocal('saaSSimulation', d);
        return d;
      }
    } catch (e) {}
    return state.saaSSimulation;
  },

  updateSaaSSimulation: async (data: any) => {
    state.saaSSimulation = { ...state.saaSSimulation, ...data };
    setLocal('saaSSimulation', state.saaSSimulation);
    try {
      await setDoc(doc(db, 'saaSSimulations', 'baseline'), state.saaSSimulation);
    } catch (e) {}
    return state.saaSSimulation;
  },
};
