import React from 'react';
import { useApp } from '../../context/AppContext';
import { Truck, CheckCircle2, Clock, MapPin, Send, ShieldCheck, Box } from 'lucide-react';

export const DispatchView: React.FC = () => {
  const { orders, dispatchOrder, deliverOrder } = useApp();

  const dispatchOrders = orders.filter(
    (o) => o.status === 'Ready for Dispatch' || o.status === 'Dispatched' || o.status === 'Delivered'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
            <Truck className="w-4 h-4" />
            <span>Dock Bays & Courier Vehicle Dispatch</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Outbound Dispatch & Delivery Telemetry ({dispatchOrders.length} Shipments)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated courier carrier selection, dispatch barcode scanning, and last-mile proof-of-delivery.
          </p>
        </div>

        {/* Dock Bay Badges */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg font-bold border border-emerald-200">
            Dock 01: Active (BlueDart)
          </span>
          <span className="px-2.5 py-1 bg-blue-50 text-blue-800 rounded-lg font-bold border border-blue-200">
            Dock 02: Loading (SmartStock Fleet)
          </span>
        </div>
      </div>

      {dispatchOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <Truck className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Orders in Dispatch Bay</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Orders will arrive here automatically once they pass the 5-point Quality Check.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {dispatchOrders.map((order) => {
            const isReady = order.status === 'Ready for Dispatch';
            const isDispatched = order.status === 'Dispatched';
            const isDelivered = order.status === 'Delivered';

            return (
              <div
                key={order.id}
                id={`dispatch-order-${order.id}`}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-base text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        isDelivered
                          ? 'bg-emerald-100 text-emerald-800'
                          : isDispatched
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      ● {order.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600">
                    Carrier: <strong className="text-slate-900">{order.carrier || 'SmartStock Express'}</strong>
                    {order.trackingNumber && (
                      <span className="font-mono ml-2 text-slate-500 font-bold">({order.trackingNumber})</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[11px] block">Customer & Destination</span>
                    <div className="font-bold text-slate-900 mt-0.5">{order.customerName}</div>
                    <div className="text-slate-600 text-[11px]">
                      {order.shippingAddress.city}, {order.shippingAddress.state} ({order.shippingAddress.pinCode})
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[11px] block">Warehouse Departure</span>
                    <div className="font-bold text-slate-900 mt-0.5">{order.assignedWarehouse}</div>
                    <div className="text-slate-600 text-[11px]">Dock Bay 01 • Express Lane</div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[11px] block">Estimated Delivery</span>
                    <div className="font-bold text-slate-900 mt-0.5">{order.estimatedFulfillment}</div>
                    <div className="text-emerald-700 font-semibold text-[11px]">✓ On-Time SLA</div>
                  </div>
                </div>

                {/* Dispatch Controls */}
                <div className="pt-2 flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    {order.items.length} items packed • Total weight approx 2.4kg
                  </div>

                  <div className="flex items-center gap-2">
                    {isReady && (
                      <button
                        onClick={() => dispatchOrder(order.id, 'SmartStock Express Fleet')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Dispatch Courier Vehicle</span>
                      </button>
                    )}

                    {isDispatched && (
                      <button
                        onClick={() => deliverOrder(order.id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Simulate Customer Delivery Confirmation</span>
                      </button>
                    )}

                    {isDelivered && (
                      <span className="text-emerald-700 font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Delivered & Verified
                      </span>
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
