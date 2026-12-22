/**
 * PowerGuard India - Master Application Controller
 * Week 1 Production Foundation
 */

import React, { useState, useEffect } from 'react';
import { User } from './types';
import { storage } from './services/storage';
import { notificationsApi, outagesApi } from './services/api';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ConsumerRightsPage } from './pages/public/ConsumerRightsPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Authenticated Consumer Views
import { DashboardView } from './pages/consumer/DashboardView';
import { ConnectionsView } from './pages/consumer/ConnectionsView';
import { ReportOutageView } from './pages/consumer/ReportOutageView';
import { ActiveOutagesView } from './pages/consumer/ActiveOutagesView';
import { OutageHistoryView } from './pages/consumer/OutageHistoryView';
import { OutageDetailsView } from './pages/consumer/OutageDetailsView';
import { EvidenceManagerView } from './pages/consumer/EvidenceManagerView';
import { AIAssistant } from './components/ai/AIAssistant';
import { NotificationsView } from './pages/consumer/NotificationsView';
import { ProfileSettingsView } from './pages/consumer/ProfileSettingsView';
import { OutageMapView } from './pages/consumer/OutageMapView';
import { FinancialImpactView } from './pages/consumer/FinancialImpactView';
import { InsuranceView } from './pages/consumer/InsuranceView';
import { ClaimsView } from './pages/consumer/ClaimsView';
import { IndustryRiskSimulatorView } from './pages/consumer/IndustryRiskSimulatorView';
import { CostValueMasterView } from './pages/consumer/CostValueMasterView';
import { WhatIfSimulatorView } from './pages/consumer/WhatIfSimulatorView';
import { IncidentCommandView } from './pages/consumer/IncidentCommandView';
import { PowerQualityView } from './pages/consumer/PowerQualityView';
import { PredictiveMaintenanceView } from './pages/consumer/PredictiveMaintenanceView';
import { ResilienceMapView } from './pages/consumer/ResilienceMapView';
import { ReportsView } from './pages/consumer/ReportsView';

