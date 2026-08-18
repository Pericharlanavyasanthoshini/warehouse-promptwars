import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ExceptionLog } from '../../types';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldAlert,
  Zap,
  RotateCcw,
  User,
  Filter,
} from 'lucide-react';

export const ExceptionsView: React.FC = () => {
  const { exceptions, resolveException } = useApp();
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredExceptions = exceptions.filter((ex) => {
    if (filterSeverity !== 'all' && ex.severity.toUpperCase() !== filterSeverity.toUpperCase()) return false;
    if (filterStatus !== 'all' && ex.status.toUpperCase() !== filterStatus.toUpperCase()) return false;
    return true;
  });

  const openCount = exceptions.filter((e) => e.status !== 'Resolved').length;
  const resolvedCount = exceptions.filter((e) => e.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-rose-600 uppercase tracking-wider mb-1">
            <AlertTriangle className="w-4 h-4" />
            <span>Operational Exceptions & Fallback Decision Engine</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Fulfillment Exceptions ({openCount} Active Bottlenecks)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Structured <strong>Exception → Decision → Resolution</strong> workflow with autonomous stock re-routing.
          </p>
        </div>

        {/* Severity counts */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 bg-rose-50 text-rose-800 rounded-full font-bold border border-rose-200">
            {openCount} Active
          </span>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full font-bold border border-emerald-200">
            {resolvedCount} Resolved
          </span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Severity:</span>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold"
          >
            <option value="all">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
          </select>
        </div>
      </div>

      {/* Exception Cards */}
      <div className="space-y-4">
        {filteredExceptions.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No Active Exceptions</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              All warehouse nodes operating within normal SLA thresholds.
            </p>
          </div>
        ) : (
          filteredExceptions.map((exc) => {
            const isResolved = exc.status === 'Resolved';

            return (
              <div
                key={exc.id}
                id={`exception-card-${exc.id}`}
                className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                  isResolved
                    ? 'bg-slate-50 border-slate-200 opacity-80'
                    : exc.severity === 'Critical'
                    ? 'bg-white border-rose-300 shadow-sm ring-1 ring-rose-200'
                    : 'bg-white border-amber-300 shadow-2xs'
                }`}
              >
                {/* Header info */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        exc.severity === 'Critical'
                          ? 'bg-rose-100 text-rose-800'
                          : exc.severity === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      ● {exc.severity.toUpperCase()} SEVERITY
                    </span>
                    {exc.orderNumber && (
                      <span className="text-xs font-bold text-slate-900 font-mono">
                        Order: {exc.orderNumber}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-600 font-semibold">{exc.type}</span>
                  </div>

                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                      isResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    Status: {exc.status}
                  </span>
                </div>

                {/* Structured Format: Exception -> Decision -> Resolution */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-4 text-xs">
                  {/* 1. Exception */}
                  <div className="p-3.5 bg-rose-50/70 rounded-xl border border-rose-200/80 space-y-1">
                    <div className="text-[11px] font-bold text-rose-900 uppercase">1. What Happened</div>
                    <p className="text-slate-800 font-medium leading-relaxed">{exc.whatHappened}</p>
                    <div className="text-[10px] text-slate-500 mt-1">Why: {exc.whyItHappened}</div>
                  </div>

                  {/* 2. Autonomous Decision */}
                  <div className="p-3.5 bg-blue-50/70 rounded-xl border border-blue-200/80 space-y-1">
                    <div className="text-[11px] font-bold text-blue-900 uppercase">
                      2. Autonomous Decision
                    </div>
                    <p className="text-slate-800 font-medium leading-relaxed">{exc.decisionMade}</p>
                  </div>

                  {/* 3. Operational Resolution */}
                  <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200/80 space-y-1">
                    <div className="text-[11px] font-bold text-emerald-900 uppercase">
                      3. Recommended Resolution
                    </div>
                    <p className="text-slate-800 font-medium leading-relaxed">
                      {exc.recommendedAction}
                    </p>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Logged at: <strong>{new Date(exc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></span>
                  </div>

                  {!isResolved && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          resolveException(
                            exc.id,
                            'Replacement unit picked from backup bin Zone D and verified 100% defect-free.'
                          )
                        }
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Auto-Pick Replacement & Resolve</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
