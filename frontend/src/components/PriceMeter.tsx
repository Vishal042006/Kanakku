import React from 'react';
import { AlertTriangle, CheckCircle, Info, TrendingUp } from 'lucide-react';

interface PriceMeterProps {
  quotedAmount: number;
  indicativeLow: number;
  indicativeTypical: number;
  indicativeHigh: number;
  classification: 'within_range' | 'above_range' | 'below_range' | 'insufficient_data';
  priceDifference: number;
  category: string;
}

export const PriceMeter: React.FC<PriceMeterProps> = ({
  quotedAmount,
  indicativeLow,
  indicativeTypical,
  indicativeHigh,
  classification,
  priceDifference,
  category
}) => {
  if (classification === 'insufficient_data' || indicativeHigh === 0) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-amber-900">Insufficient Local Pricing Data</h4>
          <p className="text-xs text-amber-700 mt-0.5">
            We don't have enough verified local records for this exact job to evaluate if ₹{quotedAmount.toLocaleString('en-IN')} is fair.
            Ask the technician for an itemized receipt separating parts from labour.
          </p>
        </div>
      </div>
    );
  }

  // Calculate percentage position on visual bar
  // Base scale: 0 to Math.max(indicativeHigh * 1.5, quotedAmount * 1.1)
  const maxScale = Math.max(indicativeHigh * 1.4, quotedAmount * 1.15, 2000);
  const lowPct = Math.max(5, Math.min(95, (indicativeLow / maxScale) * 100));
  const highPct = Math.max(15, Math.min(95, (indicativeHigh / maxScale) * 100));
  const quotePct = Math.max(5, Math.min(98, (quotedAmount / maxScale) * 100));

  const isAbove = classification === 'above_range';
  const isWithin = classification === 'within_range';
  const isBelow = classification === 'below_range';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-5">
      
      {/* Top Verdict Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-600">
            Price Intelligence Verdict
          </span>
          <div className="flex items-center space-x-2 mt-0.5">
            {isAbove && (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <h3 className="text-base font-bold text-rose-700">Above Indicative Benchmark</h3>
              </>
            )}
            {isWithin && (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h3 className="text-base font-bold text-emerald-700">Fair / Within Standard Range</h3>
              </>
            )}
            {isBelow && (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <h3 className="text-base font-bold text-blue-700">Below Standard Range (Check Quality)</h3>
              </>
            )}
          </div>
        </div>

        {/* Difference Tag */}
        {isAbove && priceDifference > 0 && (
          <div className="inline-flex items-center space-x-1.5 bg-rose-50 border border-rose-200 text-rose-700 px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+₹{priceDifference.toLocaleString('en-IN')} Above Benchmark</span>
          </div>
        )}
      </div>

      {/* Visual Benchmark Range Bar */}
      <div className="space-y-3 pt-2">
        <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
          <span>₹0</span>
          <span className="text-emerald-700 font-semibold">
            Typical Range: ₹{indicativeLow.toLocaleString('en-IN')} – ₹{indicativeHigh.toLocaleString('en-IN')}
          </span>
          <span>₹{Math.round(maxScale).toLocaleString('en-IN')}</span>
        </div>

        {/* The Track Bar */}
        <div className="relative h-6 bg-gray-100 rounded-full overflow-visible">
          
          {/* Indicative Healthy Band */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-200/80 border-x border-emerald-400 rounded-lg flex items-center justify-center"
            style={{
              left: `${lowPct}%`,
              width: `${Math.max(10, highPct - lowPct)}%`
            }}
          >
            <span className="text-[10px] font-bold text-emerald-900 tracking-tight hidden sm:inline">
              Standard Range
            </span>
          </div>

          {/* User Quote Pin Marker */}
          <div
            className="absolute -top-3 z-20 flex flex-col items-center -translate-x-1/2 transition-all duration-500"
            style={{ left: `${quotePct}%` }}
          >
            <div
              className={`px-2.5 py-0.5 rounded-md text-xs font-black text-white shadow-md flex items-center space-x-1 ${
                isAbove ? 'bg-rose-600' : isWithin ? 'bg-emerald-600' : 'bg-blue-600'
              }`}
            >
              <span>Quote: ₹{quotedAmount.toLocaleString('en-IN')}</span>
            </div>
            <div
              className={`w-0 h-0 border-x-4 border-x-transparent border-t-4 ${
                isAbove ? 'border-t-rose-600' : isWithin ? 'border-t-emerald-600' : 'border-t-blue-600'
              }`}
            />
            <div
              className={`w-3.5 h-3.5 rounded-full border-2 border-white mt-0.5 shadow-sm ${
                isAbove ? 'bg-rose-600 ring-2 ring-rose-300' : isWithin ? 'bg-emerald-600' : 'bg-blue-600'
              }`}
            />
          </div>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-4 text-xs border-t border-gray-50">
          <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
            <span className="text-gray-400 block text-[10px] uppercase font-semibold">Your Quote</span>
            <span className="text-sm font-extrabold text-gray-900">₹{quotedAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100">
            <span className="text-emerald-700 block text-[10px] uppercase font-semibold">Indicative Low – High</span>
            <span className="text-sm font-extrabold text-emerald-900">
              ₹{indicativeLow.toLocaleString('en-IN')} – ₹{indicativeHigh.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 col-span-2 sm:col-span-1">
            <span className="text-gray-400 block text-[10px] uppercase font-semibold">Median Standard</span>
            <span className="text-sm font-extrabold text-gray-800">₹{indicativeTypical.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
