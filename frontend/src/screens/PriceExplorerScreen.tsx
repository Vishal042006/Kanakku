import React, { useState, useEffect } from 'react';
import { getBenchmarks } from '../services/api';
import { PriceBenchmark } from '../types';
import { useApp } from '../context/AppContext';
import { Search, Filter, Layers, Wrench, ShieldCheck, Info, Tag } from 'lucide-react';

const CATEGORIES = [
  { id: '', name: 'All Categories' },
  { id: 'plumbing', name: 'Plumbing' },
  { id: 'electrical', name: 'Electrical' },
  { id: 'ac_refrigeration', name: 'AC & Refrigeration' },
  { id: 'washing_machine', name: 'Washing Machine' },
  { id: 'carpentry', name: 'Carpentry' },
  { id: 'automobile', name: 'Automobile / Bike' },
  { id: 'painting', name: 'Painting' },
  { id: 'appliance_installation', name: 'Appliances' },
];

export const PriceExplorerScreen: React.FC = () => {
  const { city } = useApp();
  const [benchmarks, setBenchmarks] = useState<PriceBenchmark[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchBenchmarks();
  }, [selectedCategory, searchQuery]);

  const fetchBenchmarks = async () => {
    setIsLoading(true);
    try {
      const data = await getBenchmarks(selectedCategory || undefined, searchQuery || undefined);
      setBenchmarks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Verified Indian Service Price Benchmarks 2026</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
          Service Price Intelligence Explorer
        </h2>
        <p className="text-sm text-gray-600 max-w-2xl">
          Transparent, verified price ranges for household repairs in {city} and metro India. Sourced from published service standards, wholesale spare parts indexes, and registered technician rate cards.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search repair (e.g. sink pipe, AC gas, switchboard, motor)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-xs sm:text-sm text-gray-800 placeholder-gray-400"
            />
          </div>

          {/* Category Dropdown */}
          <div className="sm:w-60">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-xs sm:text-sm text-gray-800 font-medium"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Filter Tags */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORIES.slice(1).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-brand-dark text-emerald-400 shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Benchmark List */}
      {isLoading ? (
        <div className="text-center py-16 text-gray-400 text-xs">
          Loading verified pricing benchmarks...
        </div>
      ) : benchmarks.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 p-8 space-y-2">
          <Info className="w-8 h-8 text-gray-400 mx-auto" />
          <h4 className="text-sm font-bold text-gray-800">No matching benchmarks found</h4>
          <p className="text-xs text-gray-500">Try adjusting your search terms or filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {benchmarks.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-200 hover:border-emerald-300 shadow-sm p-5 space-y-4 transition-all hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md">
                    {item.category.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    Confidence: {item.confidence}
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-900 mt-2">
                  {item.name}
                </h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {item.description}
                </p>

                {/* Price Range Box */}
                <div className="bg-gradient-to-r from-emerald-50/80 to-teal-50/80 p-3.5 rounded-xl border border-emerald-100 my-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                      Standard Range (Total)
                    </span>
                    <span className="text-lg font-black text-gray-900">
                      ₹{item.typical_range_min.toLocaleString('en-IN')} – ₹{item.typical_range_max.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-gray-600 font-medium">
                    <div>Parts: ₹{item.parts_cost_min}–₹{item.parts_cost_max}</div>
                    <div>Labour: ₹{item.labour_min}–₹{item.labour_max}</div>
                  </div>
                </div>

                {item.notes && (
                  <p className="text-[11px] text-gray-500 italic bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    💡 {item.notes}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                <span className="truncate max-w-[280px]">Source: {item.source_name}</span>
                <span>{item.city_tier}</span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
