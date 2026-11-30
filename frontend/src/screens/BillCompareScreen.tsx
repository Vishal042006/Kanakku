import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { compareBill } from '../services/api';
import { BillComparison, ServiceAgreement } from '../types';
import {
  Receipt,
  Scale,
  Upload,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  FileText,
  DollarSign,
  Plus,
  Trash2,
  Info
} from 'lucide-react';

export const BillCompareScreen: React.FC = () => {
  const { savedAgreements, selectedAgreement, setSelectedAgreement, showToast } = useApp();

  const [currentAgreement, setCurrentAgreement] = useState<ServiceAgreement | null>(
    selectedAgreement || (savedAgreements.length > 0 ? savedAgreements[0] : null)
  );

  const [manualAgreedAmount, setManualAgreedAmount] = useState<number>(currentAgreement?.agreed_amount || 1200);
  const [finalAmount, setFinalAmount] = useState<number>(currentAgreement ? currentAgreement.agreed_amount + 400 : 1600);
  const [lineItems, setLineItems] = useState<Array<{ name: string; cost: number }>>([
    { name: 'Replacement Parts & Spares', cost: 1200 },
    { name: 'Additional Visit / Conveyance Charge', cost: 400 },
  ]);
  const [billImage, setBillImage] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] = useState<BillComparison | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  useEffect(() => {
    if (selectedAgreement) {
      setCurrentAgreement(selectedAgreement);
      setManualAgreedAmount(selectedAgreement.agreed_amount);
      setFinalAmount(selectedAgreement.agreed_amount);
    }
  }, [selectedAgreement]);

  const handleAgreementSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const found = savedAgreements.find((a) => a.id === e.target.value) || null;
    setCurrentAgreement(found);
    if (found) {
      setSelectedAgreement(found);
      setManualAgreedAmount(found.agreed_amount);
      setFinalAmount(found.agreed_amount);
    }
  };

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { name: '', cost: 0 }]);
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index: number, field: 'name' | 'cost', value: any) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: field === 'cost' ? Number(value) : value };
    setLineItems(updated);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBillImage(reader.result as string);
        showToast('Bill invoice photo attached.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunComparison = async () => {
    if (!currentAgreement && savedAgreements.length === 0) {
      showToast('Please record or select a service agreement first');
      return;
    }

    const agrId = currentAgreement?.id || savedAgreements[0]?.id;
    if (!agrId) return;

    setIsComparing(true);
    try {
      const res = await compareBill({
        agreement_id: agrId,
        final_amount: Number(finalAmount),
        line_items: lineItems.filter((l) => l.name.trim() !== ''),
        notes: `Checked via KANAKKU bill comparison against agreement.`
      });
      setComparisonResult(res);
      showToast('Bill comparison completed!');
    } catch (e) {
      console.error(e);
      showToast('Error performing bill comparison.');
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          <Receipt className="w-3.5 h-3.5 text-emerald-600" />
          <span>Transparency & Consumer Protection</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
          Final Bill vs Agreed Quote Comparison
        </h2>
        <p className="text-sm text-gray-600 max-w-2xl">
          Compare the technician's final invoice against your pre-agreed quote. Identify hidden travel fees, extra parts, or unexplained discrepancies.
        </p>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6">
        
        {/* Step 1: Select Agreement */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
            1. Select Pre-Agreed Service Quote
          </label>
          {savedAgreements.length > 0 ? (
            <select
              value={currentAgreement?.id || ''}
              onChange={handleAgreementSelect}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-emerald-500 outline-none text-sm font-semibold text-gray-800"
            >
              {savedAgreements.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.provider_name} — {a.repair_summary.slice(0, 45)} (Agreed: ₹{a.agreed_amount.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          ) : (
            <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-800">
              No saved agreements found. We will use a demo benchmark of ₹{manualAgreedAmount.toLocaleString('en-IN')}.
            </div>
          )}
        </div>

        {/* Step 2: Compare Amounts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Original Agreed Amount
            </span>
            <div className="text-2xl font-black text-gray-900">
              ₹{(currentAgreement?.agreed_amount || manualAgreedAmount).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-gray-500">
              Locked prior to service commencement.
            </p>
          </div>

          <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200 space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
              Final Invoiced Amount (₹) *
            </label>
            <input
              type="number"
              value={finalAmount}
              onChange={(e) => setFinalAmount(Number(e.target.value))}
              className="w-full text-2xl font-black text-emerald-900 bg-white px-3 py-1.5 rounded-xl border border-emerald-300 outline-none"
              placeholder="e.g. 1800"
            />
            <p className="text-[11px] text-emerald-700">
              Enter the total amount the technician is demanding now.
            </p>
          </div>
        </div>

        {/* Step 3: Breakdown Line Items (Optional) */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
              2. Invoice Line Items & Disclosed Charges (Optional)
            </span>
            <button
              onClick={handleAddLineItem}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>

          <div className="space-y-2">
            {lineItems.map((item, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => handleLineItemChange(idx, 'name', e.target.value)}
                  placeholder="e.g. Teflon Tape / Travel fee / Pipe"
                  className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800"
                />
                <input
                  type="number"
                  value={item.cost || ''}
                  onChange={(e) => handleLineItemChange(idx, 'cost', e.target.value)}
                  placeholder="₹ Cost"
                  className="w-28 px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 font-bold"
                />
                <button
                  onClick={() => handleRemoveLineItem(idx)}
                  className="text-gray-400 hover:text-rose-600 p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Step 4: Invoice Photo Upload (Optional) */}
        <div className="pt-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
            3. Upload Bill / Invoice Photo (Optional)
          </label>
          <div className="border-2 border-dashed border-gray-200 hover:border-emerald-400 rounded-2xl p-6 text-center cursor-pointer relative bg-gray-50/50 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-gray-700">
              {billImage ? 'Receipt photo attached ✓ (Click to change)' : 'Tap or drop receipt / handwritten bill photo'}
            </p>
            <p className="text-[10px] text-gray-400 mt-0.5">JPEG, PNG up to 10MB</p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleRunComparison}
          disabled={isComparing}
          className="w-full py-4 rounded-2xl bg-brand-dark hover:bg-brand-slate text-emerald-400 font-black text-sm shadow-xl flex items-center justify-center space-x-2 transition-all"
        >
          <Scale className="w-5 h-5 text-emerald-400" />
          <span>{isComparing ? 'Analyzing Discrepancies...' : 'Compare Final Bill with Agreement'}</span>
        </button>
      </div>

      {/* COMPARISON AUDIT RESULT CARD */}
      {comparisonResult && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-xl p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
          
          {/* Verdict Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                Bill Verification Verdict
              </span>
              <div className="flex items-center space-x-2 mt-1">
                {comparisonResult.verdict === 'matches_agreement' && (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-lg font-black text-emerald-800">
                      Matches Agreed Amount Exactly (₹{comparisonResult.final_amount.toLocaleString('en-IN')})
                    </h3>
                  </>
                )}
                {comparisonResult.verdict === 'minor_variance' && (
                  <>
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <h3 className="text-lg font-black text-amber-800">
                      Minor Variance (+₹{comparisonResult.difference.toLocaleString('en-IN')})
                    </h3>
                  </>
                )}
                {comparisonResult.verdict === 'significant_discrepancy' && (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                    <h3 className="text-lg font-black text-rose-800">
                      Significant Discrepancy Detected (+₹{comparisonResult.difference.toLocaleString('en-IN')})
                    </h3>
                  </>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Difference
              </span>
              <span
                className={`text-xl font-black ${
                  comparisonResult.difference > 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {comparisonResult.difference > 0 ? `+₹${comparisonResult.difference}` : '₹0'}
              </span>
            </div>
          </div>

          {/* Discrepancies List */}
          {comparisonResult.discrepancies.length > 0 && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wide flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Points to Clarify with the Technician:</span>
              </h4>
              <ul className="list-disc list-inside space-y-1 text-xs text-rose-800 font-medium">
                {comparisonResult.discrepancies.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Advice */}
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-xs text-gray-700 leading-relaxed space-y-1">
            <span className="font-bold text-gray-900 block">KANAKKU Guidance:</span>
            <p>
              Before paying the inflated final bill, request the technician to strike off any unexpected travel or inspection charges that were not agreed upon initially. Show them your recorded agreement.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
