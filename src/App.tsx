import React from 'react';
import { FinancialProvider, useFinancial } from './context/FinancialContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { BottomNavigation } from './components/layout/BottomNavigation';
import { MobileDrawer } from './components/layout/MobileDrawer';
import { NewTransactionModal } from './components/NewTransactionModal';
import { QuickAmountsEditorModal } from './components/QuickAmountsEditorModal';

// Existing V2 Views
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

// New V3 Financial Freedom Views
import { AccountingView } from './views/AccountingView';
import { CapitalControlView } from './views/CapitalControlView';
import { CompoundInterestView } from './views/CompoundInterestView';
import { FinancialFreedomView } from './views/FinancialFreedomView';
import { NicaraguaObservatoryView } from './views/NicaraguaObservatoryView';
import { TradeIntelligenceView } from './views/TradeIntelligenceView';
import { OpportunityRadarView } from './views/OpportunityRadarView';
import { SupplierObservatoryView } from './views/SupplierObservatoryView';
import { CapitalOptimizerView } from './views/CapitalOptimizerView';
import { SalesCrmView } from './views/SalesCrmView';
import { MonteCarloView } from './views/MonteCarloView';
import { ProductivityView } from './views/ProductivityView';

const MainContent: React.FC = () => {
  const { activeTab, isAmountsEditorOpen, setIsAmountsEditorOpen } = useFinancial();

  const renderView = () => {
    switch (activeTab) {
      // V3 Strategic Centers
      case 'dashboard':
        return <DashboardView />;
      case 'capital-control':
        return <CapitalControlView />;
      case 'financial-freedom':
        return <FinancialFreedomView />;
      case 'accounting':
        return <AccountingView />;
      case 'compound-interest':
        return <CompoundInterestView />;
      case 'nicaragua-observatory':
        return <NicaraguaObservatoryView />;
      case 'trade-intelligence':
        return <TradeIntelligenceView />;
      case 'opportunity-radar':
        return <OpportunityRadarView />;
      case 'supplier-observatory':
        return <SupplierObservatoryView />;
      case 'capital-optimizer':
        return <CapitalOptimizerView />;
      case 'sales-crm':
        return <SalesCrmView />;
      case 'monte-carlo':
        return <MonteCarloView />;
      case 'productivity':
        return <ProductivityView />;

      // Core Financials & Operations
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
    <div className="flex h-[100dvh] w-screen overflow-hidden bg-navy-950 font-sans text-slate-100">
      <Sidebar />
      <MobileDrawer />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6 pb-24 lg:pb-8">
          <div className="mx-auto max-w-7xl">
            {renderView()}
          </div>
        </main>
      </div>
      <BottomNavigation />
      <NewTransactionModal />
      <QuickAmountsEditorModal
        isOpen={isAmountsEditorOpen}
        onClose={() => setIsAmountsEditorOpen(false)}
      />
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
