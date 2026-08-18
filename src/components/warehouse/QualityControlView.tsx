import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  CheckCircle2,
  AlertOctagon,
  CheckSquare,
  Square,
  Search,
  User,
} from 'lucide-react';

const QC_POINTS = [
  { id: 'sku', label: '1. Correct Product SKU & Serial Number Validation' },
  { id: 'quantity', label: '2. Correct Quantity Count Matches Order Specification' },
  { id: 'condition', label: '3. Physical Product Condition & Zero Cosmetic Defects' },
  { id: 'packaging', label: '4. Box Tamper Seal & Cushioning Stability' },
  { id: 'barcode', label: '5. Barcode & Dispatch Label Scan Verification' },
];

export const QualityControlView: React.FC = () => {
  const { orders, passQualityCheck, failQualityCheck } = useApp();

  const qcOrders = orders.filter((o) => o.status === 'Quality Check');

  // Track checked states per order
  const [checkedPoints, setCheckedPoints] = useState<Record<string, Record<string, boolean>>>({});
  const [reportingExceptionOrderId, setReportingExceptionOrderId] = useState<string | null>(null);
  const [exceptionReason, setExceptionReason] = useState<string>('');

  const toggleCheck = (orderId: string, pointId: string) => {
    setCheckedPoints((prev) => {
      const orderChecks = prev[orderId] || {};
      return {
        ...prev,
        [orderId]: {
          ...orderChecks,
          [pointId]: !orderChecks[pointId],
        },
      };
    });
  };

  const handlePassQC = (orderId: string) => {
    passQualityCheck(orderId, 'Senior QC Inspector #09');
  };

  const handleReportIssue = (orderId: string) => {
    if (!exceptionReason.trim()) return;

    failQualityCheck(
      orderId,
      exceptionReason,
      'Quality Failure'
    );

    setReportingExceptionOrderId(null);
    setExceptionReason('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>5-Point Optical & Physical Quality Audit</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Quality Control Inspection ({qcOrders.length} Parcels Awaiting Audit)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Every parcel must pass full 5-point verification before staging at Dispatch Docks.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full font-bold border border-emerald-200">
            QC Pass Rate: 99.8%
          </span>
        </div>
      </div>

      {qcOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Quality Station is Clear!</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All inspected orders have passed inspection and are staged in Dispatch Docks.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {qcOrders.map((order) => {
            const isReporting = reportingExceptionOrderId === order.id;

            return (
              <div
                key={order.id}
                id={`qc-task-${order.id}`}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-base text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Customer: <strong>{order.customerName}</strong>
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                    Hub: {order.assignedWarehouse}
                  </span>
                </div>

                {/* 5-Point Checklist */}
                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-1">
                    Mandatory 5-Point QC Checklist:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {QC_POINTS.map((pt) => {
                      const checked = !!checkedPoints[order.id]?.[pt.id];
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => toggleCheck(order.id, pt.id)}
                          className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            checked
                              ? 'bg-emerald-50 text-emerald-950 border-emerald-300 font-semibold'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className="text-xs">{pt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Report Exception Form if active */}
                {isReporting && (
                  <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-3 animate-in fade-in">
                    <h4 className="text-xs font-bold text-rose-900">Report Inspection Exception</h4>
                    <textarea
                      rows={2}
                      value={exceptionReason}
                      onChange={(e) => setExceptionReason(e.target.value)}
                      placeholder="Describe defect, missing component, or damaged seal..."
                      className="w-full text-xs p-2.5 bg-white border border-rose-300 rounded-lg focus:outline-none"
                    />
                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        onClick={() => setReportingExceptionOrderId(null)}
                        className="px-3 py-1.5 text-slate-600 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReportIssue(order.id)}
                        className="px-3.5 py-1.5 bg-rose-600 text-white font-bold rounded-lg shadow-2xs"
                      >
                        Submit & Hold Order
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-2 flex items-center justify-between">
                  <button
                    onClick={() => setReportingExceptionOrderId(isReporting ? null : order.id)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <AlertOctagon className="w-3.5 h-3.5" />
                    <span>Report Defect / Flag Exception</span>
                  </button>

                  <button
                    onClick={() => handlePassQC(order.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Pass Quality Check → Ready for Dispatch</span>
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
