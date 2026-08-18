import React from 'react';
import { useApp } from '../../context/AppContext';
import { Box, ShieldCheck, Zap, RefreshCw, Cpu, Layers, Heart, Globe } from 'lucide-react';
import { ProductCategory } from '../../types';

export const Footer: React.FC = () => {
  const { setActiveTab, setSelectedCategory } = useApp();

  const handleCategoryClick = (cat: ProductCategory) => {
    setSelectedCategory(cat);
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-10 border-b border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-900/50 border border-blue-700/50 flex items-center justify-center text-blue-400 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Smart Prioritization</h4>
              <p className="text-xs text-slate-400 mt-0.5">Automated queue routing based on delivery SLA and item scarcity.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-900/50 border border-emerald-700/50 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Real-Time Stock Lock</h4>
              <p className="text-xs text-slate-400 mt-0.5">Zero overselling with instant reservation across multi-zone hubs.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-900/50 border border-purple-700/50 flex items-center justify-center text-purple-400 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Explainable Decisions</h4>
              <p className="text-xs text-slate-400 mt-0.5">Transparent rationale for allocation, QC exceptions, and replenishment.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-900/50 border border-amber-700/50 flex items-center justify-center text-amber-400 shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Bottleneck Detection</h4>
              <p className="text-xs text-slate-400 mt-0.5">Autonomous detection of picking & packing throughput imbalances.</p>
            </div>
          </div>
        </div>

        {/* Middle Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 py-10">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-amber-500 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-indigo-500/20 p-0.5">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Box className="w-4 h-4 text-amber-400" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-base font-black text-white tracking-tight uppercase">
                  Smart Warehouse
                </span>
                <span className="text-[11px] font-medium text-amber-400">
                  Operations & Order Fulfillment System
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              <strong>Autonomous Multi-Zone Warehouse. Real-Time Precision.</strong>
              <br />
              Enterprise-grade fulfillment platform combining high-conversion multi-model e-commerce discovery with real-time picking waves, quality control inspection, and explainable decision intelligence.
            </p>
            <div className="flex items-center gap-2 pt-2 text-[11px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
              <span>4 Fulfillment Hubs Active • 99.98% SLA Compliance</span>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Popular Categories</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              {['Electronics', 'Computer Accessories', 'Fashion', 'Home & Kitchen', 'Sports'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => handleCategoryClick(cat as ProductCategory)}
                    className="hover:text-blue-400 transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Warehouse Operations Links */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Warehouse Ops</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => setActiveTab('warehouse')} className="hover:text-blue-400 transition-colors">
                  Picking & Packing Queue
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('warehouse')} className="hover:text-blue-400 transition-colors">
                  5-Point Quality Control
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('decisions')} className="hover:text-blue-400 transition-colors">
                  Smart Decisions Brain
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('analytics')} className="hover:text-blue-400 transition-colors">
                  Bottleneck Analytics
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Support & Policies */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Fulfillment SLA</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => setActiveTab('orders')} className="hover:text-blue-400 transition-colors">
                  Track My Orders
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('reviews')} className="hover:text-blue-400 transition-colors">
                  Customer Feedback
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('profile')} className="hover:text-blue-400 transition-colors">
                  Currency Preferences
                </button>
              </li>
              <li className="text-[11px] text-slate-500 pt-1">
                Same-Day Pick Guarantee
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 SmartStock Logistics Technologies Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <Globe className="w-3.5 h-3.5" /> Multi-Currency Engine
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">99.8% QC Accuracy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
