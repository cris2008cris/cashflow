import React, { createContext, useContext, useState, useEffect } from 'react';
import { CurrencyType } from '../types';

interface FinancialContextType {
  currency: CurrencyType;
  toggleCurrency: () => void;
  setCurrency: (c: CurrencyType) => void;
  exchangeRate: number;
  setExchangeRate: (rate: number) => void;
  selectedBusinessId: string;
  setSelectedBusinessId: (id: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  formatMoney: (amount: number, forceCurrency?: CurrencyType) => string;
  isNewBusinessModalOpen: boolean;
  setIsNewBusinessModalOpen: (open: boolean) => void;
  isNewTxModalOpen: boolean;
  setIsNewTxModalOpen: (open: boolean) => void;
  isAmountsEditorOpen: boolean;
  setIsAmountsEditorOpen: (open: boolean) => void;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

export const FinancialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<CurrencyType>('NIO');
  const [exchangeRate, setExchangeRate] = useState<number>(36.6243);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isNewBusinessModalOpen, setIsNewBusinessModalOpen] = useState(false);
  const [isNewTxModalOpen, setIsNewTxModalOpen] = useState(false);
  const [isAmountsEditorOpen, setIsAmountsEditorOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleCurrency = () => {
    setCurrency((prev) => (prev === 'NIO' ? 'USD' : 'NIO'));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const formatMoney = (amount: number, forceCurrency?: CurrencyType): string => {
    const cur = forceCurrency || currency;
    const formatted = new Intl.NumberFormat('es-NI', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));

    const sign = amount < 0 ? '-' : '';
    const symbol = cur === 'NIO' ? 'C$' : '$';
    return `${sign}${symbol}${formatted}`;
  };

  return (
    <FinancialContext.Provider
      value={{
        currency,
        toggleCurrency,
        setCurrency,
        exchangeRate,
        setExchangeRate,
        selectedBusinessId,
        setSelectedBusinessId,
        activeTab,
        setActiveTab,
        theme,
        toggleTheme,
        formatMoney,
        isNewBusinessModalOpen,
        setIsNewBusinessModalOpen,
        isNewTxModalOpen,
        setIsNewTxModalOpen,
        isAmountsEditorOpen,
        setIsAmountsEditorOpen,
      }}
    >
      {children}
    </FinancialContext.Provider>
  );
};

export const useFinancial = () => {
  const context = useContext(FinancialContext);
  if (!context) {
    throw new Error('useFinancial must be used within a FinancialProvider');
  }
  return context;
};
