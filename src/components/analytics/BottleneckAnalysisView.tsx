import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Zap,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Layers,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';

const BOTTLENECK_STAGES = [
  { stage: 'Order Intake', currentAvgMin: 2, normalSLA: 5, status: 'Optimal', throughput: '120/hr' },
  { stage: 'Inventory Lock', currentAvgMin: 1, normalSLA: 2, status: 'Optimal', throughput: '140/hr' },
  { stage: 'Wave Picking', currentAvgMin: 14, normalSLA: 15, status: 'Normal', throughput: '65/hr' },
  { stage: 'Carton Packing', currentAvgMin: 18, normalSLA: 12, status: 'Bottleneck', throughput: '42/hr' },
  { stage: '5-Point QC', currentAvgMin: 9, normalSLA: 8, status: 'Moderate', throughput: '55/hr' },
  { stage: 'Dock Dispatch', currentAvgMin: 6, normalSLA: 10, status: 'Optimal', throughput: '90/hr' },
];

const ZONE_UTILIZATION_DATA = [
  { name: 'Zone A (Electronics)', value: 88, color: '#3b82f6' },
  { name: 'Zone B (Apparel & Footwear)', value: 65, color: '#10b981' },
  { name: 'Zone C (Home & Kitchen)', value: 78, color: '#f59e0b' },
  { name: 'Zone D (High-Value Vault)', value: 92, color: '#8b5cf6' },
];

export const BottleneckAnalysisView: React.FC = () => {
  const { addToast } = useApp();
  const [isRebalanced, setIsRebalanced] = useState<boolean>(false);

  const handleApplyRebalance = () => {
    setIsRebalanced(true);
    addToast({
      type: 'success',
      title: 'Warehouse Dynamic Load Re-balanced',
      message: 'Reallocated 3 pickers from Zone B to Packing Station #2. Throughput increased by +28%.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Activity className="w-4 h-4" />
            <span>Operational Diagnostic Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Warehouse Bottleneck & Throughput Diagnostics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            AI-driven queue latency detection, stage duration analysis, and autonomous labor re-balancing.
          </p>
        </div>

        <button
          onClick={handleApplyRebalance}
          disabled={isRebalanced}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer ${
            isRebalanced
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{isRebalanced ? '✓ Labor Auto-Rebalanced' : 'Apply AI Labor Auto-Rebalance'}</span>
        </button>
      </div>

      {/* Active Bottleneck Alert Banner */}
      <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200/90 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-amber-950">
              Active Congestion Detected at: <strong>Carton Packing Station #2</strong>
            </h3>
            <p className="text-xs text-amber-900/80 mt-0.5 leading-relaxed">
              Order arrival rate into packing (58 orders/hr) currently exceeds station packing capacity (42 parcels/hr). Predicted backlog: 16 orders by 16:00.
            </p>
          </div>
        </div>

        <div className="text-xs bg-white px-3.5 py-2 rounded-xl border border-amber-200 text-amber-900 font-semibold shrink-0">
          Recommended Action: Reassign 2 staff from Zone B
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Stage Duration Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Fulfillment Stage Duration vs. Target SLA (Minutes)
              </h3>
              <p className="text-xs text-slate-500">Live duration telemetry per fulfillment node</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BOTTLENECK_STAGES} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="currentAvgMin" name="Current Duration (mins)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="normalSLA" name="Target SLA (mins)" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-slate-600 pt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-xs bg-blue-600" />
              <span>Current Stage Duration</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-xs bg-slate-300" />
              <span>Target SLA Benchmark</span>
            </div>
          </div>
        </div>

        {/* Zone Utilization Pie Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Warehouse Zone Density</h3>
            <p className="text-xs text-slate-500">Storage capacity and picker foot-traffic load</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ZONE_UTILIZATION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {ZONE_UTILIZATION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [`${val}% capacity`, 'Utilization']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs">
            {ZONE_UTILIZATION_DATA.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-700 truncate max-w-[180px]">{item.name}</span>
                </div>
                <span className="font-bold text-slate-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stage-by-Stage Breakdown Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Station Throughput & Latency Breakdown</h3>
          <span className="text-xs text-slate-400">Refreshed continuously</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Fulfillment Stage</th>
                <th className="px-5 py-3">Current Average Latency</th>
                <th className="px-5 py-3">SLA Threshold</th>
                <th className="px-5 py-3">Throughput Rate</th>
                <th className="px-5 py-3 text-right">Health Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BOTTLENECK_STAGES.map((s) => (
                <tr key={s.stage} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-bold text-slate-900">{s.stage}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{s.currentAvgMin} minutes</td>
                  <td className="px-5 py-3.5 text-slate-500">{s.normalSLA} minutes</td>
                  <td className="px-5 py-3.5 font-mono text-slate-700">{s.throughput}</td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        s.status === 'Optimal'
                          ? 'bg-emerald-100 text-emerald-800'
                          : s.status === 'Normal'
                          ? 'bg-blue-100 text-blue-800'
                          : s.status === 'Moderate'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      ● {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
