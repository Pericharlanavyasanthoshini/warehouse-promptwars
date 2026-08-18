import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Package,
  CheckCircle2,
  Play,
  ShieldAlert,
  Box,
  Layers,
  ArrowRight,
  User,
} from 'lucide-react';

export const PackingQueueView: React.FC = () => {
  const { orders, markPacked } = useApp();

  const packingOrders = orders.filter((o) => o.status === 'Packing');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
            <Box className="w-4 h-4" />
            <span>Packing & Boxing Station</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Packing Queue ({packingOrders.length} Parcels In Progress)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated carton sizing and cushioning recommendations to ensure tamper-proof transit.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 bg-amber-50 text-amber-800 rounded-full font-bold border border-amber-200">
            Carton Sizing Engine: Optimized
          </span>
        </div>
      </div>

      {packingOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Packing Station is Clear!</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All picked items have been safely packed and staged for 5-point Quality Control.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {packingOrders.map((order) => {
            // Determine recommended carton
            const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
            let packageType = 'Medium Corrugated Box (3-Ply)';
            let cushioning = 'Biodegradable Air Pillows + Fragile Tape';

            if (itemCount === 1 && order.items[0]?.priceINR < 5000) {
              packageType = 'Padded Kraft Bubble Mailer';
              cushioning = 'Internal Honeycomb Cushioning';
            } else if (order.items.some((i) => i.priceINR > 40000)) {
              packageType = 'Heavy Duty Double-Wall Box';
              cushioning = 'High-Density Molded Foam + Tamper Evident Tape';
            }

            return (
              <div
                key={order.id}
                id={`packing-task-${order.id}`}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
              >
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
                  </div>

                  <span className="text-xs text-slate-500 font-medium">
                    Destination: <strong>{order.shippingAddress.city}, {order.shippingAddress.state}</strong>
                  </span>
                </div>

                {/* Carton Packaging Recommendation Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80">
                    <span className="text-[11px] font-bold text-amber-900 block mb-1">
                      📦 Recommended Packaging Material
                    </span>
                    <div className="font-extrabold text-slate-900">{packageType}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{cushioning}</div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-700 block mb-1">
                      🏷️ Barcode & Tamper Seal Spec
                    </span>
                    <div className="font-mono font-bold text-slate-800">
                      QR-BOX-{order.orderNumber.replace('ORD-', '')}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                      ✓ Thermal Label Auto-Generated
                    </div>
                  </div>
                </div>

                {/* Items to Pack */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Verify Items Before Sealing ({order.items.length} SKUs)
                  </span>
                  <div className="divide-y divide-slate-100">
                    {order.items.map((i) => (
                      <div key={i.sku} className="py-2 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{i.quantity}×</span>
                          <span className="text-slate-800">{i.productName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({i.sku})</span>
                        </div>
                        <span className="text-emerald-700 font-bold text-[11px]">✓ Pick Verified</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Packing Specialist: <strong>Priya Sharma (Station #3)</strong></span>
                  </div>

                  <button
                    onClick={() => markPacked(order.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Packed → Send to Quality Control</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
