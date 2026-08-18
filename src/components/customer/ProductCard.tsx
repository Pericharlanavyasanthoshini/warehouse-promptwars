import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, ProductVariant } from '../../types';
import { formatPrice } from '../../utils/currency';
import {
  Star,
  ShoppingCart,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  ShieldCheck,
  Check,
  Zap,
} from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { currency, addToCart, setSelectedProductDetail } = useApp();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants && product.variants.length > 0 ? product.variants[0] : undefined
  );

  const activeImage = selectedVariant?.image || product.image;
  const activePriceINR = product.priceINR + (selectedVariant?.priceAdjustmentINR || 0);
  const activeMrpINR = product.originalMrpINR || Math.round(activePriceINR * 1.6);
  const discountPct = Math.max(10, Math.round(((activeMrpINR - activePriceINR) / activeMrpINR) * 100));

  const availableStock = selectedVariant
    ? selectedVariant.availableQuantity
    : product.availableQuantity;

  const isOutOfStock = availableStock <= 0;
  const isCriticalStock = availableStock > 0 && availableStock <= 3;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1, selectedVariant);
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => setSelectedProductDetail(product)}
      className="bg-white border border-slate-200 rounded-lg p-3 sm:p-4 flex flex-col justify-between hover:shadow-lg hover:border-slate-300 transition-all duration-200 cursor-pointer group relative"
    >
      {/* 1. TOP BADGES: Best Seller / Smart Pick / Deal Badge */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 pointer-events-none">
        {product.isBestSeller && (
          <span className="bg-[#e67a00] text-white text-[10px] font-bold px-2 py-0.5 rounded-r-md shadow-xs uppercase tracking-wide">
            #1 Best Seller
          </span>
        )}
        {product.isAmazonsChoice && !product.isBestSeller && (
          <span className="bg-[#0f172a] text-white text-[10px] font-semibold px-2 py-0.5 rounded-r-md shadow-xs flex items-center gap-1 border-l-2 border-amber-400">
            Smart <span className="text-amber-400 font-bold">Pick</span>
          </span>
        )}
        {product.dealBadge && (
          <span className="bg-[#cc0c39] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
            {product.dealBadge}
          </span>
        )}
      </div>

      {/* 2. PRODUCT IMAGE */}
      <div className="relative aspect-square w-full bg-slate-50 rounded-md overflow-hidden flex items-center justify-center p-2 mb-3">
        <img
          src={activeImage}
          alt={product.name}
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';
          }}
        />

        {/* Quick SKU bottom badge */}
        <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-slate-900/60 backdrop-blur-xs text-[9px] font-mono text-slate-200">
          {selectedVariant?.sku || product.sku}
        </span>
      </div>

      {/* 3. MULTI-DESIGN / COLOR VARIANT SWATCHES (Amazon Swatch Bar) */}
      {product.variants && product.variants.length > 1 && (
        <div
          className="flex items-center gap-1.5 py-1.5 overflow-x-auto no-scrollbar mb-1"
          onClick={(e) => e.stopPropagation()}
        >
          {product.variants.slice(0, 5).map((v) => {
            const isSelected = selectedVariant?.id === v.id;
            return (
              <button
                key={v.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVariant(v);
                }}
                onMouseEnter={() => setSelectedVariant(v)}
                title={`${v.name} (${v.modelNumber})`}
                className={`relative w-6 h-6 rounded-full border-2 transition-all p-0.5 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-amber-600 scale-110 shadow-xs'
                    : 'border-slate-300 hover:border-slate-500 opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={v.image}
                  alt={v.name}
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';
                  }}
                />
              </button>
            );
          })}
          {product.variants.length > 5 && (
            <span className="text-[10px] text-slate-500 font-medium ml-0.5">
              +{product.variants.length - 5}
            </span>
          )}
        </div>
      )}

      {/* 4. PRODUCT TITLE & BRAND */}
      <div className="space-y-1">
        <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
          {product.brand}
        </div>
        <h3
          className="text-xs sm:text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-amber-700 transition-colors"
          title={product.name}
        >
          {product.name} {selectedVariant ? `• ${selectedVariant.name}` : ''}
        </h3>

        {/* 5. RATINGS & BOUGHT COUNT */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <div className="flex items-center text-amber-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.floor(product.rating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-bold text-slate-700">{product.rating}</span>
          <span className="text-xs text-slate-400">({product.reviewCount.toLocaleString()})</span>
        </div>

        {product.boughtInPastMonth && (
          <div className="text-[11px] text-slate-500 font-normal">
            {product.boughtInPastMonth}
          </div>
        )}
      </div>

      {/* 6. AMAZON PRICING BLOCK */}
      <div className="pt-2.5 mt-2 border-t border-slate-100 space-y-1.5">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-sm font-light text-[#cc0c39]">-{discountPct}%</span>
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(activePriceINR, currency)}
          </span>
        </div>
        <div className="text-[11px] text-slate-500 flex items-center gap-1">
          <span>M.R.P.:</span>
          <span className="line-through">{formatPrice(activeMrpINR, currency)}</span>
        </div>

        {/* 7. PRIORITY DISPATCH & DELIVERY LINE */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="font-extrabold text-indigo-700 tracking-tight text-[11px] bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 flex items-center gap-0.5">
            <Zap className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
            Priority SLA
          </span>
          <span className="text-slate-600 text-[11px]">
            Express Dispatch
          </span>
        </div>

        {/* 8. STOCK STATUS WARNING */}
        {isOutOfStock ? (
          <div className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            <span>Currently Unavailable</span>
          </div>
        ) : isCriticalStock ? (
          <div className="text-[11px] font-semibold text-rose-600 flex items-center gap-1 animate-pulse">
            <AlertTriangle className="w-3 h-3" />
            <span>Only {availableStock} left in stock - order soon</span>
          </div>
        ) : (
          <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>In Stock ({availableStock} units)</span>
          </div>
        )}

        {/* 9. AMAZON YELLOW ADD TO CART BUTTON */}
        <div className="pt-2">
          <button
            id={`btn-add-cart-${product.id}`}
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className={`w-full py-1.5 px-3 rounded-full text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isOutOfStock
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-slate-950 border border-[#fcd200]'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
