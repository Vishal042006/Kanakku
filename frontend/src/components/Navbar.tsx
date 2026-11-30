import React, { useState } from 'react';
import { useLanguage, LANGUAGE_OPTIONS } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { Globe, MapPin, Mic, FileText, BarChart2, ShieldCheck, Scale, Menu, X } from 'lucide-react';

const CITIES = ['Chennai', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Delhi-NCR', 'Kolkata', 'Pune', 'Coimbatore', 'Tier 2 Cities'];

export const Navbar: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { activeScreen, navigateTo, city, setCity } = useApp();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showCityMenu, setShowCityMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentLangObj = LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];

  return (
    <header className="sticky top-0 z-40 bg-brand-dark/95 backdrop-blur-md border-b border-brand-slate text-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Tagline */}
        <div
          onClick={() => navigateTo('home')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-teal to-emerald-500 flex items-center justify-center font-bold text-white shadow-md shadow-brand-teal/20 group-hover:scale-105 transition-transform">
            <span className="text-xl">₹</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-black tracking-tight text-white font-sans">KANAKKU</span>
              <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                Voice AI
              </span>
            </div>
            <p className="text-[11px] text-gray-300 hidden md:block">
              Speak up. Know the cost. Don’t get overcharged.
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => navigateTo('home')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeScreen === 'home' || activeScreen === 'voice'
                ? 'bg-brand-slate text-emerald-400 font-semibold'
                : 'text-gray-300 hover:text-white hover:bg-brand-slate/50'
            }`}
          >
            Ask KANAKKU
          </button>
          <button
            onClick={() => navigateTo('pricing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeScreen === 'pricing'
                ? 'bg-brand-slate text-emerald-400 font-semibold'
                : 'text-gray-300 hover:text-white hover:bg-brand-slate/50'
            }`}
          >
            Price Benchmarks
          </button>
          <button
            onClick={() => navigateTo('agreements')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeScreen === 'agreements'
                ? 'bg-brand-slate text-emerald-400 font-semibold'
                : 'text-gray-300 hover:text-white hover:bg-brand-slate/50'
            }`}
          >
            Saved Agreements
          </button>
          <button
            onClick={() => navigateTo('compare')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeScreen === 'compare'
                ? 'bg-brand-slate text-emerald-400 font-semibold'
                : 'text-gray-300 hover:text-white hover:bg-brand-slate/50'
            }`}
          >
            Bill Compare
          </button>
        </nav>

        {/* City and Language Selectors */}
        <div className="flex items-center space-x-2">
          
          {/* City Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowCityMenu(!showCityMenu);
                setShowLangMenu(false);
              }}
              className="flex items-center space-x-1.5 text-xs bg-brand-slate/70 hover:bg-brand-slate text-gray-200 px-2.5 py-1.5 rounded-lg border border-brand-navy/50 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline font-medium">{city}</span>
            </button>
            {showCityMenu && (
              <div className="absolute right-0 mt-2 w-44 bg-brand-slate border border-brand-navy rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-brand-navy">
                  Select Metro/City
                </div>
                {CITIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCity(c);
                      setShowCityMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-brand-navy transition-colors flex items-center justify-between ${
                      city === c ? 'text-emerald-400 font-bold bg-brand-navy/50' : 'text-gray-200'
                    }`}
                  >
                    <span>{c}</span>
                    {city === c && <span className="text-emerald-400">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowLangMenu(!showLangMenu);
                setShowCityMenu(false);
              }}
              className="flex items-center space-x-1.5 text-xs bg-brand-slate/70 hover:bg-brand-slate text-gray-200 px-2.5 py-1.5 rounded-lg border border-brand-navy/50 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-brand-teal" />
              <span className="font-medium">{currentLangObj.native}</span>
            </button>
            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-brand-slate border border-brand-navy rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-brand-navy">
                  Language / மொழி
                </div>
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    onClick={() => {
                      setLanguage(opt.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-brand-navy transition-colors flex items-center justify-between ${
                      language === opt.code ? 'text-emerald-400 font-bold bg-brand-navy/50' : 'text-gray-200'
                    }`}
                  >
                    <span>{opt.native}</span>
                    <span className="text-[10px] text-gray-400">{opt.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile menu hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-gray-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-brand-slate border-b border-brand-navy px-4 py-3 space-y-2">
          <button
            onClick={() => {
              navigateTo('home');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded-lg text-sm text-gray-200 hover:bg-brand-navy"
          >
            Ask KANAKKU
          </button>
          <button
            onClick={() => {
              navigateTo('pricing');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded-lg text-sm text-gray-200 hover:bg-brand-navy"
          >
            Price Benchmarks
          </button>
          <button
            onClick={() => {
              navigateTo('agreements');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded-lg text-sm text-gray-200 hover:bg-brand-navy"
          >
            Saved Agreements
          </button>
          <button
            onClick={() => {
              navigateTo('compare');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded-lg text-sm text-gray-200 hover:bg-brand-navy"
          >
            Bill Compare
          </button>
          <button
            onClick={() => {
              navigateTo('settings');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 rounded-lg text-sm text-gray-200 hover:bg-brand-navy"
          >
            Settings & Privacy
          </button>
        </div>
      )}
    </header>
  );
};
