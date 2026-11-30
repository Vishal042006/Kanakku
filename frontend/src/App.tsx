import React from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';

// Screens
import { LandingScreen } from './screens/LandingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { VoiceChatScreen } from './screens/VoiceChatScreen';
import { AnalysisScreen } from './screens/AnalysisScreen';
import { PriceExplorerScreen } from './screens/PriceExplorerScreen';
import { AgreementsScreen } from './screens/AgreementsScreen';
import { BillCompareScreen } from './screens/BillCompareScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const ScreenRouter: React.FC = () => {
  const { activeScreen } = useApp();

  switch (activeScreen) {
    case 'landing':
      return <LandingScreen />;
    case 'home':
      return <HomeScreen />;
    case 'voice':
      return <VoiceChatScreen />;
    case 'analysis':
      return <AnalysisScreen />;
    case 'pricing':
      return <PriceExplorerScreen />;
    case 'agreements':
      return <AgreementsScreen />;
    case 'compare':
      return <BillCompareScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <HomeScreen />;
  }
};

const AppContent: React.FC = () => {
  const { activeScreen } = useApp();

  return (
    <div className="min-h-screen bg-brand-surface font-sans flex flex-col text-gray-900 selection:bg-emerald-500 selection:text-white">
      {/* Show Navbar on all screens except landing */}
      {activeScreen !== 'landing' && <Navbar />}

      <main className="flex-1">
        <ScreenRouter />
      </main>

      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </LanguageProvider>
  );
}
