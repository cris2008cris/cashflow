import React from 'react';
import { FinancialProvider, useFinancial } from './context/FinancialContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { NewTransactionModal } from './components/NewTransactionModal';

// Views
import { DashboardView } from './views/DashboardView';
import { PersonalFinanceView } from './views/PersonalFinanceView';
import { AccountsView } from './views/AccountsView';
import { TransactionsView } from './views/TransactionsView';
import { BusinessesView } from './views/BusinessesView';
import { ProductsView } from './views/ProductsView';
import { ProductSimulatorView } from './views/ProductSimulatorView';
import { BusinessSimulatorView } from './views/BusinessSimulatorView';
import { SaaSSimulatorView } from './views/SaaSSimulatorView';
import { GoalsView } from './views/GoalsView';
import { DebtsView } from './views/DebtsView';
import { AssetsView } from './views/AssetsView';
import { ScenariosView } from './views/ScenariosView';
import { ProjectionsView } from './views/ProjectionsView';
import { BusinessComparatorView } from './views/BusinessComparatorView';
import { MarketResearchView } from './views/MarketResearchView';
import { MoneyDistributionView } from './views/MoneyDistributionView';
import { AssistantView } from './views/AssistantView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';

const MainContent: React.FC = () => {
  const { activeTab } = useFinancial();

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'personal':
        return <PersonalFinanceView />;
      case 'accounts':
        return <AccountsView />;
      case 'transactions':
        return <TransactionsView />;
      case 'businesses':
        return <BusinessesView />;
      case 'products':
      case 'inventory':
        return <ProductsView />;
      case 'sim-products':
        return <ProductSimulatorView />;
      case 'sim-business':
        return <BusinessSimulatorView />;
      case 'sim-saas':
        return <SaaSSimulatorView />;
      case 'sim-inverse':
      case 'goals':
        return <GoalsView />;
      case 'debts':
        return <DebtsView />;
      case 'assets':
        return <AssetsView />;
      case 'scenarios':
        return <ScenariosView />;
      case 'projections':
        return <ProjectionsView />;
      case 'business-comparator':
        return <BusinessComparatorView />;
      case 'market-research':
        return <MarketResearchView />;
      case 'distribution':
        return <MoneyDistributionView />;
      case 'assistant':
        return <AssistantView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-navy-950 font-sans text-slate-100">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-6 py-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {renderView()}
          </div>
        </main>
      </div>
      <NewTransactionModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <FinancialProvider>
      <MainContent />
    </FinancialProvider>
  );
};
