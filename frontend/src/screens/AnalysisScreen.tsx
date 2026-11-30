import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PriceMeter } from '../components/PriceMeter';
import { AudioPlayer } from '../components/AudioPlayer';
import { createServiceAgreement } from '../services/api';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Wrench,
  HelpCircle,
  AlertCircle,
  FileText,
  DollarSign,
  Info,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

export const AnalysisScreen: React.FC = () => {
  const { currentAnalysis, navigateTo, showToast, loadAgreements } = useApp();

  const [copiedQuestionIdx, setCopiedQuestionIdx] = useState<number | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [providerName, setProviderName] = useState('');
  const [providerPhone, setProviderPhone] = useState('');
  const [agreedAmount, setAgreedAmount] = useState<number>(currentAnalysis?.quoted_amount || 0);
  const [warranty, setWarranty] = useState('3 months');
  const [agreementNotes, setAgreementNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!currentAnalysis) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <h3 className="text-lg font-bold text-gray-800">No active analysis selected</h3>
        <p className="text-xs text-gray-500">Please start a consultation first from the home screen.</p>
        <button
          onClick={() => navigateTo('home')}
          className="px-6 py-2.5 rounded-xl bg-brand-dark text-emerald-400 font-bold text-xs"
        >
          Go to Home
        </button>
      </div>
    );
  }

  const handleCopyQuestion = (q: string, idx: number) => {
    navigator.clipboard.writeText(q);
    setCopiedQuestionIdx(idx);
    showToast('Question copied to clipboard!');
    setTimeout(() => setCopiedQuestionIdx(null), 2500);
  };

  const handleSaveAgreementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!providerName.trim()) {
      showToast('Please provide technician or company name');
      return;
    }

    setIsSaving(true);
    try {
      await createServiceAgreement({
        provider_name: providerName,
        provider_phone: providerPhone || undefined,
        category: currentAnalysis.category,
        repair_summary: currentAnalysis.technician_recommendation || currentAnalysis.problem_description,
        agreed_amount: Number(agreedAmount) || currentAnalysis.quoted_amount,
        labour_included: true,
        materials_included: true,
        date: new Date().toISOString().split('T')[0],
        warranty_period: warranty,
        notes: agreementNotes || `Audited via KANAKKU. Benchmark was ₹${currentAnalysis.indicative_low} - ₹${currentAnalysis.indicative_high}.`
      });

      await loadAgreements();
      setShowSaveModal(false);
      showToast('Service agreement locked and saved successfully!');
      navigateTo('agreements');
    } catch (err) {
      console.error(err);
      showToast('Failed to save agreement. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const speechSummary = `KANAKKU price analysis report. You were quoted ₹${currentAnalysis.quoted_amount}. The typical indicative range is ₹${currentAnalysis.indicative_low} to ₹${currentAnalysis.indicative_high}. ${currentAnalysis.explanation} Key question to ask the technician: ${currentAnalysis.questions_to_ask[0] || 'Ask for an itemized bill.'}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in">
      
      {/* Top Navigation & Audio Player Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4">
        <button
          onClick={() => navigateTo('home')}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center space-x-3">
          <AudioPlayer textToSpeak={speechSummary} label="Listen to Analysis Aloud" />
          <button
            onClick={() => setShowSaveModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center space-x-1.5 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Lock & Save Agreement</span>
          </button>
        </div>
      </div>

      {/* Header Summary */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            {currentAnalysis.category.replace('_', ' ')}
          </span>
          <span className="text-xs text-gray-600 font-medium">
            Repair: {currentAnalysis.repair_type.replace(/_/g, ' ')}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
          KANAKKU Price Audit Report
        </h2>
        <p className="text-sm text-gray-600">
          Evaluated for: <span className="font-semibold text-gray-800">"{currentAnalysis.problem_description}"</span>
        </p>
      </div>

      {/* VISUAL PRICE METER COMPONENT */}
      <PriceMeter
        quotedAmount={currentAnalysis.quoted_amount}
        indicativeLow={currentAnalysis.indicative_low}
        indicativeTypical={currentAnalysis.indicative_typical}
        indicativeHigh={currentAnalysis.indicative_high}
        classification={currentAnalysis.price_classification}
        priceDifference={currentAnalysis.price_difference}
        category={currentAnalysis.category}
      />

      {/* ESTIMATED PARTS VS LABOUR BREAKDOWN */}
      {currentAnalysis.parts_cost_max > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Estimated Parts vs Labour Breakdown</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-1">
              <span className="text-gray-600 font-semibold uppercase text-[10px]">
                Estimated Replacement Parts
              </span>
              <div className="text-lg font-black text-gray-900">
                ₹{currentAnalysis.parts_cost_min.toLocaleString('en-IN')} – ₹{currentAnalysis.parts_cost_max.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-gray-600">
                Standard retail wholesale cost of genuine ISI-certified spares or piping.
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-1">
              <span className="text-gray-600 font-semibold uppercase text-[10px]">
                Estimated Skilled Labour & Visiting
              </span>
              <div className="text-lg font-black text-gray-900">
                ₹{currentAnalysis.labour_cost_min.toLocaleString('en-IN')} – ₹{currentAnalysis.labour_cost_max.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-gray-600">
                Typical metro handyman / guild hourly rate for this service complexity.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* UNDERSTAND YOUR REPAIR SECTION */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <h3 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center space-x-2 border-b border-gray-100 pb-3">
          <Wrench className="w-4 h-4 text-brand-teal" />
          <span>Understand Your Repair</span>
        </h3>

        {/* What is the technician proposing? */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
            What is the technician proposing?
          </h4>
          <p className="text-sm text-gray-800 leading-relaxed bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
            {currentAnalysis.technician_recommendation}
          </p>
        </div>

        {/* Is it necessary? */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wide flex items-center space-x-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Is this full repair truly necessary?</span>
          </h4>
          <p className="text-sm text-gray-800 leading-relaxed bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100">
            {currentAnalysis.necessity_assessment}
          </p>
        </div>

        {/* 3–5 Questions to Ask the Technician */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
              Questions You Should Ask the Technician Before Work Starts:
            </h4>
            <span className="text-[11px] text-gray-400">Click question to copy</span>
          </div>

          <div className="space-y-2">
            {currentAnalysis.questions_to_ask.map((q, idx) => (
              <div
                key={idx}
                onClick={() => handleCopyQuestion(q, idx)}
                className="group flex items-start justify-between p-3.5 rounded-xl border border-gray-200 hover:border-emerald-400 bg-white hover:bg-emerald-50/30 cursor-pointer transition-all text-xs"
              >
                <div className="flex items-start space-x-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
                    {idx + 1}
                  </span>
                  <p className="text-gray-800 font-medium leading-relaxed">{q}</p>
                </div>
                <button className="text-gray-400 group-hover:text-emerald-700 shrink-0 ml-2 mt-0.5">
                  {copiedQuestionIdx === idx ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Safe Alternatives */}
        {currentAnalysis.alternatives && currentAnalysis.alternatives.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
              Potential Cost-Saving Alternatives:
            </h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-gray-700 leading-relaxed">
              {currentAnalysis.alternatives.map((alt, idx) => (
                <li key={idx}>{alt}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* SOURCE & CONFIDENCE FOOTER */}
      <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 gap-3">
        <div>
          <span className="font-semibold text-gray-700">Pricing Data Source:</span>{' '}
          <span>{currentAnalysis.source_name}</span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
            Confidence: {currentAnalysis.confidence}
          </span>
          <span className="text-[11px] text-gray-600">Updated: Nov 2026</span>
        </div>
      </div>

      {/* SAVE AGREEMENT MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-black text-gray-900">Lock Service Agreement</h3>
                <p className="text-xs text-gray-500">Record agreed price before the technician starts work</p>
              </div>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAgreementSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Service Provider / Technician Name *
                </label>
                <input
                  type="text"
                  required
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder="e.g. Ramesh Plumber / QuickFix Services"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-emerald-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={providerPhone}
                  onChange={(e) => setProviderPhone(e.target.value)}
                  placeholder="+91 98400 12345"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-emerald-500 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Agreed Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={agreedAmount}
                    onChange={(e) => setAgreedAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-emerald-500 outline-none text-sm font-bold text-emerald-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Warranty Period
                  </label>
                  <select
                    value={warranty}
                    onChange={(e) => setWarranty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-emerald-500 outline-none text-sm"
                  >
                    <option value="None">No warranty</option>
                    <option value="1 month">1 Month</option>
                    <option value="3 months">3 Months</option>
                    <option value="6 months">6 Months</option>
                    <option value="1 year">1 Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Additional Notes / Inclusions
                </label>
                <textarea
                  rows={2}
                  value={agreementNotes}
                  onChange={(e) => setAgreementNotes(e.target.value)}
                  placeholder="e.g. Includes new PVC pipe and Teflon tape. Work must be tested under full water flow."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:border-emerald-500 outline-none text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Lock Agreement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
