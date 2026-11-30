import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { MicButton } from '../components/MicButton';
import { speechService } from '../services/speechRecognition';
import {
  Sparkles,
  ArrowRight,
  FileCheck2,
  Scale,
  Receipt,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const { language, t } = useLanguage();
  const {
    navigateTo,
    city,
    savedAgreements,
    recentAnalyses,
    setCurrentAnalysis
  } = useApp();

  const [isRecording, setIsRecording] = useState(false);
  const [volume, setVolume] = useState(0);

  // Quick scenario presets
  const SCENARIOS = [
    {
      title: 'Plumber: Kitchen Sink Leak (Tamil-English Demo)',
      query: 'Anna, kitchen sink pipe leak aagudhu. Plumber vandhu full pipe change pannanum nu solraaru. ₹2,500 kekkuraaru. Is that reasonable?',
      tag: 'Plumbing',
      quote: '₹2,500',
    },
    {
      title: 'Electrician: Switchboard Replacement',
      query: 'The electrician is charging ₹3,000 to replace my switchboard with 6 switches and 2 sockets.',
      tag: 'Electrical',
      quote: '₹3,000',
    },
    {
      title: 'AC: Deep Clean & Foam Jet (Hindi-English)',
      query: 'AC servicing ke liye technician 1800 bol raha hai.',
      tag: 'AC Service',
      quote: '₹1,800',
    },
    {
      title: 'Washing Machine: Motor Replacement',
      query: 'My washing machine technician says the motor needs replacement. He is asking ₹4,500 including labour.',
      tag: 'Appliances',
      quote: '₹4,500',
    },
  ];

  const handleMicToggle = () => {
    if (isRecording) {
      speechService.stopListening();
      setIsRecording(false);
      navigateTo('voice');
    } else {
      setIsRecording(true);
      navigateTo('voice');
    }
  };

  const handleScenarioClick = (query: string) => {
    // Navigate directly into voice/chat with query pre-filled
    (window as any).__prefilledKanakkuQuery = query;
    navigateTo('voice');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      
      {/* Friendly Greeting Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Active in {city} & Metro India</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
          {t('heroGreeting')}
        </h2>
        <p className="text-sm sm:text-base text-gray-600 max-w-lg mx-auto">
          {t('heroSubtitle')}
        </p>
      </div>

      {/* DOMINANT CENTRAL MICROPHONE ELEMENT */}
      <div className="bg-gradient-to-b from-white to-gray-50/80 rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-xl shadow-brand-dark/5 flex flex-col items-center justify-center text-center space-y-6">
        <MicButton
          isRecording={isRecording}
          onToggle={handleMicToggle}
          volumeLevel={volume}
          label="Tap to Speak with KANAKKU"
        />

        {/* Text fallback link */}
        <button
          onClick={() => navigateTo('voice')}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-4"
        >
          Or type your question in English, தமிழ் or हिन्दी
        </button>
      </div>

      {/* QUICK SCENARIO CARDS (Ideal for Hackathon Evaluation!) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 flex items-center space-x-1.5">
            <HelpCircle className="w-4 h-4 text-emerald-600" />
            <span>Try Common Indian Service Scenarios</span>
          </h3>
          <span className="text-[11px] text-gray-600">Click any card to analyze</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SCENARIOS.map((sc, idx) => (
            <div
              key={idx}
              onClick={() => handleScenarioClick(sc.query)}
              className="bg-white hover:bg-emerald-50/40 p-4 rounded-2xl border border-gray-200 hover:border-emerald-300 shadow-sm cursor-pointer transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                    {sc.tag}
                  </span>
                  <span className="text-xs font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                    Quote: {sc.quote}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-gray-900 mt-2 group-hover:text-emerald-800 transition-colors">
                  {sc.title}
                </h4>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2 italic">
                  "{sc.query}"
                </p>
              </div>

              <div className="flex items-center justify-end text-xs font-bold text-emerald-700 mt-3 pt-2 border-t border-gray-100 group-hover:translate-x-1 transition-transform">
                <span>Evaluate Quote</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QUICK ACTION ROW: Agreements & Bill Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Saved Agreements card */}
        <div
          onClick={() => navigateTo('agreements')}
          className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md cursor-pointer transition-all flex items-center justify-between"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-teal-50 flex items-center justify-center text-brand-teal">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Recorded Agreements</h4>
              <p className="text-xs text-gray-600">
                {savedAgreements.length > 0
                  ? `${savedAgreements.length} active service quote(s) locked`
                  : 'Record verbal agreement before work starts'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </div>

        {/* Final Bill Comparison card */}
        <div
          onClick={() => navigateTo('compare')}
          className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md cursor-pointer transition-all flex items-center justify-between"
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Final Bill Comparison</h4>
              <p className="text-xs text-gray-600">
                Check if the final bill matches your agreed price
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </div>
      </div>

      {/* RECENT ANALYSES (If any exist) */}
      {recentAnalyses.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Recent Price Audits
          </h3>
          <div className="space-y-2">
            {recentAnalyses.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setCurrentAnalysis(item);
                  navigateTo('analysis');
                }}
                className="bg-white p-4 rounded-xl border border-gray-200 hover:border-emerald-300 shadow-sm cursor-pointer flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    {item.category.replace('_', ' ')}
                  </span>
                  <h4 className="text-sm font-bold text-gray-900 mt-1">
                    {item.problem_description}
                  </h4>
                  <p className="text-xs text-gray-600">
                    Quote: ₹{item.quoted_amount.toLocaleString('en-IN')} • Range: ₹{item.indicative_low.toLocaleString('en-IN')} – ₹{item.indicative_high.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      item.price_classification === 'above_range'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {item.price_classification === 'above_range' ? 'Above Range' : 'Fair Quote'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
