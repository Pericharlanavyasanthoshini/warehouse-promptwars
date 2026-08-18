import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { CurrencyWelcomeModal } from './components/common/CurrencyWelcomeModal';
import { HeroSection } from './components/customer/HeroSection';
import { CategoryList } from './components/customer/CategoryList';
import { ProductListingView } from './components/customer/ProductListingView';
import { ProductDetailModal } from './components/customer/ProductDetailModal';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { MyOrdersView } from './components/customer/MyOrdersView';
import { ReviewsView } from './components/customer/ReviewsView';
import { UserProfileView } from './components/customer/UserProfileView';
import { WarehouseDashboard } from './components/warehouse/WarehouseDashboard';
import { BottleneckAnalysisView } from './components/analytics/BottleneckAnalysisView';
import { DecisionsLogView } from './components/analytics/DecisionsLogView';
import { VoiceAssistantModal } from './components/ai/VoiceAssistantModal';
import { VoiceFloatingButton } from './components/ai/VoiceFloatingButton';

const MainAppContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-500 selection:text-white font-sans antialiased">
      {/* Top Main Navigation Header */}
      <Header />

      {/* Main Dynamic View Content */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div className="space-y-4">
            <HeroSection />
            <CategoryList />
            <div className="border-t border-slate-200">
              <ProductListingView />
            </div>
          </div>
        )}

        {activeTab === 'products' && <ProductListingView />}

        {activeTab === 'warehouse' && <WarehouseDashboard />}

        {activeTab === 'orders' && <MyOrdersView />}

        {activeTab === 'bottlenecks' && <BottleneckAnalysisView />}

        {activeTab === 'decisions' && <DecisionsLogView />}

        {activeTab === 'reviews' && <ReviewsView />}

        {activeTab === 'profile' && <UserProfileView />}
      </main>

      {/* AI Voice Assistant Components */}
      <VoiceAssistantModal />
      <VoiceFloatingButton />

      {/* Global Modals & Overlays */}
      <ProductDetailModal />
      <CartDrawer />
      <CheckoutModal />
      <CurrencyWelcomeModal />
      <ToastContainer />

      {/* Main Global Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
