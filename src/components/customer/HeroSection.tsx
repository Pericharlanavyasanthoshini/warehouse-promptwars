import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../utils/currency';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Flame,
  Clock,
  Zap,
  ArrowRight,
  ShieldCheck,
  Package,
  TrendingUp,
} from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 1,
    title: 'Deals Under ₹500 Mega Catalog',
    subtitle: 'Over 500+ designs, models & SKU variations across tech, fashion, & home essentials.',
    tag: 'INTELLIGENT FULFILLMENT READY',
    badge: 'Up to 70% Off',
    bgGradient: 'from-amber-600/90 via-orange-600/80 to-slate-900',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&q=80',
    ctaText: 'Shop Under ₹500 Deals',
    category: 'All',
  },
  {
    id: 2,
    title: 'SmartWarehouse High-Speed Tech & Essentials',
    subtitle: 'Braided cables, multi-length models, and durable industrial-grade everyday electronics.',
    tag: 'VERIFIED WAREHOUSE QC',
    badge: 'Starting at ₹199',
    bgGradient: 'from-slate-900 via-blue-900/80 to-indigo-950',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1400&q=80',
    ctaText: 'Explore Tech & Audio',
    category: 'Electronics',
  },
  {
    id: 3,
    title: 'Wardrobe Refresh & Performance Apparel',
    subtitle: '500+ color & fit combinations with immediate warehouse bin allocation.',
    tag: 'SAME-DAY DISPATCH READY',
    badge: 'Under ₹499',
    bgGradient: 'from-purple-900/90 via-rose-900/80 to-slate-950',
    image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=1400&q=80',
    ctaText: 'Explore Fashion Range',
    category: 'Fashion',
  },
];