// Future Architecture Views (Phases 2 & 3)
import { AIAnalyticsView } from './pages/future/AIAnalyticsView';
import { CompensationEngineView } from './pages/future/CompensationEngineView';
import { GrievancesView } from './pages/future/GrievancesView';
import { ReliabilityMetricsView } from './pages/future/ReliabilityMetricsView';
import { AdminPortalView } from './pages/future/AdminPortalView';
import { AuditTrailView } from './pages/future/AuditTrailView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => storage.getCurrentUser());
  const [currentView, setCurrentView] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash) return hash;
    const user = storage.getCurrentUser();
    return user ? 'dashboard' : 'landing';
  });
  const [selectedEntityId, setSelectedEntityId] = useState<string | undefined>(undefined);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [activeOutagesCount, setActiveOutagesCount] = useState<number>(0);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('powerguard_theme');
    return (saved === 'dark' || saved === 'light') ? saved : 'light';
  });
  const [isFactoryMode, setIsFactoryMode] = useState<boolean>(false);

  // Sync with browser URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const fullHash = window.location.hash.replace(/^#\/?/, '').trim();
      if (!fullHash) return;
      const [view, id] = fullHash.split('/');
      if (view && view !== currentView) {
        setCurrentView(view);
        if (id) setSelectedEntityId(id);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentView]);

  useEffect(() => {
    localStorage.setItem('powerguard_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleFactoryMode = () => {
    setIsFactoryMode(prev => !prev);
  };

  // Sync notifications & active outages count
  useEffect(() => {
    async function syncCounts() {
      if (currentUser) {
        const notifsRes = await notificationsApi.list(currentUser.id);
        if (notifsRes.success && notifsRes.data) {
          setUnreadNotificationsCount(notifsRes.data.filter(n => !n.read).length);
        }
        const outagesRes = await outagesApi.list({ userId: currentUser.id });
        if (outagesRes.success && outagesRes.data) {
          const ongoing = outagesRes.data.filter(o => o.status !== 'restored' && o.status !== 'closed');
          setActiveOutagesCount(ongoing.length);
        }
      }
    }
    syncCounts();
  }, [currentUser, currentView]);

  const handleNavigate = (view: string, id?: string) => {
    setCurrentView(view);
    setSelectedEntityId(id);
    const targetHash = id ? `${view}/${id}` : view;
    if (window.location.hash.replace(/^#\/?/, '') !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    storage.setCurrentUser(user);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    storage.setCurrentUser(null);
    setCurrentView('landing');
  };

  const handleResetDemo = () => {
    storage.resetToDemo();
    setCurrentUser(storage.getCurrentUser());
    setCurrentView('dashboard');
  };

  // Render view router
  const renderContent = () => {
    // 1. Public or Auth pages
    if (currentView === 'landing' || (!currentUser && currentView === 'dashboard')) {
      return (
        <LandingPage
          onNavigate={handleNavigate}
          onGetStarted={() => setCurrentView(currentUser ? 'dashboard' : 'register')}
        />
      );
    }
    if (currentView === 'about') {
      return (
        <AboutPage
          onNavigate={handleNavigate}
          onGetStarted={() => setCurrentView(currentUser ? 'dashboard' : 'register')}
        />
      );
    }
    if (currentView === 'how_it_works') {
      return (
        <HowItWorksPage
          onNavigate={handleNavigate}
          onGetStarted={() => setCurrentView(currentUser ? 'dashboard' : 'register')}
        />
      );
    }
    if (currentView === 'consumer_rights') {
      return (
        <ConsumerRightsPage
          onNavigate={handleNavigate}
          onGetStarted={() => setCurrentView(currentUser ? 'dashboard' : 'register')}
        />
      );
    }
    if (currentView === 'contact') {
      return <ContactPage />;
    }
    if (currentView === 'login') {
      return (
        <LoginPage
          onSuccess={handleLoginSuccess}
          onNavigateRegister={() => setCurrentView('register')}
          onNavigateHome={() => setCurrentView('landing')}
        />
      );
    }
    if (currentView === 'register') {
      return (
        <RegisterPage
          onSuccess={handleLoginSuccess}
          onNavigateLogin={() => setCurrentView('login')}
        />
      );
    }

    // 2. Authenticated Consumer Views (User guaranteed present)
    if (!currentUser) {
      return (
        <LoginPage
          onSuccess={handleLoginSuccess}
          onNavigateRegister={() => setCurrentView('register')}
          onNavigateHome={() => setCurrentView('landing')}
        />
      );
    }

    switch (currentView) {
      case 'dashboard':
        return <DashboardView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'connections':
        return <ConnectionsView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'report_outage':
        return <ReportOutageView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'active_outages':
        return <ActiveOutagesView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'outage_history':
        return <OutageHistoryView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'outage_details':
        return (
          <OutageDetailsView
            outageId={selectedEntityId || 'out-2026-0924-01'}
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onBack={() => handleNavigate('outage_history')}
          />
        );
      
      case 'evidence':
        return <EvidenceManagerView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'notifications':
        return <NotificationsView currentUser={currentUser} onNavigate={handleNavigate} />;
      
      case 'profile':
      case 'settings':
        return (
          <ProfileSettingsView
            currentUser={currentUser}
            onUpdateUser={u => setCurrentUser(u)}
          />
        );
      
      case 'outage_map':
        return <OutageMapView />;

      case 'ai_analytics':
        return <AIAnalyticsView />;
      
      case 'financial_impact':
      case 'compensation':
        return <FinancialImpactView currentUser={currentUser} onNavigate={handleNavigate} />;

      case 'cost_master':
      case 'cost_configuration':
      case 'labour_rates':
      case 'equipment_assets':
      case 'material_prices':
      case 'tooling_assets':
      case 'production_rates':
      case 'supplier_prices':
      case 'evidence_library':
      case 'value_history':
      case 'calculation_audit':
        return (
          <CostValueMasterView 
            currentUser={currentUser} 
            onNavigate={handleNavigate} 
            initialTab={
              currentView === 'cost_configuration' ? 'cost_master' : 
              currentView === 'supplier_prices' ? 'material_prices' : 
              currentView
            } 
          />
        );

      case 'risk_simulator':
      case 'industry_simulator':
        return <IndustryRiskSimulatorView currentUser={currentUser} onNavigate={handleNavigate} />;

      case 'what_if':
      case 'what_if_simulator':
        return <WhatIfSimulatorView />;

      case 'incident_command':
        return <IncidentCommandView currentUser={currentUser} onNavigate={handleNavigate} />;

      case 'power_quality':
        return <PowerQualityView />;

      case 'predictive_maintenance':
        return <PredictiveMaintenanceView />;

      case 'resilience_map':
        return <ResilienceMapView />;

      case 'reports':
        return <ReportsView />;

      case 'insurance':
        return <InsuranceView currentUser={currentUser} onNavigate={handleNavigate} />;

      case 'claims':
        return <ClaimsView currentUser={currentUser} onNavigate={handleNavigate} />;

      case 'statutory_engine':
        return <CompensationEngineView />;

      case 'grievances':
        return <GrievancesView />;

      case 'reliability':
      case 'analytics':
        return <ReliabilityMetricsView />;
      
      case 'admin_portal':
        return <AdminPortalView />;
      
      case 'audit_logs':
        return <AuditTrailView />;
      
      default:
        return <DashboardView currentUser={currentUser} onNavigate={handleNavigate} />;
    }
  };

  const isPublicPage = ['landing', 'about', 'how_it_works', 'consumer_rights', 'contact', 'login', 'register'].includes(currentView);

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-150 selection:bg-sky-500/20 selection:text-sky-700 dark:selection:text-sky-300 ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Strict Top Bar Contract Header */}
      <Header
        currentUser={currentUser}
        currentView={currentView}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        unreadCount={unreadNotificationsCount}
        onResetDemo={handleResetDemo}
        theme={theme}
        onToggleTheme={toggleTheme}
        isFactoryMode={isFactoryMode}
        onToggleFactoryMode={toggleFactoryMode}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex w-full">
        {/* Sidebar rendered for authenticated application views */}
        {currentUser && !isPublicPage && (
          <Sidebar
            currentView={currentView}
            onNavigate={handleNavigate}
            activeOutageCount={activeOutagesCount}
            unreadNotificationsCount={unreadNotificationsCount}
          />
        )}

        {/* Viewport Content */}
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full relative">
          {renderContent()}
        </main>
      </div>

      {/* AI Assistant Floating Chat */}
      <AIAssistant />

      {/* Regulatory Transparency Footer */}
      <Footer onNavigate={handleNavigate} />

    </div>
  );
}
