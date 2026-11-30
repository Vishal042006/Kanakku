import React, { useState } from 'react';
import { useLanguage, LANGUAGE_OPTIONS } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import {
  Settings as SettingsIcon,
  Globe,
  MapPin,
  Volume2,
  ShieldCheck,
  Trash2,
  Key,
  CheckCircle2,
  Info
} from 'lucide-react';

const CITIES = ['Chennai', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Delhi-NCR', 'Kolkata', 'Pune', 'Coimbatore', 'Tier 2 Cities'];

export const SettingsScreen: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const { city, setCity, showToast, loadAgreements } = useApp();

  const [customApiKey, setCustomApiKey] = useState(() => localStorage.getItem('kanakku_custom_key') || '');
  const [voiceSpeed, setVoiceSpeed] = useState('normal');

  const handleSaveKey = () => {
    localStorage.setItem('kanakku_custom_key', customApiKey.trim());
    showToast('API Key saved locally for enhanced inference!');
  };

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to clear all locally saved KANAKKU consultation history and cached agreements?')) {
      localStorage.clear();
      showToast('All local session data has been erased.');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center space-x-2">
          <SettingsIcon className="w-7 h-7 text-emerald-600" />
          <span>Settings & Privacy</span>
        </h2>
        <p className="text-sm text-gray-600">
          Customize your preferred regional language, location pricing index, and privacy preferences.
        </p>
      </div>

      {/* Language Preference Card */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
          <Globe className="w-4 h-4 text-brand-teal" />
          <span>Preferred Indian Language</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              onClick={() => {
                setLanguage(opt.code);
                showToast(`Language set to ${opt.name}`);
              }}
              className={`p-3 rounded-2xl border text-left transition-all ${
                language === opt.code
                  ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className="text-sm font-bold">{opt.native}</div>
              <div className={`text-[11px] ${language === opt.code ? 'text-emerald-400' : 'text-gray-400'}`}>
                {opt.name}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* City / Location Setting */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
          <MapPin className="w-4 h-4 text-emerald-600" />
          <span>Pricing Benchmark City / Region</span>
        </div>
        <p className="text-xs text-gray-500">
          Labor and transport rates vary across metros and tier-2 towns. Select your location to retrieve the most accurate benchmarks.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {CITIES.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCity(c);
                showToast(`City benchmark set to ${c}`);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                city === c
                  ? 'bg-brand-dark text-emerald-400 border-brand-dark shadow-sm'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy & Trust Architecture */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Privacy & Security Guarantee</span>
        </div>
        
        <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
          <div className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>Zero Voice Retention:</strong> Audio is processed in real-time in memory and never stored or sold to third-party advertisers.
            </span>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>Client-Side Storage:</strong> Your recorded verbal agreements and consultation notes stay strictly on your device.
            </span>
          </div>
          <div className="flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>Transparent Source Citations:</strong> All price benchmarks cite their exact origin (Urban Company standard rates, wholesale hardware indexes, or community rate cards).
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <button
            onClick={handleClearAllData}
            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center space-x-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Erase All Local Data & Reset KANAKKU</span>
          </button>
        </div>
      </div>

    </div>
  );
};
