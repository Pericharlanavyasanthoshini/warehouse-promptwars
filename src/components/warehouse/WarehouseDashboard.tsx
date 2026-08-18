import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PickingQueueView } from './PickingQueueView';
import { PackingQueueView } from './PackingQueueView';
import { QualityControlView } from './QualityControlView';
import { ExceptionsView } from './ExceptionsView';
import { DispatchView } from './DispatchView';
import { formatPrice } from '../../utils/currency';
import {
  Boxes,
  Package,
  Box,
  ShieldCheck,
  AlertTriangle,
  Truck,
  Plus,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  AlertOctagon,
  ArrowUpDown,
  MapPin,
  TrendingDown,
} from 'lucide-react';

type WarehouseSubTab = 'inventory' | 'picking' | 'packing' | 'qc' | 'exceptions' | 'dispatch';

export const WarehouseDashboard: React.FC = () => {
  const {
    products,
    orders,
    exceptions,
    replenishProductStock,
    currency,
    runInteractiveDemoScenario,
  } = useApp();

  const [subTab, setSubTab] = useState<WarehouseSubTab>('inventory');
  const [inventorySearch, setInventorySearch] = useState<string>('');
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [stockLevelFilter, setStockLevelFilter] = useState<string>('all');

  // KPI calculations
  const totalStockUnits = products.reduce((s, p) => s + p.availableQuantity, 0);
  const lowStockCount = products.filter((p) => p.availableQuantity <= p.reorderLevel).length;
  const criticalStockCount = products.filter((p) => p.availableQuantity <= 3 && p.availableQuantity > 0).length;
  const outOfStockCount = products.filter((p) => p.availableQuantity === 0).length;

  const pickingCount = orders.filter(
    (o) => o.status === 'Order Placed' || o.status === 'Inventory Reserved' || o.status === 'Picking'
  ).length;
  const packingCount = orders.filter((o) => o.status === 'Packing').length;
  const qcCount = orders.filter((o) => o.status === 'Quality Check').length;
  const exceptionCount = exceptions.filter((e) => e.status !== 'RESOLVED').length;
  const dispatchCount = orders.filter((o) => o.status === 'Ready for Dispatch' || o.status === 'Dispatched').length;

  // Filtered inventory list
  const filteredProducts = products.filter((p) => {
    if (inventorySearch.trim()) {
      const q = inventorySearch.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchLoc = p.warehouseLocation.toLowerCase().includes(q);
      if (!matchName && !matchSku && !matchLoc) return false;
    }

    if (selectedZone !== 'all' && !p.zone.includes(selectedZone)) {
      return false;
    }

    if (stockLevelFilter === 'critical' && (p.availableQuantity > 3 || p.availableQuantity === 0)) {
      return false;
    }
    if (stockLevelFilter === 'low' && (p.availableQuantity > p.reorderLevel || p.availableQuantity === 0)) {
      return false;
    }
    if (stockLevelFilter === 'out' && p.availableQuantity > 0) {
      return false;
    }

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
            <Boxes className="w-4 h-4" />
            <span>Autonomous Warehouse Operations Management System</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Warehouse Ops Command Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time multi-node warehouse telemetry across 4 distribution hubs with automated priority wave routing.
          </p>
        </div>

        {/* Demo Simulation Action Button */}
        <button
          onClick={runInteractiveDemoScenario}
          className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 self-start lg:self-auto cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Trigger Live Scenario Simulation</span>
        </button>
      </div>

      {/* Top Operations KPI Stats Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Live Stock Units</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalStockUnits}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Across {products.length} SKUs</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-rose-700 uppercase">Low Stock Alerts</div>
          <div className="text-2xl font-black text-rose-600 mt-1">{lowStockCount}</div>
          <div className="text-[10px] text-rose-700 font-semibold mt-0.5">{outOfStockCount} Out of Stock</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-indigo-700 uppercase">Picking Queue</div>
          <div className="text-2xl font-black text-indigo-600 mt-1">{pickingCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Wave routes active</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-amber-700 uppercase">Packing Station</div>
          <div className="text-2xl font-black text-amber-600 mt-1">{packingCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Box sizing active</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-emerald-700 uppercase">Quality Control</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{qcCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">5-Point checks</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-rose-700 uppercase">Exceptions / Hold</div>
          <div className="text-2xl font-black text-rose-600 mt-1">{exceptionCount}</div>
          <div className="text-[10px] text-rose-700 font-semibold mt-0.5">Decision queue</div>
        </div>
      </div>

      {/* Warehouse Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'inventory', label: 'Inventory & Stock Restock', icon: Boxes, count: products.length },
          { id: 'picking', label: 'Wave Picking Queue', icon: Package, count: pickingCount },
          { id: 'packing', label: 'Packing Station', icon: Box, count: packingCount },
          { id: 'qc', label: 'Quality Control', icon: ShieldCheck, count: qcCount },
          { id: 'exceptions', label: 'Exceptions & Fallbacks', icon: AlertTriangle, count: exceptionCount, isDanger: exceptionCount > 0 },
          { id: 'dispatch', label: 'Dock Bays & Dispatch', icon: Truck, count: dispatchCount },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`tab-warehouse-${tab.id}`}
              onClick={() => setSubTab(tab.id as WarehouseSubTab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : tab.isDanger
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Live Inventory Management Table */}
      {subTab === 'inventory' && (
        <div className="space-y-6">
          {/* Filter and Search Ribbon */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search by SKU, Product Name, or Warehouse Hub..."
                className="w-full text-xs bg-transparent focus:outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="flex items-center gap-3">
              {/* Zone Filter */}
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
              >
                <option value="all">All Warehouse Zones</option>
                <option value="Zone A">Zone A (Fast Moving / Electronics)</option>
                <option value="Zone B">Zone B (Apparel / Footwear)</option>
                <option value="Zone C">Zone C (Kitchen / Heavy Items)</option>
                <option value="Zone D">Zone D (Secure / High-Value)</option>
              </select>

              {/* Stock Filter */}
              <select
                value={stockLevelFilter}
                onChange={(e) => setStockLevelFilter(e.target.value)}
                className="text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-700 cursor-pointer"
              >
                <option value="all">All Stock Statuses</option>
                <option value="critical">Critical (&le; 3 units)</option>
                <option value="low">Low Stock (&le; Reorder Level)</option>
                <option value="out">Out of Stock (0 units)</option>
              </select>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3.5">SKU / Product Name</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Warehouse Location</th>
                    <th className="px-4 py-3.5">Zone</th>
                    <th className="px-4 py-3.5">Available Stock</th>
                    <th className="px-4 py-3.5">Reorder Level</th>
                    <th className="px-4 py-3.5 text-right">Quick Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => {
                    const isOut = p.availableQuantity <= 0;
                    const isCrit = p.availableQuantity > 0 && p.availableQuantity <= 3;
                    const isLow = p.availableQuantity > 3 && p.availableQuantity <= p.reorderLevel;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <div className="font-bold text-slate-900 max-w-xs truncate" title={p.name}>
                                {p.name}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500">{p.sku}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-slate-700 font-medium">{p.category}</td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1 font-semibold text-slate-800">
                            <MapPin className="w-3.5 h-3.5 text-blue-600" />
                            <span>{p.warehouseLocation}</span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-700">
                            {p.zone}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-black text-sm ${
                                isOut
                                  ? 'text-rose-600'
                                  : isCrit
                                  ? 'text-rose-600 animate-pulse'
                                  : isLow
                                  ? 'text-amber-600'
                                  : 'text-slate-900'
                              }`}
                            >
                              {p.availableQuantity} units
                            </span>
                            {isOut && (
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full">
                                Stockout
                              </span>
                            )}
                            {isCrit && (
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full">
                                Critical
                              </span>
                            )}
                            {isLow && (
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full">
                                Reorder Req
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-slate-500 font-medium">
                          {p.reorderLevel} units
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => replenishProductStock(p.id, 10)}
                              className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg font-bold text-xs transition-colors cursor-pointer border border-blue-200"
                            >
                              +10 Units
                            </button>
                            <button
                              onClick={() => replenishProductStock(p.id, 25)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg font-bold text-xs transition-colors cursor-pointer border border-emerald-200"
                            >
                              +25 Batch
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Picking Queue */}
      {subTab === 'picking' && <PickingQueueView />}

      {/* Tab 3: Packing Queue */}
      {subTab === 'packing' && <PackingQueueView />}

      {/* Tab 4: Quality Control */}
      {subTab === 'qc' && <QualityControlView />}

      {/* Tab 5: Exceptions */}
      {subTab === 'exceptions' && <ExceptionsView />}

      {/* Tab 6: Dispatch */}
      {subTab === 'dispatch' && <DispatchView />}
    </div>
  );
};
