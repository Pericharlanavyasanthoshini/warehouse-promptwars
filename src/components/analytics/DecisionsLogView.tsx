import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  Zap,
  Layers,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';

export const DecisionsLogView: React.FC = () => {
  const { smartDecisions, markDecisionActionTaken } = useApp();
  const [decisionFilter, setDecisionFilter] = useState<string>('all');
  const [searchLogQuery, setSearchLogQuery] = useState<string>('');

  const filteredDecisions = smartDecisions.filter((d) => {
    if (decisionFilter !== 'all' && d.category !== decisionFilter) {
      return false;
    }
    if (searchLogQuery.trim()) {
      const q = searchLogQuery.toLowerCase();
      const matchTitle = d.title.toLowerCase().includes(q);
      const matchWhat = d.whatHappened.toLowerCase().includes(q);
      const matchWhy = d.whyItHappened.toLowerCase().includes(q);
      const matchDec = d.decisionMade.toLowerCase().includes(q);
      if (!matchTitle && !matchWhat && !matchWhy && !matchDec) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Explainable AI Engine Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Autonomous Decision Audit Log
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Every inventory reservation, wave route, priority score, and exception resolution is logged with full transparency.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-200 text-indigo-900 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          <span>100% Explainable Architecture</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2 flex-1">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchLogQuery}
            onChange={(e) => setSearchLogQuery(e.target.value)}
            placeholder="Search by title, SKU, order, or rationale..."
            className="w-full text-xs bg-transparent focus:outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={decisionFilter}
            onChange={(e) => setDecisionFilter(e.target.value)}
            className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="Inventory Allocation">Inventory Allocation</option>
            <option value="Low-Stock Replenishment">Low-Stock Replenishment</option>
            <option value="Priority Resolution">Priority Resolution</option>
            <option value="Bottleneck Relief">Bottleneck Relief</option>
            <option value="QC Exception">QC Exception</option>
          </select>
        </div>
      </div>

      {/* Decisions Log Cards */}
      <div className="space-y-4">
        {filteredDecisions.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No Decisions Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No autonomous decisions logged matching this search criteria.
            </p>
          </div>
        ) : (
          filteredDecisions.map((dec) => {
            return (
              <div
                key={dec.id}
                id={`decision-card-${dec.id}`}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4 hover:border-slate-300 transition-colors"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                      {dec.category}
                    </span>
                    <span className="font-bold text-sm text-slate-900">{dec.title}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dec.severity === 'Critical'
                          ? 'bg-rose-100 text-rose-800'
                          : dec.severity === 'Attention'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      ● {dec.severity.toUpperCase()}
                    </span>
                    <span className="text-[11px] text-slate-400">{dec.timestamp}</span>
                  </div>
                </div>

                {/* Main Rationale Card */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[11px] font-bold text-slate-600 uppercase block">1. What Happened</span>
                    <p className="text-slate-800 leading-relaxed font-medium">{dec.whatHappened}</p>
                    <div className="text-[10px] text-slate-500 mt-1">Why: {dec.whyItHappened}</div>
                  </div>

                  <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200/80 space-y-1">
                    <span className="text-[11px] font-bold text-blue-900 uppercase block">2. Decision Made</span>
                    <p className="text-blue-950 leading-relaxed font-medium">{dec.decisionMade}</p>
                  </div>

                  <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200/80 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-900 uppercase block">3. Action / Recommended</span>
                    <p className="text-emerald-950 leading-relaxed font-medium">{dec.recommendedAction}</p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono text-[11px]">Audit ID: {dec.id}</span>

                  <button
                    onClick={() => markDecisionActionTaken(dec.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      dec.actionTaken
                        ? 'bg-emerald-50 text-emerald-700 font-bold'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{dec.actionTaken ? 'Action Executed' : 'Acknowledge Decision'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
