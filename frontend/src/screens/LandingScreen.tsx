import React from 'react';
import { useLanguage, LANGUAGE_OPTIONS } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { Mic, ShieldCheck, CheckCircle2, DollarSign, Wrench, ArrowRight, HeartHandshake } from 'lucide-react';

export const LandingScreen: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { navigateTo } = useApp();

  return (
    <div className="min-h-screen bg-brand-surface text-gray-900 flex flex-col">
      {/* Hero Header */}
      <div className="bg-gradient-to-b from-brand-dark via-brand-slate to-brand-navy text-white pt-16 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>AI Consumer Protection for India</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight">
            Speak up. Know the cost. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
              Don’t get overcharged.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-gray-300 font-normal leading-relaxed">
            Plumbers, electricians, and mechanics often quote high prices with confusing jargon.
            KANAKKU is your voice-first AI advocate. Simply speak in your mother tongue, understand the repair,
            and verify quotes against genuine Indian market rates.
          </p>

          {/* Primary CTA */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigateTo('home')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-brand-dark font-black text-base shadow-xl shadow-emerald-500/25 flex items-center justify-center space-x-3 transition-all transform hover:scale-105 active:scale-95"
            >
              <Mic className="w-5 h-5" />
              <span>Start Talking to KANAKKU</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </button>
            <button
              onClick={() => navigateTo('pricing')}
              className="w-full sm:w-auto px-6 py-4 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/20 transition-all"
            >
              Browse 2026 Price Benchmarks
            </button>
          </div>
        </div>
      </div>

      {/* Language Picker Bar */}
      <div className="bg-white border-b border-gray-200 py-6 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Choose your preferred language / உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                onClick={() => setLanguage(opt.code)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                  language === opt.code
                    ? 'bg-brand-dark text-emerald-400 border-brand-dark shadow-md'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span>{opt.native}</span>
                <span className="text-xs text-gray-400 ml-1.5 font-normal">({opt.name})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Core Value Pillars */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-brand-teal">
            <Mic className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Natural Voice & Code-Switching</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            Speak Tamil, Hindi, Telugu, or Tanglish naturally. Say "Anna, plumber 2500 kekkuraaru" without needing to type or formalize your speech.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Real Verified Pricing Benchmarks</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            We never fabricate prices. Quotes are compared against verified Urban Company standards, hardware retail catalogs, and labour guilds across Indian metros.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Agreement & Bill Tracking</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            Lock in verbal quotes before work starts. When the final invoice arrives, compare the amounts to detect unauthorized extra charges or surprise fees.
          </p>
        </div>
      </div>

      {/* Trust & Privacy Guarantee */}
      <div className="bg-brand-dark text-gray-400 py-10 px-4 mt-auto">
        <div className="max-w-4xl mx-auto text-center space-y-2">
          <div className="flex items-center justify-center space-x-2 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Committed to Everyday Indian Consumer Privacy</span>
          </div>
          <p className="text-xs text-gray-300">
            No audio recording is sold or shared. Benchmarks are open and transparent. Built for Indian households.
          </p>
        </div>
      </div>
    </div>
  );
};
