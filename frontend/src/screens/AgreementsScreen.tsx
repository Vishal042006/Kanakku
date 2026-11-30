import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ServiceAgreement } from '../types';
import axios from 'axios';
import {
  FileCheck2,
  Calendar,
  Phone,
  ShieldCheck,
  Receipt,
  Trash2,
  Plus,
  Scale,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';

export const AgreementsScreen: React.FC = () => {
  const { savedAgreements, loadAgreements, setSelectedAgreement, navigateTo, showToast } = useApp();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this agreement record?')) return;
    setIsDeleting(id);
    try {
      await axios.delete(`/api/agreements/${id}`);
      await loadAgreements();
      showToast('Agreement record removed.');
    } catch (e) {
      console.error(e);
      showToast('Failed to delete agreement');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCompareClick = (agr: ServiceAgreement) => {
    setSelectedAgreement(agr);
    navigateTo('compare');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      case 'disputed':
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-bold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3" />
            <span>Disputed Bill</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 text-[11px] font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
            <Clock className="w-3 h-3" />
            <span>Agreed / In Progress</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verbal Agreement Records</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
            Service Agreements & Quotes
          </h2>
          <p className="text-sm text-gray-600">
            Keep an audit trail of verbal quotes promised by technicians before they begin work.
          </p>
        </div>

        <button
          onClick={() => navigateTo('home')}
          className="px-5 py-2.5 rounded-xl bg-brand-dark hover:bg-brand-slate text-emerald-400 font-bold text-xs flex items-center space-x-1.5 self-start sm:self-auto shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Consultation</span>
        </button>
      </div>

      {/* Empty State */}
      {savedAgreements.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 text-gray-400 flex items-center justify-center mx-auto">
            <FileCheck2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-800">No verbal agreements recorded yet</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              When a plumber, electrician, or mechanic gives you a quotation, use KANAKKU to analyze it and tap "Lock & Save Agreement".
            </p>
          </div>
          <button
            onClick={() => navigateTo('home')}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
          >
            Ask KANAKKU to Evaluate a Quote
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {savedAgreements.map((agr) => (
            <div
              key={agr.id}
              className="bg-white rounded-2xl border border-gray-200 hover:border-emerald-300 shadow-sm p-5 space-y-4 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      {agr.category.replace('_', ' ')}
                    </span>
                    {getStatusBadge(agr.status)}
                  </div>
                  <h3 className="text-base font-black text-gray-900 mt-1">
                    {agr.provider_name}
                  </h3>
                  {agr.provider_phone && (
                    <p className="text-xs text-gray-500 flex items-center space-x-1 mt-0.5">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{agr.provider_phone}</span>
                    </p>
                  )}
                </div>

                {/* Agreed Price Tag */}
                <div className="text-left sm:text-right">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                    Agreed Quotation
                  </span>
                  <span className="text-2xl font-black text-gray-900">
                    ₹{agr.agreed_amount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Repair Summary & Inclusions */}
              <div className="space-y-2 text-xs text-gray-700">
                <p className="font-medium bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                  {agr.repair_summary}
                </p>

                <div className="flex flex-wrap gap-3 text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>Date: {agr.date}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Warranty: {agr.warranty_period || 'None'}</span>
                  </span>
                  <span className="flex items-center space-x-1 text-emerald-700 font-semibold">
                    <span>✓ Labour & Materials Included</span>
                  </span>
                </div>

                {agr.notes && (
                  <p className="text-[11px] text-gray-500 italic mt-1">
                    Note: {agr.notes}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  onClick={() => handleDelete(agr.id)}
                  disabled={isDeleting === agr.id}
                  className="text-gray-400 hover:text-rose-600 text-xs font-semibold flex items-center space-x-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Record</span>
                </button>

                <button
                  onClick={() => handleCompareClick(agr)}
                  className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center space-x-1.5 transition-colors border border-emerald-200"
                >
                  <Receipt className="w-4 h-4 text-emerald-700" />
                  <span>Compare with Final Bill</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
