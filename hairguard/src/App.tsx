/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { DashboardPage } from './pages/DashboardPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { HomePage } from './pages/HomePage';
import {
  ContactPage,
  PrivacyPage,
  SafetyDisclaimerPage,
  TermsPage,
} from './pages/LegalAndContactPages';
import { ShopPage } from './pages/ShopPage';

function AppShell() {
  const { route, toast } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#07090D] text-[#F1F5F9]">
      <Navbar />

      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'features' && <FeaturesPage />}
        {route === 'dashboard' && <DashboardPage />}
        {route === 'shop' && <ShopPage />}
        {route === 'about' && <AboutPage />}
        {route === 'feedback' && <FeedbackPage />}
        {route === 'admin' && <AdminPage />}
        {route === 'contact' && <ContactPage />}
        {route === 'privacy' && <PrivacyPage />}
        {route === 'terms' && <TermsPage />}
        {route === 'safety' && <SafetyDisclaimerPage />}
      </main>

      <Footer />
      <CartDrawer />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl bg-[#131922] border border-[#3B82F6]/40 text-sm text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
