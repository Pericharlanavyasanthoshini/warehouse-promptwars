import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../utils/currency';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Package,
} from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotalINR,
    currency,
    setIsCheckoutOpen,
    products,
  } = useApp();

  if (!isCartOpen) return null;

  // Check if any item in the cart has an inventory issue (e.g. stock decreased)
  const inventoryIssues = cart.map((item) => {
    const liveProd = products.find((p) => p.id === item.product.id);
    const available = liveProd?.availableQuantity ?? 0;
    const isExceeded = item.quantity > available;
    return {
      itemId: item.product.id,
      name: item.product.name,
      requested: item.quantity,
      available,
      isExceeded,
    };
  });

  const hasAnyExceeded = inventoryIssues.some((issue) => issue.isExceeded);

  const handleProceedToCheckout = () => {
    if (hasAnyExceeded) return;
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div
        id="cart-drawer-panel"
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-slate-200 animate-in slide-in-from-right duration-300"
      >
        {/* Cart Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Shopping Cart</h2>
              <p className="text-xs text-slate-500">
                {cart.length} unique item{cart.length === 1 ? '' : 's'} staged
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-slate-400 hover:text-rose-600 font-medium px-2 py-1"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items List Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Your Cart is Empty</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Explore our smart catalog. Real-time warehouse inventory locks automatically upon adding to cart.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <>
              {/* Global Inventory Warning Banner if any stock changed */}
              {hasAnyExceeded && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold">Inventory Quantity Adjusted:</strong> One or more items exceed current warehouse availability. Please adjust quantities before checkout.
                  </div>
                </div>
              )}

              {cart.map((item) => {
                const liveProd = products.find((p) => p.id === item.product.id);
                const currentAvail = liveProd?.availableQuantity ?? 0;
                const isOverStock = item.quantity > currentAvail;

                return (
                  <div
                    key={item.product.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isOverStock
                        ? 'bg-rose-50/50 border-rose-300'
                        : 'bg-white border-slate-200/90 shadow-2xs'
                    }`}
                  >
                    <div className="flex gap-3">
                      {/* Product Thumbnail */}
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200/60 shrink-0 bg-slate-100"
                        referrerPolicy="no-referrer"
                      />

                      {/* Info & Price */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-slate-400 hover:text-rose-600 p-0.5 shrink-0"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {item.product.brand} • <span className="font-mono">{item.product.sku}</span>
                        </div>

                        <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
                          <span className="text-sm font-extrabold text-slate-900">
                            {formatPrice(item.product.priceINR * item.quantity, currency)}
                          </span>

                          {/* Quantity Controls */}
                          <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                              className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-slate-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                              className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Inventory changed feedback */}
                        {isOverStock && (
                          <div className="mt-2 text-[11px] text-rose-700 bg-rose-100/70 p-1.5 rounded-lg flex items-center justify-between">
                            <span>Available in WH: {currentAvail} units</span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, currentAvail)}
                              className="font-bold underline hover:text-rose-900 ml-1"
                            >
                              Update to {currentAvail}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Cart Drawer Footer & Subtotal */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Cart Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(cartSubtotalINR, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Warehouse Dispatch & Handling</span>
                <span className="text-emerald-700 font-semibold">Free Smart Tier</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-950 pt-2 border-t border-slate-200">
                <span>Estimated Total</span>
                <span className="text-base text-blue-600">
                  {formatPrice(cartSubtotalINR, currency)}
                </span>
              </div>
            </div>

            <button
              id="btn-proceed-to-checkout"
              onClick={handleProceedToCheckout}
              disabled={hasAnyExceeded}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                hasAnyExceeded
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/20 hover:shadow-lg'
              }`}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Real-time warehouse inventory reservation guaranteed</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
