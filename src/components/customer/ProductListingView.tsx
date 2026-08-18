import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from './ProductCard';
import { ProductCategory } from '../../types';
import {
  Search,
  Filter,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  Layers,
  Sparkles,
  Star,
  Flame,
  Check,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Tag,
  Palette,
  CheckCircle2,
} from 'lucide-react';

const ALL_CATEGORIES: Array<ProductCategory | 'All'> = [
  'All',
  'Electronics',
  'Computer Accessories',
  'Fashion',
  'Footwear',
  'Home & Kitchen',
  'Beauty',
  'Sports',
  'Grocery',
  'Accessories',
  'Books',
];

export const ProductListingView: React.FC = () => {
  const {
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    currency,
  } = useApp();

  const [sortOption, setSortOption] = useState<string>('featured');
  const [minRating, setMinRating] = useState<number>(0);
  const [priceRange, setPriceRange] = useState<'all' | 'under500' | '500to2000' | 'above2000'>('all');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyPrime, setOnlyPrime] = useState<boolean>(false);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedDesignPattern, setSelectedDesignPattern] = useState<string>('all');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('all');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(24);

  // Reset page to 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, priceRange, minRating, onlyInStock, onlyPrime, selectedBrand, selectedDesignPattern, warehouseFilter, sortOption, itemsPerPage]);

  // Extract unique brands for current category
  const brands = useMemo(() => {
    const relevantProducts = selectedCategory === 'All' 
      ? products 
      : products.filter(p => p.category === selectedCategory);
    return Array.from(new Set(relevantProducts.map((p) => p.brand))).filter(Boolean);
  }, [products, selectedCategory]);

  // Extract unique design patterns
  const designPatterns = useMemo(() => {
    const relevantProducts = selectedCategory === 'All' 
      ? products 
      : products.filter(p => p.category === selectedCategory);
    
    const patterns = new Set<string>();
    relevantProducts.forEach(p => {
      p.variants?.forEach(v => {
        if (v.designPattern) patterns.add(v.designPattern);
      });
    });
    return Array.from(patterns);
  }, [products, selectedCategory]);

  // Total models/designs count across current filter scope
  const totalModelsCount = useMemo(() => {
    return products.reduce((sum, p) => sum + (p.variants?.length || 1), 0);
  }, [products]);

  const currentCategoryModelsCount = useMemo(() => {
    const catProducts = selectedCategory === 'All' 
      ? products 
      : products.filter(p => p.category === selectedCategory);
    return catProducts.reduce((sum, p) => sum + (p.variants?.length || 1), 0);
  }, [products, selectedCategory]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category filter
        if (selectedCategory !== 'All' && p.category !== selectedCategory) {
          return false;
        }

        // Search query filter (name, brand, category, sku, variant tags, model numbers)
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchBrand = p.brand.toLowerCase().includes(q);
          const matchCat = p.category.toLowerCase().includes(q);
          const matchSku = p.sku.toLowerCase().includes(q);
          const matchVariants = p.variants?.some(
            (v) =>
              v.name.toLowerCase().includes(q) ||
              (v.modelNumber && v.modelNumber.toLowerCase().includes(q)) ||
              (v.designPattern && v.designPattern.toLowerCase().includes(q)) ||
              v.sku.toLowerCase().includes(q)
          );
          if (!matchName && !matchBrand && !matchCat && !matchSku && !matchVariants) {
            return false;
          }
        }

        // Design pattern filter
        if (selectedDesignPattern !== 'all') {
          const hasPattern = p.variants?.some(v => v.designPattern === selectedDesignPattern);
          if (!hasPattern) return false;
        }

        // Price range
        if (priceRange === 'under500' && p.priceINR > 500) return false;
        if (priceRange === '500to2000' && (p.priceINR <= 500 || p.priceINR > 2000)) return false;
        if (priceRange === 'above2000' && p.priceINR <= 2000) return false;

        // Rating
        if (p.rating < minRating) return false;

        // In Stock only
        if (onlyInStock && p.availableQuantity <= 0) return false;

        // Prime
        if (onlyPrime && !p.isPrime) return false;

        // Brand
        if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;

        // Warehouse
        if (warehouseFilter !== 'all' && !p.warehouseLocation.includes(warehouseFilter)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'price_asc') return a.priceINR - b.priceINR;
        if (sortOption === 'price_desc') return b.priceINR - a.priceINR;
        if (sortOption === 'rating') return b.rating - a.rating;
        if (sortOption === 'reviews') return b.reviewCount - a.reviewCount;
        // Default: featured / best seller
        if (a.isBestSeller && !b.isBestSeller) return -1;
        if (!a.isBestSeller && b.isBestSeller) return 1;
        return b.reviewCount - a.reviewCount;
      });
  }, [
    products,
    selectedCategory,
    searchQuery,
    priceRange,
    minRating,
    onlyInStock,
    onlyPrime,
    selectedBrand,
    selectedDesignPattern,
    warehouseFilter,
    sortOption,
  ]);

  // Paginated slices
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    if (itemsPerPage >= 999) return filteredProducts;
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const clearAllFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setPriceRange('all');
    setMinRating(0);
    setOnlyInStock(false);
    setOnlyPrime(false);
    setSelectedBrand('all');
    setSelectedDesignPattern('all');
    setWarehouseFilter('all');
    setSortOption('featured');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    searchQuery !== '' ||
    priceRange !== 'all' ||
    minRating > 0 ||
    onlyInStock ||
    onlyPrime ||
    selectedBrand !== 'all' ||
    selectedDesignPattern !== 'all' ||
    warehouseFilter !== 'all';

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#f7f8f8] min-h-screen py-4">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6">
        
        {/* TOP CATEGORY PILL NAVIGATION BAR */}
        <div className="bg-white border border-slate-200 rounded-lg p-2.5 mb-3 shadow-2xs overflow-x-auto no-scrollbar flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800 shrink-0 px-2 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-amber-600" />
            <span>Categories:</span>
          </span>
          {ALL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            const catCount = cat === 'All' 
              ? products.length 
              : products.filter(p => p.category === cat).length;
            const modelsInCat = cat === 'All'
              ? totalModelsCount
              : products.filter(p => p.category === cat).reduce((acc, p) => acc + (p.variants?.length || 1), 0);

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-amber-400 shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? 'bg-slate-800 text-amber-300' : 'bg-slate-200 text-slate-600'}`}>
                  {catCount} items ({modelsInCat} models)
                </span>
              </button>
            );
          })}
        </div>

        {/* Amazon Breadcrumb & Results Meta Header */}
        <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap text-slate-600">
            <span className="font-bold text-slate-900 text-sm">
              {filteredProducts.length} Items
            </span>
            <span className="text-slate-400">•</span>
            <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-600" />
              {currentCategoryModelsCount}+ Selectable Models & Designs
            </span>
            {searchQuery && (
              <span>
                for <strong className="text-amber-700">"{searchQuery}"</strong>
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-medium">
                in {selectedCategory}
              </span>
            )}
            {priceRange === 'under500' && (
              <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded font-bold">
                ⚡ Deals Under ₹500 Store
              </span>
            )}
            {selectedDesignPattern !== 'all' && (
              <span className="bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                <Palette className="w-3 h-3" />
                Pattern: {selectedDesignPattern}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
              className="lg:hidden flex items-center gap-1 px-3 py-1.5 rounded bg-slate-100 text-slate-800 font-semibold border border-slate-300 cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters {hasActiveFilters ? '(Active)' : ''}</span>
            </button>

            {/* Items per page selector */}
            <div className="hidden sm:flex items-center gap-1.5 text-slate-500 font-medium">
              <span>Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="bg-slate-100 border border-slate-300 text-slate-800 rounded px-2 py-1 text-xs font-semibold cursor-pointer"
              >
                <option value={24}>24 per page</option>
                <option value={48}>48 per page</option>
                <option value={96}>96 per page</option>
                <option value={9999}>Show All (500+)</option>
              </select>
            </div>

            {/* Amazon Sort By Dropdown */}
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-slate-500 font-medium hidden sm:inline">Sort by:</span>
              <div className="relative">
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-slate-100 border border-slate-300 text-slate-800 rounded px-2.5 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer pr-6 appearance-none shadow-2xs"
                >
                  <option value="featured">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Avg. Customer Review</option>
                  <option value="reviews">Most Popular / Reviews</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-500 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid: Left Amazon Filters & Right Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* LEFT SIDEBAR FILTERS (Amazon Styled) */}
          <div
            className={`lg:col-span-3 space-y-5 bg-white p-4 rounded-lg border border-slate-200 shadow-2xs text-xs text-slate-800 ${
              isMobileFilterOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Header with Clear All */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900">Filters</span>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-amber-700 hover:text-amber-900 font-medium hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Special Highlight: Under ₹500 Store Filter */}
            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-lg">
              <div className="font-bold text-amber-900 flex items-center gap-1.5 mb-1.5">
                <Flame className="w-4 h-4 text-amber-600" />
                <span>Budget & Deals Store</span>
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setPriceRange(priceRange === 'under500' ? 'all' : 'under500')}
                  className={`w-full text-left p-1.5 rounded flex items-center justify-between font-semibold cursor-pointer ${
                    priceRange === 'under500'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-amber-950 hover:bg-amber-100'
                  }`}
                >
                  <span>⚡ Deals Under ₹500 Store</span>
                  {priceRange === 'under500' && <Check className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Department / Category Filter */}
            <div>
              <div className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide flex items-center justify-between">
                <span>Department</span>
                <span className="text-[10px] text-slate-400">({products.length} items)</span>
              </div>
              <div className="space-y-1">
                {ALL_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  const count =
                    cat === 'All'
                      ? products.length
                      : products.filter((p) => p.category === cat).length;
                  const modelsCount = cat === 'All'
                    ? totalModelsCount
                    : products.filter((p) => p.category === cat).reduce((acc, p) => acc + (p.variants?.length || 1), 0);

                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-amber-50 font-bold text-amber-900'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {count} ({modelsCount} models)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Design Pattern / Model Variation Filter */}
            {designPatterns.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <div className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide flex items-center gap-1">
                  <Palette className="w-3 h-3 text-slate-500" />
                  <span>Design & Finish</span>
                </div>
                <div className="space-y-1 max-h-36 overflow-y-auto no-scrollbar">
                  <button
                    onClick={() => setSelectedDesignPattern('all')}
                    className={`w-full text-left px-2 py-0.5 rounded text-xs cursor-pointer ${
                      selectedDesignPattern === 'all' ? 'font-bold text-amber-900 bg-amber-50' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    All Designs & Finishes
                  </button>
                  {designPatterns.map((pat) => (
                    <button
                      key={pat}
                      onClick={() => setSelectedDesignPattern(selectedDesignPattern === pat ? 'all' : pat)}
                      className={`w-full text-left px-2 py-0.5 rounded text-xs truncate cursor-pointer ${
                        selectedDesignPattern === pat
                          ? 'bg-amber-50 font-bold text-amber-900'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {pat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price Filter */}
            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide">
                Price
              </div>
              <div className="space-y-1.5">
                {[
                  { id: 'all', label: 'All Prices' },
                  { id: 'under500', label: 'Under ₹500' },
                  { id: '500to2000', label: '₹500 - ₹2,000' },
                  { id: 'above2000', label: 'Over ₹2,000' },
                ].map((tier) => (
                  <label
                    key={tier.id}
                    className="flex items-center gap-2 cursor-pointer text-slate-700 hover:text-slate-900"
                  >
                    <input
                      type="radio"
                      name="priceTier"
                      checked={priceRange === tier.id}
                      onChange={() => setPriceRange(tier.id as any)}
                      className="text-amber-600 focus:ring-amber-500 rounded"
                    />
                    <span>{tier.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Prime & Stock Checkboxes */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="font-bold text-slate-900 mb-1 text-xs uppercase tracking-wide">
                Delivery & Availability
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={onlyPrime}
                  onChange={(e) => setOnlyPrime(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="flex items-center gap-1 font-bold text-[#00a8e1] italic">
                  ✓prime
                  <span className="text-slate-700 font-normal not-italic ml-1">Eligible</span>
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Exclude Out of Stock</span>
              </label>
            </div>

            {/* Customer Rating Filter */}
            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide">
                Customer Reviews
              </div>
              <div className="space-y-1">
                {[4, 3, 2, 1].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setMinRating(minRating === stars ? 0 : stars)}
                    className={`w-full text-left px-1.5 py-1 rounded flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer ${
                      minRating === stars ? 'bg-amber-50 font-bold text-amber-900' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px]">& Up</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Brand Filter */}
            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide">
                Brand ({brands.length})
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto no-scrollbar">
                <button
                  onClick={() => setSelectedBrand('all')}
                  className={`w-full text-left px-2 py-0.5 rounded text-xs cursor-pointer ${
                    selectedBrand === 'all' ? 'font-bold text-amber-900' : 'text-slate-600'
                  }`}
                >
                  All Brands
                </button>
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => setSelectedBrand(selectedBrand === b ? 'all' : b)}
                    className={`w-full text-left px-2 py-0.5 rounded text-xs truncate cursor-pointer ${
                      selectedBrand === b
                        ? 'bg-amber-50 font-bold text-amber-900'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Warehouse Hub Filter */}
            <div className="pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wide">
                Warehouse Hub
              </div>
              <select
                value={warehouseFilter}
                onChange={(e) => setWarehouseFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 cursor-pointer"
              >
                <option value="all">All Hubs (Multi-node)</option>
                <option value="WH-01">WH-01 Central Hub</option>
                <option value="WH-02">WH-02 North Facility</option>
                <option value="WH-03">WH-03 West Air Cargo</option>
              </select>
            </div>
          </div>

          {/* RIGHT PRODUCT GRID */}
          <div className="lg:col-span-9 space-y-4">
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-lg border border-slate-200 p-12 text-center space-y-3 shadow-2xs">
                <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  No matching items found
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try clearing some filters or searching for items like "cable", "t-shirt", "earbuds", "bottle", or "mouse".
                </p>
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-semibold rounded-full text-xs cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Amazon-Style Pagination Controls */}
                {totalPages > 1 && (
                  <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                    <div className="text-slate-600 font-medium">
                      Showing{' '}
                      <strong className="text-slate-900">
                        {(currentPage - 1) * itemsPerPage + 1} -{' '}
                        {Math.min(currentPage * itemsPerPage, filteredProducts.length)}
                      </strong>{' '}
                      of <strong className="text-slate-900">{filteredProducts.length}</strong> items ({currentCategoryModelsCount}+ selectable model designs)
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Previous Page */}
                      <button
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="px-3 py-1.5 border border-slate-300 rounded font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>

                      {/* Numeric page buttons */}
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
                          let pageNum = idx + 1;
                          if (totalPages > 5 && currentPage > 3) {
                            pageNum = currentPage - 3 + idx + 1;
                            if (pageNum > totalPages) pageNum = totalPages - (4 - idx);
                          }
                          if (pageNum <= 0 || pageNum > totalPages) return null;

                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`w-7 h-7 rounded text-xs font-semibold cursor-pointer ${
                                currentPage === pageNum
                                  ? 'bg-amber-500 text-slate-950 font-bold border border-amber-600 shadow-2xs'
                                  : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                        {totalPages > 5 && currentPage < totalPages - 2 && (
                          <span className="text-slate-400 px-1">...</span>
                        )}
                        {totalPages > 5 && currentPage < totalPages - 2 && (
                          <button
                            onClick={() => handlePageChange(totalPages)}
                            className="w-7 h-7 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            {totalPages}
                          </button>
                        )}
                      </div>

                      {/* Next Page */}
                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="px-3 py-1.5 border border-slate-300 rounded font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
