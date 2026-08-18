import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../utils/currency';
import { Order } from '../../types';
import confetti from 'canvas-confetti';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Truck,
  MapPin,
  Sparkles,
  ArrowRight,
  Package,
  Clock,
} from 'lucide-react';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartSubtotalINR,
    currency,
    createOrder,
    userProfile,
    setActiveTab,
  } = useApp();

  const [deliveryOption, setDeliveryOption] = useState<'Standard' | 'Express Priority'>('Express Priority');
  const [formData, setFormData] = useState({
    name: userProfile.name,
    email: userProfile.email,
    phone: userProfile.phone,
    address: userProfile.address,
    city: userProfile.city,
    state: userProfile.state,
    pinCode: userProfile.pinCode,
  });

  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isCheckoutOpen) return null;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const order = createOrder({
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        shippingAddress: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pinCode: formData.pinCode,
        },
        deliveryOption,
      });

      setIsSubmitting(false);
      if (order) {
        setCreatedOrder(order);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {
          // ignore if canvas not supported
        }
      }
    }, 400);
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setCreatedOrder(null);
  };

  const handleTrackOrder = () => {
    handleClose();
    setActiveTab('orders');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div
        id="checkout-modal-container"
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full my-auto overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {createdOrder ? 'Order Confirmed' : 'SmartStock Express Checkout'}
              </h2>
              <p className="text-xs text-slate-500">Autonomous Inventory Reservation</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
          {createdOrder ? (
            /* ---------------------------------------------------- */
            /* SECTION 14: ORDER CONFIRMATION & TRACKING LAUNCHER  */
            /* ---------------------------------------------------- */
            <div className="text-center space-y-6 py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  🎉 Order Placed Successfully
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
                  Order #{createdOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Confirmation dispatched to <strong>{createdOrder.customerEmail}</strong>
                </p>
              </div>

              {/* Intelligent Fulfillment Card */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-left space-y-3 max-w-lg mx-auto text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-bold text-slate-700">Priority Tier:</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md ${
                      createdOrder.priority === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800'
                        : createdOrder.priority === 'HIGH'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    ● {createdOrder.priority} PRIORITY
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Estimated Fulfillment:</span>
                  <span className="font-semibold text-slate-900">{createdOrder.estimatedFulfillment}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Warehouse Allocation:</span>
                  <span className="font-semibold text-blue-700">{createdOrder.assignedWarehouse}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Stock Status:</span>
                  <span className="font-semibold text-emerald-700">✓ 100% Reserved in Pick Bins</span>
                </div>

                <div className="pt-2 border-t border-slate-200 text-slate-600 bg-blue-50/50 p-2 rounded-lg text-[11px] leading-relaxed">
                  <strong>Priority Reason:</strong> {createdOrder.priorityReason}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  id="btn-track-order-success"
                  onClick={handleTrackOrder}
                  className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Package className="w-4 h-4" />
                  <span>Track Order in Real-Time</span>
                </button>
                <button
                  onClick={handleClose}
                  className="w-full sm:w-auto px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            /* ---------------------------------------------------- */
            /* SECTION 13: CHECKOUT FORM & INTELLIGENT ALLOCATION   */
            /* ---------------------------------------------------- */
            <form onSubmit={handlePlaceOrder} className="space-y-6">
              {/* Delivery Speed / Priority Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Delivery Speed & Warehouse Priority Tier
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryOption('Express Priority')}
                    className={`p-3.5 rounded-xl border text-left flex items-start justify-between cursor-pointer transition-all ${
                      deliveryOption === 'Express Priority'
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Zap className="w-4 h-4 text-amber-500 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Express Priority</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Fast-track wave picking & same-day dispatch</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-blue-600">Fast</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryOption('Standard')}
                    className={`p-3.5 rounded-xl border text-left flex items-start justify-between cursor-pointer transition-all ${
                      deliveryOption === 'Standard'
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-blue-500 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Standard Delivery</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Optimized batch routing (1-2 days)</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">Free</span>
                  </button>
                </div>
              </div>

              {/* Delivery Address Information */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  Delivery & Shipping Address
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-600">Full Name</span>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 mt-0.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-600">Email Address</span>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 mt-0.5"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="text-[11px] font-semibold text-slate-600">Street Address</span>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 mt-0.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-600">City</span>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 mt-0.5"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-600">PIN / Zip Code</span>
                    <input
                      type="text"
                      required
                      value={formData.pinCode}
                      onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-blue-500 mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                  Order Items Summary ({cart.length} items)
                </span>
                <div className="divide-y divide-slate-200 max-h-36 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="py-2 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="font-bold text-slate-800">{item.quantity}×</span>
                        <span className="text-slate-700 truncate">{item.product.name}</span>
                      </div>
                      <span className="font-semibold text-slate-900 shrink-0">
                        {formatPrice(item.product.priceINR * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm font-extrabold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-blue-600">{formatPrice(cartSubtotalINR, currency)}</span>
                </div>
              </div>

              {/* Intelligent Fulfillment Callout */}
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Inventory Confirmed:</strong> All items are verified available in WH-01 and WH-02. Placing this order will immediately reserve stock and generate priority picking routes.
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                id="btn-confirm-place-order"
                disabled={isSubmitting}
                className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Allocating Inventory & Placing Order...' : 'Confirm & Place Order'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