export const HeroSection: React.FC = () => {
  const {
    setActiveTab,
    setSelectedCategory,
    products,
    currency,
    setSelectedProductDetail,
    runInteractiveDemoScenario,
  } = useApp();

  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto advance hero carousel every 6s
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  // Budget under 500 products
  const under500Products = products.filter((p) => p.priceINR <= 500).slice(0, 4);
  const electronicsPicks = products.filter((p) => p.category === 'Electronics' || p.category === 'Computer Accessories').slice(0, 4);
  const homeFashionPicks = products.filter((p) => p.category === 'Home & Kitchen' || p.category === 'Fashion').slice(0, 4);
  const lightningDeals = products.filter((p) => p.isBestSeller || p.dealBadge).slice(0, 6);

  return (
    <div className="relative bg-[#e3e6e6] pb-10">
      {/* 1. AMAZON ROTATING HERO BANNER */}
      <div className="relative h-[280px] sm:h-[380px] md:h-[480px] w-full overflow-hidden">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Slide Background Image */}
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />

            {/* Gradient Overlays */}
            <div
              className={`absolute inset-0 bg-gradient-to-r ${slide.bgGradient} opacity-75 mix-blend-multiply`}
            />
            {/* Amazon Iconic Bottom Fade Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#e3e6e6] via-[#e3e6e6]/20 to-transparent pointer-events-none" />

            {/* Banner Text Content */}
            <div className="absolute inset-0 max-w-[1500px] mx-auto px-4 sm:px-8 flex flex-col justify-center max-w-2xl text-white space-y-3 z-20 pb-16">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-xs font-bold w-fit">
                <span className="w-2 h-2 rounded-full bg-[#febd69] animate-ping" />
                <span className="text-[#febd69]">{slide.tag}</span>
                <span>• {slide.badge}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight drop-shadow-md">
                {slide.title}
              </h1>

              <p className="text-xs sm:text-base text-slate-200 line-clamp-2 max-w-lg drop-shadow">
                {slide.subtitle}
              </p>

              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={() => {
                    setSelectedCategory(slide.category as any);
                    setActiveTab('products');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer border border-[#fcd200]"
                >
                  <span>{slide.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Carousel Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-2 top-1/3 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-r-lg bg-black/30 hover:bg-black/60 text-white transition-all cursor-pointer backdrop-blur-xs"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-2 top-1/3 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-l-lg bg-black/30 hover:bg-black/60 text-white transition-all cursor-pointer backdrop-blur-xs"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>
      </div>

      {/* 2. AMAZON 4-QUAD BENTO OVERLAP GRID */}
      <div className="max-w-[1500px] mx-auto px-4 -mt-20 sm:-mt-36 md:-mt-48 relative z-30">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Top Deals Under ₹500 */}
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-base sm:text-lg text-slate-900">
                  Deals Under ₹500
                </h3>
                <span className="text-[10px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">
                  UP TO 70% OFF
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {under500Products.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProductDetail(p)}
                    className="group cursor-pointer flex flex-col items-start"
                  >
                    <div className="aspect-square w-full bg-slate-50 rounded overflow-hidden p-1.5 flex items-center justify-center border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[11px] text-slate-700 line-clamp-1 font-medium mt-1 group-hover:text-amber-700">
                      {p.name.split(' ').slice(0, 3).join(' ')}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {formatPrice(p.priceINR, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setActiveTab('products');
              }}
              className="mt-4 text-xs text-[#007185] hover:text-[#c7511f] font-medium text-left hover:underline"
            >
              See all Under ₹500 deals
            </button>
          </div>

          {/* Card 2: SmartWarehouse Tech & Cables */}
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-3">
                SmartStock Pro & Tech
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {electronicsPicks.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProductDetail(p)}
                    className="group cursor-pointer flex flex-col items-start"
                  >
                    <div className="aspect-square w-full bg-slate-50 rounded overflow-hidden p-1.5 flex items-center justify-center border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[11px] text-slate-700 line-clamp-1 font-medium mt-1 group-hover:text-amber-700">
                      {p.name.split(' ').slice(0, 3).join(' ')}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {formatPrice(p.priceINR, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedCategory('Electronics');
                setActiveTab('products');
              }}
              className="mt-4 text-xs text-[#007185] hover:text-[#c7511f] font-medium text-left hover:underline"
            >
              Explore electronics & gadgets
            </button>
          </div>

          {/* Card 3: Home & Kitchen & Apparel */}
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-3">
                Home, Kitchen & Fashion
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {homeFashionPicks.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProductDetail(p)}
                    className="group cursor-pointer flex flex-col items-start"
                  >
                    <div className="aspect-square w-full bg-slate-50 rounded overflow-hidden p-1.5 flex items-center justify-center border border-slate-100 group-hover:border-amber-400 transition-colors">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[11px] text-slate-700 line-clamp-1 font-medium mt-1 group-hover:text-amber-700">
                      {p.name.split(' ').slice(0, 3).join(' ')}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {formatPrice(p.priceINR, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedCategory('Home & Kitchen');
                setActiveTab('products');
              }}
              className="mt-4 text-xs text-[#007185] hover:text-[#c7511f] font-medium text-left hover:underline"
            >
              Shop home & lifestyle
            </button>
          </div>

          {/* Card 4: Live Warehouse Brain & Quick Sim */}
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Autonomous Fulfillment
                </span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2">
                Smart Operations Hub
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                Every purchase runs through real-time warehouse wave picking, quality control, and SLA prioritization.
              </p>

              <div className="p-2.5 rounded bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span>Inventory Reserved:</span>
                  <span className="font-bold text-slate-900">100% Real-Time</span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>QC Inspection:</span>
                  <span className="font-bold text-emerald-700">Passed</span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>Delivery Queue:</span>
                  <span className="font-bold text-indigo-700">Priority SLA Express</span>
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <button
                onClick={() => setActiveTab('warehouse')}
                className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
              >
                <Package className="w-4 h-4" />
                <span>Open Warehouse Command</span>
              </button>

              <button
                onClick={runInteractiveDemoScenario}
                className="w-full py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Simulate Order Surge</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3. TODAY'S LIGHTNING DEALS HORIZONTAL STRIP */}
        <div className="bg-white p-4 sm:p-5 rounded shadow-sm border border-slate-200 mt-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-600" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Today's Lightning Deals
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-700 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" />
                Ends in 04h 28m
              </span>
            </div>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setActiveTab('products');
              }}
              className="text-xs text-[#007185] hover:text-[#c7511f] font-medium hover:underline cursor-pointer"
            >
              See all lightning deals
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {lightningDeals.map((p) => {
              const mrp = p.originalMrpINR || Math.round(p.priceINR * 1.5);
              const discount = Math.round(((mrp - p.priceINR) / mrp) * 100);
              const claimPct = Math.min(95, Math.max(45, (p.id.charCodeAt(p.id.length - 1) * 7) % 100));

              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProductDetail(p)}
                  className="p-2 rounded border border-slate-100 hover:border-amber-400 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-square w-full bg-slate-50 rounded p-2 flex items-center justify-center relative mb-2">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-1 left-1 bg-[#cc0c39] text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                        {discount}% OFF
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900">
                      {formatPrice(p.priceINR, currency)}
                    </div>
                    <div className="text-[10px] text-slate-400 line-through">
                      {formatPrice(mrp, currency)}
                    </div>
                    <p className="text-[11px] text-slate-700 line-clamp-1 mt-0.5 group-hover:text-amber-700">
                      {p.name}
                    </p>
                  </div>

                  {/* Claimed progress bar */}
                  <div className="mt-2 space-y-0.5">
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full"
                        style={{ width: `${claimPct}%` }}
                      />
                    </div>
                    <div className="text-[9px] text-slate-500 font-medium">
                      {claimPct}% Claimed
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
