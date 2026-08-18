import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../utils/currency';
import { evaluateStockDecision } from '../../utils/decisionEngine';
import { ProductVariant } from '../../types';
import {
  X,
  Star,
  ShoppingCart,
  MapPin,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Plus,
  Minus,
  MessageSquare,
  Sparkles,
  Layers,
  Check,
  Truck,
  Box,
  RotateCcw,
  Palette,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProductDetail,
    setSelectedProductDetail,
    currency,
    addToCart,
    reviews,
    addReview,
    userProfile,
  } = useApp();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    selectedProductDetail?.variants && selectedProductDetail.variants.length > 0
      ? selectedProductDetail.variants[0]
      : undefined
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [isWritingReview, setIsWritingReview] = useState<boolean>(false);
  const [newRating, setNewRating] = useState<number>(5);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newComment, setNewComment] = useState<string>('');

  if (!selectedProductDetail) return null;

  const product = selectedProductDetail;
  const activeVariant = selectedVariant || (product.variants && product.variants.length > 0 ? product.variants[0] : undefined);
  const activeImage = selectedImage || activeVariant?.image || product.image;
  const effectivePriceINR = product.priceINR + (activeVariant?.priceAdjustmentINR || 0);
  const effectiveMrpINR = product.originalMrpINR || Math.round(effectivePriceINR * 1.6);
  const discountPct = Math.max(10, Math.round(((effectiveMrpINR - effectivePriceINR) / effectiveMrpINR) * 100));

  const availableStock = activeVariant ? activeVariant.availableQuantity : product.availableQuantity;
  const isOutOfStock = availableStock <= 0;

  // Evaluate intelligent stock decision for the selected quantity
  const decisionResult = evaluateStockDecision(
    { ...product, availableQuantity: availableStock, priceINR: effectivePriceINR },
    quantity
  );

  // Product reviews
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const positiveSentimentCount = productReviews.filter((r) => r.sentiment === 'positive' || r.rating >= 4).length;
  const positiveSentimentPct = productReviews.length > 0
    ? Math.round((positiveSentimentCount / productReviews.length) * 100)
    : 94;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const finalQty = Math.min(quantity, availableStock);
    addToCart(product, finalQty, activeVariant);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newComment.trim()) return;

    addReview({
      productId: product.id,
      userName: userProfile.name,
      userEmail: userProfile.email,
      rating: newRating,
      title: newTitle,
      comment: newComment,
      verifiedPurchase: true,
      sentiment: newRating >= 4 ? 'positive' : newRating === 3 ? 'neutral' : 'negative',
    });

    setIsWritingReview(false);
    setNewTitle('');
    setNewComment('');
  };

  const allImages = product.galleryImages && product.galleryImages.length > 0
    ? product.galleryImages
    : [product.image];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div
        id="product-detail-modal"
        className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 max-w-4xl w-full my-auto overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Top Close Button */}
        <button
          onClick={() => setSelectedProductDetail(null)}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors shadow-xs cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Scrollable Container */}
        <div className="max-h-[90vh] overflow-y-auto">
          {/* Main Grid: Image & Core Details */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8">
            {/* Left: Product Image & Gallery */}
            <div className="md:col-span-5 space-y-3">
              <div 
                onClick={() => setIsLightboxOpen(true)}
                className="relative aspect-square w-full rounded-2xl bg-slate-50 overflow-hidden border border-slate-200/80 shadow-xs flex items-center justify-center p-3 group cursor-zoom-in"
                title="Click to open full-screen high-res image view"
              >
                <img
                  src={activeImage}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';
                  }}
                />
                
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsLightboxOpen(true);
                  }}
                  className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all shadow-md flex items-center gap-1 text-xs font-semibold"
                  title="Expand Full Screen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open Zoom</span>
                </button>

                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-xs text-xs font-mono text-white">
                  SKU: {activeVariant?.sku || product.sku}
                </span>
                {product.isPrime && (
                  <span className="absolute top-3 left-3 bg-indigo-600 text-white text-[11px] font-bold px-2 py-0.5 rounded shadow-xs flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
                    Priority SLA
                  </span>
                )}
              </div>

              {/* Gallery Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                  {allImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`w-14 h-14 rounded-xl border-2 overflow-hidden shrink-0 transition-all p-1 bg-slate-50 cursor-pointer ${
                        activeImage === imgUrl ? 'border-amber-600 scale-105 shadow-xs' : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img 
                        src={imgUrl} 
                        alt="" 
                        className="w-full h-full object-contain" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Warehouse & Quality Spec Badges */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider">Warehouse Hub</div>
                  <div className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">{product.warehouseLocation}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Aisle: {product.zone}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider">Quality Grade</div>
                  <div className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{product.qualityStatus}</span>
                  </div>
                  <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">100% Inspected</div>
                </div>
              </div>
            </div>

            {/* Right: Title, Price, Model/Design Variants, Stock Decision, Cart Actions */}
            <div className="md:col-span-7 space-y-4 flex flex-col justify-between">
              <div>
                {/* Brand & Category */}
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 font-bold text-xs">
                    {product.brand}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-medium text-slate-500">{product.category}</span>
                  {product.isBestSeller && (
                    <span className="bg-[#e67a00] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                      #1 Best Seller
                    </span>
                  )}
                </div>

                {/* Product Name */}
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight leading-snug">
                  {product.name}
                </h2>

                {/* Rating */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(product.rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-200 text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-900">{product.rating}</span>
                  <span className="text-xs text-slate-500">({product.reviewCount} customer reviews)</span>
                  {product.boughtInPastMonth && (
                    <span className="text-xs text-slate-500">• {product.boughtInPastMonth}</span>
                  )}
                </div>

                {/* Price & Deal */}
                <div className="mt-3 pb-3 border-b border-slate-100 flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl font-black text-slate-950">
                    {formatPrice(effectivePriceINR, currency)}
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    M.R.P.: {formatPrice(effectiveMrpINR, currency)}
                  </span>
                  <span className="text-xs text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-md">
                    {discountPct}% OFF
                  </span>
                </div>

                {/* ---------------------------------------------------- */}
                {/* SELECTABLE MODELS & DESIGN VARIATIONS (Amazon Swatch Bar) */}
                {/* ---------------------------------------------------- */}
                {product.variants && product.variants.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 flex items-center gap-1">
                        <Palette className="w-3.5 h-3.5 text-amber-600" />
                        <span>Select Model / Design:</span>
                        <strong className="text-amber-800 ml-1">
                          {activeVariant?.name || 'Default'}
                        </strong>
                      </span>
                      {activeVariant?.modelNumber && (
                        <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {activeVariant.modelNumber}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {product.variants.map((v) => {
                        const isSelected = (activeVariant?.id || product.variants![0].id) === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSelectedVariant(v);
                              if (v.image) setSelectedImage(v.image);
                            }}
                            className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-500'
                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <img
                              src={v.image}
                              alt={v.name}
                              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0 flex-1 text-left">
                              <div className="text-[11px] font-bold text-slate-900 truncate">
                                {v.colorName || v.name}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {v.designPattern || 'Standard'}
                              </div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Description */}
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3">
                  {product.description}
                </p>

                {/* Specifications & Features */}
                {product.specs && Object.keys(product.specs).length > 0 && (
                  <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="font-bold text-slate-900 mb-1.5 text-[11px] uppercase tracking-wider">
                      Technical Specifications
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {Object.entries(product.specs).map(([key, val]) => (
                        <div key={key} className="flex justify-between border-b border-slate-200/50 py-0.5 text-[11px]">
                          <span className="text-slate-500">{key}:</span>
                          <span className="font-semibold text-slate-800 truncate ml-1">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Intelligent Stock Decision Engine */}
                <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Stock Decision Engine</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-700">
                      Available Stock: <strong className="text-slate-950 font-bold">{availableStock} units</strong>
                    </span>
                  </div>

                  {/* Quantity Counter */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-600">Quantity:</span>
                    <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick quantity presets */}
                    <div className="flex items-center gap-1">
                      {[1, 2, 5].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setQuantity(q)}
                          className={`px-2 py-0.5 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                            quantity === q
                              ? 'bg-slate-900 text-amber-400 font-bold'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Decision Callout Card */}
                  <div
                    className={`p-2.5 rounded-xl border text-xs leading-relaxed transition-all ${
                      decisionResult.badgeColor === 'green'
                        ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                        : decisionResult.badgeColor === 'yellow'
                        ? 'bg-amber-50/90 border-amber-200 text-amber-950'
                        : decisionResult.badgeColor === 'orange'
                        ? 'bg-orange-50/90 border-orange-200 text-orange-950'
                        : 'bg-rose-50/90 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs mb-0.5">
                      {decisionResult.badgeColor === 'green' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {decisionResult.badgeColor === 'yellow' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                      {decisionResult.badgeColor === 'orange' && <AlertTriangle className="w-3.5 h-3.5 text-orange-600" />}
                      {decisionResult.badgeColor === 'red' && <XCircle className="w-3.5 h-3.5 text-rose-600" />}
                      <span>{decisionResult.title}</span>
                    </div>
                    <p className="font-medium text-[11px]">{decisionResult.message}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Add to Cart */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  id="modal-add-to-cart-btn"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`w-full sm:flex-1 py-3 px-6 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isOutOfStock
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 shadow-amber-500/20 active:scale-98'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>
                    {isOutOfStock
                      ? 'Out of Stock'
                      : `Add ${quantity} to Cart • ${formatPrice(effectivePriceINR * quantity, currency)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Section: Customer Reviews & Sentiment Intelligence */}
          <div className="border-t border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Customer Reviews & Ratings
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified customer feedback directly connected to warehouse fulfillment accuracy.
                </p>
              </div>

              <button
                onClick={() => setIsWritingReview(!isWritingReview)}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-semibold shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
              >
                {isWritingReview ? 'Cancel Review' : '★ Write a Review'}
              </button>
            </div>

            {/* Review Intelligence Sentiment Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs mb-6 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-slate-800">Customer Sentiment</span>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden flex">
                    <div style={{ width: `${positiveSentimentPct}%` }} className="bg-emerald-500" />
                    <div style={{ width: '4%' }} className="bg-amber-400" />
                    <div style={{ width: '2%' }} className="bg-rose-400" />
                  </div>
                  <span className="font-bold text-emerald-700">{positiveSentimentPct}% Positive</span>
                </div>
              </div>

              <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-3">
                <span className="font-bold text-slate-800">Top Verified Highlights</span>
                <div className="flex flex-wrap gap-1">
                  {['Pristine Packaging', 'Fast Dispatch', 'Exact Model'].map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium">
                      ✓ {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-3">
                <span className="font-bold text-slate-800">Quality Inspection</span>
                <div className="text-[11px] text-slate-500">
                  <strong className="text-emerald-700 font-semibold">100% QC Pass Rate</strong> at {product.warehouseLocation}.
                </div>
              </div>
            </div>

            {/* Write Review Form */}
            {isWritingReview && (
              <form onSubmit={handleSubmitReview} className="bg-white p-5 rounded-2xl border border-amber-300 shadow-sm mb-6 space-y-4">
                <h4 className="text-sm font-bold text-slate-900">Write a Verified Customer Review</h4>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setNewRating(s)}
                        className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star className={`w-5 h-5 ${s <= newRating ? 'fill-amber-400' : 'fill-slate-200 text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Review Headline</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Exceeded expectations, incredible warehouse packaging!"
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Review Details</label>
                  <textarea
                    required
                    rows={3}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your experience regarding item condition, delivery speed, and durability..."
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsWritingReview(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-3">
              {productReviews.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">
                  No written reviews yet. Be the first to review this design after placing an order!
                </div>
              ) : (
                productReviews.map((rev) => (
                  <div key={rev.id} className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating ? 'fill-amber-400' : 'fill-slate-200 text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-slate-900">{rev.title}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">{rev.date}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>

                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">{rev.userName}</span>
                      {rev.verifiedPurchase && (
                        <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Full-Screen Image Lightbox Viewer */}
        {isLightboxOpen && (
          <div className="fixed inset-0 z-60 bg-black/95 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-fadeIn">
            {/* Lightbox Top Controls */}
            <div className="w-full max-w-6xl flex items-center justify-between text-white py-2">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-xs font-mono font-bold text-amber-400">
                  {product.sku}
                </span>
                <span className="text-sm font-semibold truncate max-w-md">{product.name}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  className="p-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                  title="Close Full Screen"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Main Center Image with Prev / Next */}
            <div className="relative flex-1 w-full max-w-5xl flex items-center justify-center p-4">
              {allImages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const currentIndex = allImages.indexOf(activeImage);
                    const prevIndex = (currentIndex - 1 + allImages.length) % allImages.length;
                    setSelectedImage(allImages[prevIndex]);
                  }}
                  className="absolute left-2 sm:left-4 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white transition-all shadow-lg cursor-pointer z-10"
                  title="Previous Image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <img
                src={activeImage}
                alt={product.name}
                className="max-h-[75vh] max-w-full object-contain rounded-2xl shadow-2xl transition-transform"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';
                }}
              />

              {allImages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const currentIndex = allImages.indexOf(activeImage);
                    const nextIndex = (currentIndex + 1) % allImages.length;
                    setSelectedImage(allImages[nextIndex]);
                  }}
                  className="absolute right-2 sm:right-4 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white transition-all shadow-lg cursor-pointer z-10"
                  title="Next Image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Lightbox Thumbnails Strip */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto max-w-2xl py-2 px-4 bg-slate-900/90 rounded-2xl border border-slate-800">
                {allImages.map((thumbUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(thumbUrl)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all p-1 bg-black shrink-0 cursor-pointer ${
                      activeImage === thumbUrl ? 'border-amber-400 scale-105' : 'border-slate-700 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={thumbUrl}
                      alt=""
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
