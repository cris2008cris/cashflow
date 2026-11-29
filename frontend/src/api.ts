import { CurrencyType } from './types';

const API_BASE = '/api';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function fetchDashboard(businessId = 'ALL', currency: CurrencyType = 'NIO') {
  const res = await fetch(`${API_BASE}/dashboard?businessId=${businessId}&currency=${currency}`);
  return res.json();
}

export async function fetchPersonalFinance() {
  const res = await fetch(`${API_BASE}/personal-finance`);
  return res.json();
}

export async function fetchAccounts() {
  const res = await fetch(`${API_BASE}/accounts`);
  return res.json();
}

export async function createAccount(data: any) {
  const res = await fetch(`${API_BASE}/accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function transferFunds(data: {
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  notes?: string;
}) {
  const res = await fetch(`${API_BASE}/transfers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchTransactions(businessId = 'ALL') {
  const res = await fetch(`${API_BASE}/transactions?businessId=${businessId}`);
  return res.json();
}

export async function createTransaction(data: any) {
  const res = await fetch(`${API_BASE}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchBusinesses() {
  const res = await fetch(`${API_BASE}/businesses`);
  return res.json();
}

export async function createBusiness(data: any) {
  const res = await fetch(`${API_BASE}/businesses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchProducts(businessId = 'ALL') {
  const res = await fetch(`${API_BASE}/products?businessId=${businessId}`);
  return res.json();
}

export async function createProduct(data: any) {
  const res = await fetch(`${API_BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function simulateProductCalc(data: any) {
  const res = await fetch(`${API_BASE}/simulations/calculate-product`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function simulateBusinessCalc(data: any) {
  const res = await fetch(`${API_BASE}/simulations/business`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchSaaSSimulation() {
  const res = await fetch(`${API_BASE}/simulations/saas`);
  return res.json();
}

export async function simulateSaaSCalc(data: any) {
  const res = await fetch(`${API_BASE}/simulations/saas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchScenarios() {
  const res = await fetch(`${API_BASE}/scenarios`);
  return res.json();
}

export async function fetchDebts() {
  const res = await fetch(`${API_BASE}/debts`);
  return res.json();
}

export async function createDebt(data: any) {
  const res = await fetch(`${API_BASE}/debts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchAssets() {
  const res = await fetch(`${API_BASE}/assets`);
  return res.json();
}

export async function createAsset(data: any) {
  const res = await fetch(`${API_BASE}/assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchGoals() {
  const res = await fetch(`${API_BASE}/goals`);
  return res.json();
}

export async function createGoal(data: any) {
  const res = await fetch(`${API_BASE}/goals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function simulateInverseGoal(data: any) {
  const res = await fetch(`${API_BASE}/goals/inverse-simulation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchMarketResearch() {
  const res = await fetch(`${API_BASE}/market-research`);
  return res.json();
}

export async function fetchMoneyDistribution() {
  const res = await fetch(`${API_BASE}/money-distribution`);
  return res.json();
}

export async function updateMoneyDistribution(data: any) {
  const res = await fetch(`${API_BASE}/money-distribution`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchAssistantInsights() {
  const res = await fetch(`${API_BASE}/assistant/insights`);
  return res.json();
}

export async function fetchExchangeRates() {
  const res = await fetch(`${API_BASE}/settings/exchange-rates`);
  return res.json();
}

export async function createExchangeRate(data: { rate: number; source?: string }) {
  const res = await fetch(`${API_BASE}/settings/exchange-rates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}
