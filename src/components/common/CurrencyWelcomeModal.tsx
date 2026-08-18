import React from 'react';
import { useApp } from '../../context/AppContext';
import { CURRENCIES } from '../../utils/currency';
import { CurrencyCode } from '../../types';
import { Box, Sparkles, ShieldCheck, Zap, ArrowRight, Globe } from 'lucide-react';

export const CurrencyWelcomeModal: React.FC = () => {
  const { firstTimeWelcomeOpen, setFirstTimeWelcomeOpen, currency, setCurrency } = useApp();

  if (!firstTimeWelcomeOpen) return null;

  const handleSelect = (code: CurrencyCode) => {
    setCurrency(code);
    localStorage.setItem('smartstock_welcome_seen', 'true');
    setFirstTimeWelcomeOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        id="welcome-currency-modal"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 max-w-xl w-full p-6 sm:p-8 relative overflow-hidden"
      >
        {/* Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600 shadow-sm">
            <Box className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100/80 text-blue-800 uppercase tracking-wider">
                Production-Ready Platform
              </span>
              <span className="flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <Sparkles className="w-3 h-3" /> Live Warehouse Engine
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Welcome to SmartStock
            </h2>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          <strong className="text-slate-900 font-semibold">Intelligent Shopping Powered by Smart Warehouse Decisions.</strong>{' '}
          Experience an e-commerce storefront paired with an autonomous fulfillment brain—real-time stock allocation, priority routing, picking optimization, and bottleneck analytics.
        </p>

        {/* Currency Selector Grid */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-blue-600" />
            Select Your Preferred Currency & Region
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
              const item = CURRENCIES[code];
              const isSelected = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  id={`currency-select-${code.toLowerCase()}`}
                  onClick={() => handleSelect(code)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all group ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20 text-blue-900 font-semibold shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" role="img" aria-label={item.name}>
                      {item.flag}
                    </span>
                    <div>
                      <div className="text-sm font-semibold flex items-center gap-1.5">
                        <span>{item.code}</span>
                        <span className="text-xs px-1.5 py-0.2 bg-white/80 border border-slate-200 rounded text-slate-600">
                          {item.symbol}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">{item.name}</div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                      isSelected ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Value Highlights */}
        <div className="grid grid-cols-3 gap-2 py-3 px-4 bg-slate-50 rounded-xl border border-slate-200/80 text-center mb-6">
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
            <span className="text-xs font-semibold text-slate-800">100% Verified</span>
            <span className="text-[11px] text-slate-500">Live Inventory Lock</span>
          </div>
          <div className="flex flex-col items-center border-x border-slate-200">
            <Zap className="w-4 h-4 text-amber-600 mb-1" />
            <span className="text-xs font-semibold text-slate-800">Smart Priority</span>
            <span className="text-[11px] text-slate-500">Fast-Track Engine</span>
          </div>
          <div className="flex flex-col items-center">
            <Box className="w-4 h-4 text-indigo-600 mb-1" />
            <span className="text-xs font-semibold text-slate-800">Smart Decisions</span>
            <span className="text-[11px] text-slate-500">Explainable AI</span>
          </div>
        </div>

        {/* Footer Button */}
        <button
          type="button"
          id="btn-start-exploring"
          onClick={() => handleSelect(currency)}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Continue to SmartStock Marketplace</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
