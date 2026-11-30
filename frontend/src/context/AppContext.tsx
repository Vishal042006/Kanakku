import React, { createContext, useContext, useState, useEffect } from 'react';
import { ServiceAnalysis, ServiceAgreement, Message } from '../types';
import axios from 'axios';

export type ScreenType =
  | 'landing'
  | 'home'
  | 'voice'
  | 'analysis'
  | 'pricing'
  | 'agreements'
  | 'compare'
  | 'settings';

interface AppContextType {
  activeScreen: ScreenType;
  navigateTo: (screen: ScreenType) => void;
  city: string;
  setCity: (city: string) => void;
  currentAnalysis: ServiceAnalysis | null;
  setCurrentAnalysis: (analysis: ServiceAnalysis | null) => void;
  selectedAgreement: ServiceAgreement | null;
  setSelectedAgreement: (agreement: ServiceAgreement | null) => void;
  savedAgreements: ServiceAgreement[];
  loadAgreements: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  recentAnalyses: ServiceAnalysis[];
  addRecentAnalysis: (analysis: ServiceAnalysis) => void;
}

const AppContext = createContext<AppContextType>({
  activeScreen: 'landing',
  navigateTo: () => {},
  city: 'Chennai',
  setCity: () => {},
  currentAnalysis: null,
  setCurrentAnalysis: () => {},
  selectedAgreement: null,
  setSelectedAgreement: () => {},
  savedAgreements: [],
  loadAgreements: async () => {},
  toastMessage: null,
  showToast: () => {},
  recentAnalyses: [],
  addRecentAnalysis: () => {},
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeScreen, setActiveScreen] = useState<ScreenType>(() => {
    const visited = localStorage.getItem('kanakku_visited');
    return visited ? 'home' : 'landing';
  });

  const [city, setCityState] = useState<string>(() => {
    return localStorage.getItem('kanakku_city') || 'Chennai';
  });

  const [currentAnalysis, setCurrentAnalysis] = useState<ServiceAnalysis | null>(null);
  const [selectedAgreement, setSelectedAgreement] = useState<ServiceAgreement | null>(null);
  const [savedAgreements, setSavedAgreements] = useState<ServiceAgreement[]>([]);
  const [recentAnalyses, setRecentAnalyses] = useState<ServiceAnalysis[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const navigateTo = (screen: ScreenType) => {
    if (screen !== 'landing') {
      localStorage.setItem('kanakku_visited', 'true');
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setCity = (newCity: string) => {
    setCityState(newCity);
    localStorage.setItem('kanakku_city', newCity);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadAgreements = async () => {
    try {
      const resp = await axios.get('/api/agreements');
      setSavedAgreements(resp.data);
    } catch (e) {
      console.error('Failed to load agreements', e);
    }
  };

  const addRecentAnalysis = (analysis: ServiceAnalysis) => {
    setRecentAnalyses((prev) => [analysis, ...prev.filter((a) => a.id !== analysis.id)].slice(0, 5));
  };

  useEffect(() => {
    loadAgreements();
  }, []);

  return (
    <AppContext.Provider
      value={{
        activeScreen,
        navigateTo,
        city,
        setCity,
        currentAnalysis,
        setCurrentAnalysis,
        selectedAgreement,
        setSelectedAgreement,
        savedAgreements,
        loadAgreements,
        toastMessage,
        showToast,
        recentAnalyses,
        addRecentAnalysis,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
