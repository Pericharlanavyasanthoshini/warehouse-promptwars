import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../utils/currency';
import { Order, OrderStatus } from '../../types';
import {
  Package,
  CheckCircle2,
  Clock,
  Truck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  MapPin,
  ShieldCheck,
  Star,
  ExternalLink,
  Search,
  Filter,
} from 'lucide-react';

const WORKFLOW_STAGES: OrderStatus[] = [
  'Order Placed',
  'Inventory Reserved',
  'Picking',
  'Packing',
  'Quality Check',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
];

export const MyOrdersView: React.FC = () => {
  const { orders, currency, userProfile, setSelectedProductDetail, products } = useApp();

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(orders[0]?.id || null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchOrderQuery, setSearchOrderQuery] = useState<string>('');

  // Filter orders for the logged in user or all
  const userOrders = orders.filter((o) => {
    // Search match
    if (searchOrderQuery.trim()) {
      const q = searchOrderQuery.toLowerCase();
      const matchNum = o.orderNumber.toLowerCase().includes(q);
      const matchProd = o.items.some((i) => i.productName.toLowerCase().includes(q));
      if (!matchNum && !matchProd) return false;
    }

    if (filterStatus === 'active') {
      return o.status !== 'Delivered' && o.status !== 'Cancelled';
    }
    if (filterStatus === 'delivered') {
      return o.status === 'Delivered';
    }
    if (filterStatus === 'exception') {
      return o.status === 'Exception / On Hold' || o.status === 'Cancelled';
    }
    return true;
  });

  const totalCount = orders.length;
  const activeCount = orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const exceptionCount = orders.filter((o) => o.status === 'Exception / On Hold' || o.status === 'Cancelled').length;

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const getStageStatus = (order: Order, stage: OrderStatus) => {
    const orderStageIndex = WORKFLOW_STAGES.indexOf(order.status as OrderStatus);
    const thisStageIndex = WORKFLOW_STAGES.indexOf(stage);

    if (order.status === 'Cancelled' || order.status === 'Exception / On Hold') {
      return 'exception';
    }
    if (thisStageIndex < orderStageIndex || order.status === 'Delivered') {
      return 'completed';
    }
    if (thisStageIndex === orderStageIndex) {
      return 'current';
    }
    return 'upcoming';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* View Title & Stats Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
            <Package className="w-4 h-4" />
            <span>Fulfillment Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Orders & Live Fulfillment Tracking
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Tracking shipments for account <strong>{userProfile.email}</strong> with multi-node warehouse stage validation.
          </p>
        </div>

        {/* Quick KPI Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <button
            onClick={() => setFilterStatus('all')}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              filterStatus === 'all'
                ? 'bg-blue-600 text-white font-bold border-blue-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-sm font-extrabold">{totalCount}</div>
            <div className="text-[10px] opacity-80">Total Orders</div>
          </button>

          <button
            onClick={() => setFilterStatus('active')}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              filterStatus === 'active'
                ? 'bg-amber-500 text-white font-bold border-amber-500 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-sm font-extrabold">{activeCount}</div>
            <div className="text-[10px] opacity-80">Active in Hubs</div>
          </button>

          <button
            onClick={() => setFilterStatus('delivered')}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              filterStatus === 'delivered'
                ? 'bg-emerald-600 text-white font-bold border-emerald-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-sm font-extrabold">{deliveredCount}</div>
            <div className="text-[10px] opacity-80">Delivered</div>
          </button>

          <button
            onClick={() => setFilterStatus('exception')}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              filterStatus === 'exception'
                ? 'bg-rose-600 text-white font-bold border-rose-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="text-sm font-extrabold">{exceptionCount}</div>
            <div className="text-[10px] opacity-80">Exceptions</div>
          </button>
        </div>
      </div>

      {/* Search Filter Bar */}
      <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <Search className="w-4 h-4 text-slate-400 ml-2" />
        <input
          type="text"
          value={searchOrderQuery}
          onChange={(e) => setSearchOrderQuery(e.target.value)}
          placeholder="Filter by Order ID (e.g. ORD-2026-1045) or product name..."
          className="w-full text-xs bg-transparent focus:outline-none placeholder:text-slate-400 text-slate-900"
        />
        {searchOrderQuery && (
          <button
            onClick={() => setSearchOrderQuery('')}
            className="text-xs text-slate-400 hover:text-slate-600 pr-2"
          >
            Clear
          </button>
        )}
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {userOrders.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
            <Package className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No Orders Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You don't have any active or past orders matching this filter.
            </p>
          </div>
        ) : (
          userOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;

            return (
              <div
                key={order.id}
                id={`order-card-${order.id}`}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden transition-all duration-200 hover:border-slate-300"
              >
                {/* Order Top Bar */}
                <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-extrabold text-base sm:text-lg text-slate-900 font-mono">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-500">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>

                    {/* Priority Badge with Explainable Hover */}
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        order.priority === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : order.priority === 'HIGH'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : order.priority === 'MEDIUM'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                      title={order.priorityReason}
                    >
                      ● {order.priority} PRIORITY
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Amount</div>
                      <div className="text-base font-extrabold text-slate-950">
                        {formatPrice(order.totalINR, currency)}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleExpand(order.id)}
                      className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Tracking' : 'Live Timeline'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Priority Rationale Banner */}
                <div className="px-6 py-2.5 bg-blue-50/60 border-b border-blue-100/80 flex flex-wrap items-center justify-between text-xs text-blue-900 gap-2">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      <strong>Priority Scoring Reason:</strong> {order.priorityReason}
                    </span>
                  </div>
                  <div className="text-[11px] text-blue-700 font-semibold">
                    Allocated Hub: {order.assignedWarehouse}
                  </div>
                </div>

                {/* Expanded Section: Live Visual Tracking Timeline (Section 16) */}
                {isExpanded && (
                  <div className="p-6 sm:p-8 bg-slate-50/30 border-b border-slate-100 space-y-6 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          Autonomous Fulfillment Pipeline
                        </h4>
                        <p className="text-xs text-slate-500">
                          Real-time progress across multi-zone robotic and manual inspection checkpoints.
                        </p>
                      </div>

                      {order.carrier && (
                        <div className="px-3 py-1 bg-white rounded-xl border border-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5 shadow-2xs">
                          <Truck className="w-3.5 h-3.5 text-blue-600" />
                          <span>Carrier: {order.carrier}</span>
                          <span className="font-mono font-bold text-slate-900">({order.trackingNumber})</span>
                        </div>
                      )}
                    </div>

                    {/* Visual Stepper Timeline */}
                    <div className="relative pt-2 pb-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 relative">
                        {WORKFLOW_STAGES.map((st, idx) => {
                          const state = getStageStatus(order, st);
                          const timelineEntry = order.timeline?.find((t) => t.stage === st);

                          let circleBg = 'bg-slate-100 border-slate-200 text-slate-400';
                          let labelColor = 'text-slate-400 font-normal';

                          if (state === 'completed') {
                            circleBg = 'bg-emerald-600 border-emerald-600 text-white shadow-xs';
                            labelColor = 'text-emerald-950 font-bold';
                          } else if (state === 'current') {
                            circleBg = 'bg-blue-600 border-blue-600 text-white ring-4 ring-blue-100 animate-pulse';
                            labelColor = 'text-blue-900 font-extrabold';
                          } else if (state === 'exception') {
                            circleBg = 'bg-rose-600 border-rose-600 text-white';
                            labelColor = 'text-rose-900 font-bold';
                          }

                          return (
                            <div key={st} className="flex flex-col items-center text-center space-y-2 relative">
                              <div
                                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${circleBg}`}
                              >
                                {state === 'completed' ? (
                                  <CheckCircle2 className="w-4 h-4" />
                                ) : (
                                  <span>{idx + 1}</span>
                                )}
                              </div>

                              <div>
                                <span className={`text-[11px] block leading-tight ${labelColor}`}>
                                  {st}
                                </span>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  {timelineEntry?.timestamp === 'Pending' ? '—' : timelineEntry?.timestamp || '—'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Items in this Order */}
                <div className="p-6 space-y-3">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Products in Order ({order.items.length})
                  </span>

                  <div className="divide-y divide-slate-100">
                    {order.items.map((item) => (
                      <div key={item.sku} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200/80 bg-slate-100 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h5 className="text-xs font-bold text-slate-900 line-clamp-1">
                              {item.productName}
                            </h5>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                              <span>SKU: {item.sku}</span>
                              <span>•</span>
                              <span>Zone: {item.zone}</span>
                              <span>•</span>
                              <span>Qty: {item.quantity}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-900">
                            {formatPrice(item.priceINR * item.quantity, currency)}
                          </span>

                          {order.status === 'Delivered' && (
                            <button
                              onClick={() => {
                                const fullProd = products.find((p) => p.id === item.productId);
                                if (fullProd) setSelectedProductDetail(fullProd);
                              }}
                              className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                            >
                              ★ Review
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
