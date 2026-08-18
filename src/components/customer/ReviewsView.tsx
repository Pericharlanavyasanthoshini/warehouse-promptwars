import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Star, CheckCircle2, MessageSquare, ThumbsUp, ShieldCheck, Filter } from 'lucide-react';

export const ReviewsView: React.FC = () => {
  const { reviews, products, setSelectedProductDetail } = useApp();
  const [filterRating, setFilterRating] = useState<number>(0);

  const filteredReviews = filterRating === 0 ? reviews : reviews.filter((r) => r.rating === filterRating);

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / totalReviews).toFixed(1)
    : '4.8';

  const positiveCount = reviews.filter((r) => r.sentiment === 'positive' || r.rating >= 4).length;
  const positivePct = totalReviews > 0 ? Math.round((positiveCount / totalReviews) * 100) : 92;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
            <MessageSquare className="w-4 h-4" />
            <span>Voice of the Customer</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Customer Reviews & Quality Sentiment
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real customer feedback linked directly to autonomous order fulfillment and packaging condition.
          </p>
        </div>

        {/* Rating Overview Card */}
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-center">
            <div className="text-3xl font-black text-slate-950">{avgRating}</div>
            <div className="flex items-center text-amber-400 justify-center mt-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">{totalReviews} ratings</div>
          </div>

          <div className="h-10 w-px bg-slate-200" />

          <div className="text-xs space-y-1">
            <div className="font-bold text-emerald-700">{positivePct}% Positive Sentiment</div>
            <div className="text-[11px] text-slate-500">100% Verified Deliveries</div>
          </div>
        </div>
      </div>

      {/* Review Intelligence Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200/80">
          <div className="text-xs font-bold text-blue-900 mb-1">Pristine Unboxing Quality</div>
          <p className="text-xs text-blue-800 leading-relaxed">
            Over 96% of reviewers noted zero transit damage thanks to 5-point QC bubble seal inspections.
          </p>
        </div>

        <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80">
          <div className="text-xs font-bold text-emerald-900 mb-1">Express SLA Compliance</div>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Priority-routed orders achieved an average fulfillment transit of less than 24 hours.
          </p>
        </div>

        <div className="p-4 bg-purple-50/70 rounded-2xl border border-purple-200/80">
          <div className="text-xs font-bold text-purple-900 mb-1">Authentic SKU Guarantee</div>
          <p className="text-xs text-purple-800 leading-relaxed">
            Optical barcode validation ensured 0% wrong-item dispatch across all 4 warehouse hubs.
          </p>
        </div>
      </div>

      {/* Filter by Stars */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-700">Filter by Rating:</span>
        <div className="flex flex-wrap gap-1.5">
          {[0, 5, 4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => setFilterRating(r)}
              className={`px-3 py-1 text-xs rounded-xl font-medium transition-colors cursor-pointer ${
                filterRating === r
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {r === 0 ? 'All Ratings' : `${r} ★`}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReviews.map((rev) => {
          const prod = products.find((p) => p.id === rev.productId);

          return (
            <div
              key={rev.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= rev.rating ? 'fill-amber-400' : 'fill-slate-200 text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400">{rev.date}</span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{rev.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-800">{rev.userName}</div>
                  {rev.verifiedPurchase && (
                    <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified Purchaser</span>
                    </div>
                  )}
                </div>

                {prod && (
                  <button
                    onClick={() => setSelectedProductDetail(prod)}
                    className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold truncate max-w-[160px] text-right"
                    title={prod.name}
                  >
                    {prod.name}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
