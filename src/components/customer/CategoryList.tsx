import React from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCategory } from '../../types';
import {
  Shirt,
  Tv,
  Coffee,
  Sparkles,
  Dumbbell,
  ShoppingBag,
  Watch,
  Footprints,
  BookOpen,
  Keyboard,
  ArrowRight,
  Layers,
} from 'lucide-react';

interface CategoryCardItem {
  category: ProductCategory;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  bgGradient: string;
  badgeColor: string;
}

const CATEGORIES_DATA: CategoryCardItem[] = [
  {
    category: 'Electronics',
    icon: Tv,
    description: 'Audiophile headphones, OLED curved monitors, smartwatches',
    bgGradient: 'from-blue-500/10 to-indigo-500/10 border-blue-200/80',
    badgeColor: 'text-blue-700 bg-blue-100/70',
  },
  {
    category: 'Computer Accessories',
    icon: Keyboard,
    description: 'Custom mechanical keyboards, vertical mice, 4K webcams',
    bgGradient: 'from-purple-500/10 to-blue-500/10 border-purple-200/80',
    badgeColor: 'text-purple-700 bg-purple-100/70',
  },
  {
    category: 'Fashion',
    icon: Shirt,
    description: 'Technical waterproof coats, Normandy linen shirts, raw denim',
    bgGradient: 'from-pink-500/10 to-rose-500/10 border-pink-200/80',
    badgeColor: 'text-pink-700 bg-pink-100/70',
  },
  {
    category: 'Footwear',
    icon: Footprints,
    description: 'Carbon-plated racing shoes, Goodyear-welted Chelsea boots',
    bgGradient: 'from-amber-500/10 to-orange-500/10 border-amber-200/80',
    badgeColor: 'text-amber-700 bg-amber-100/70',
  },
  {
    category: 'Home & Kitchen',
    icon: Coffee,
    description: 'PID espresso machines, convection air fryers, LiDAR vacuums',
    bgGradient: 'from-emerald-500/10 to-teal-500/10 border-emerald-200/80',
    badgeColor: 'text-emerald-700 bg-emerald-100/70',
  },
  {
    category: 'Beauty',
    icon: Sparkles,
    description: '15% Vitamin C serum, ceramide barrier creams, ionic dryers',
    bgGradient: 'from-fuchsia-500/10 to-purple-500/10 border-fuchsia-200/80',
    badgeColor: 'text-fuchsia-700 bg-fuchsia-100/70',
  },
  {
    category: 'Sports',
    icon: Dumbbell,
    description: 'Quick-dial dumbbells, rubber yoga mats, insulated flasks',
    bgGradient: 'from-cyan-500/10 to-blue-500/10 border-cyan-200/80',
    badgeColor: 'text-cyan-700 bg-cyan-100/70',
  },
  {
    category: 'Grocery',
    icon: ShoppingBag,
    description: 'Single-origin Ethiopian coffee, Greek olive oil, Uji matcha',
    bgGradient: 'from-lime-500/10 to-emerald-500/10 border-lime-200/80',
    badgeColor: 'text-lime-800 bg-lime-100/70',
  },
  {
    category: 'Accessories',
    icon: Watch,
    description: 'RFID titanium wallets, polarized sunglasses, Cordura duffles',
    bgGradient: 'from-slate-500/10 to-zinc-500/10 border-slate-300/80',
    badgeColor: 'text-slate-800 bg-slate-200/70',
  },
  {
    category: 'Books',
    icon: BookOpen,
    description: 'System design handbooks, clean code guides, startup strategy',
    bgGradient: 'from-orange-500/10 to-amber-500/10 border-orange-200/80',
    badgeColor: 'text-orange-800 bg-orange-100/70',
  },
];

export const CategoryList: React.FC = () => {
  const { products, setSelectedCategory, setActiveTab, selectedCategory } = useApp();

  const handleSelect = (category: ProductCategory) => {
    setSelectedCategory(category);
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4" />
              <span>Multi-Zone Department Catalog</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Explore inventory across all 10 specialized categories with live warehouse stock tracking.
            </p>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('All');
              setActiveTab('products');
            }}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CATEGORIES_DATA.map((item) => {
            const count = products.filter((p) => p.category === item.category).length;
            const modelCount = products
              .filter((p) => p.category === item.category)
              .reduce((acc, p) => acc + (p.variants?.length || 1), 0);
            const isCurrentSelected = selectedCategory === item.category;
            const Icon = item.icon;

            return (
              <button
                key={item.category}
                id={`cat-card-${item.category.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => handleSelect(item.category)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 group relative flex flex-col justify-between hover:shadow-md cursor-pointer ${
                  isCurrentSelected
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                    : `bg-gradient-to-br ${item.bgGradient} hover:border-slate-300 hover:bg-white`
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center text-slate-800 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                      {count} items • {modelCount} models
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                    {item.category}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-200/50 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-blue-600">
                  <span>Browse Category</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
