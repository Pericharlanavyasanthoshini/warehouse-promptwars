import React from 'react';
import { useApp } from '../../context/AppContext';
import { optimizePickingRoute } from '../../utils/decisionEngine';
import {
  Package,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
  Play,
  Layers,
  Sparkles,
  ShieldCheck,
  User,
} from 'lucide-react';

export const PickingQueueView: React.FC = () => {
  const { orders, startPicking, markPicked } = useApp();

  // Orders in Inventory Reserved, Order Placed, or Picking
  const pickingOrders = orders.filter(
    (o) => o.status === 'Order Placed' || o.status === 'Inventory Reserved' || o.status === 'Picking'
  );

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Package className="w-4 h-4" />
            <span>Wave & Batch Picking Management</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Picking Queue ({pickingOrders.length} Orders Staged)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Suggested multi-zone routes minimize warehouse aisle travel and reduce picker footstep distance.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 bg-indigo-50 text-indigo-800 rounded-full font-bold border border-indigo-200">
            Aisle Routing Optimization: Active
          </span>
        </div>
      </div>

      {/* Orders Grid in Picking Queue */}
      {pickingOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Picking Queue is Clear!</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All allocated customer orders have been picked and routed to Packing tables.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pickingOrders.map((order) => {
            const zones = order.items.map((i) => i.zone);
            const routeInfo = optimizePickingRoute(zones);
            const isPickingInProgress = order.status === 'Picking';

            return (
              <div
                key={order.id}
                id={`picking-task-${order.id}`}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4 hover:border-slate-300 transition-colors"
              >
                {/* Top Info */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-base text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        order.priority === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800'
                          : order.priority === 'HIGH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      ● {order.priority} PRIORITY
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-500">
                      Customer: <strong>{order.customerName}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">
                      Hub: <strong className="text-slate-800">{order.assignedWarehouse}</strong>
                    </span>
                  </div>
                </div>

                {/* Suggested Picking Route Card (Section 18) */}
                <div className="p-3.5 bg-blue-50/70 rounded-xl border border-blue-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-bold text-blue-900">Suggested Optimal Picking Route:</span>
                      <span className="px-2.5 py-0.5 bg-white text-blue-900 rounded-md font-mono font-bold text-xs shadow-2xs border border-blue-200">
                        {routeInfo.route}
                      </span>
                    </div>
                    <span className="text-[11px] text-blue-700 font-semibold hidden sm:inline">
                      -38% Travel Distance
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-800 leading-relaxed">
                    <strong>Route Reason:</strong> {routeInfo.explanation}
                  </p>
                </div>

                {/* Items to Pick */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Pick Bin Locations ({order.items.length} items)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {order.items.map((item) => (
                      <div
                        key={item.sku}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-9 h-9 rounded-lg object-cover bg-white shrink-0 border border-slate-200"
                            referrerPolicy="no-referrer"
                          />
                          <div className="truncate">
                            <h6 className="font-bold text-slate-900 truncate">{item.productName}</h6>
                            <div className="text-[10px] text-slate-500 font-mono">
                              SKU: {item.sku}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 pl-2">
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-900 font-bold rounded-md text-[11px]">
                            {item.zone}
                          </span>
                          <div className="text-[11px] font-bold text-slate-700 mt-0.5">
                            Qty: {item.quantity}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center justify-between">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Assigned Picker: <strong>Alex Martinez (Lead Picker #14)</strong></span>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isPickingInProgress ? (
                      <button
                        onClick={() => startPicking(order.id)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Wave Picking</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => markPicked(order.id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark All Items Picked → Send to Packing</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
