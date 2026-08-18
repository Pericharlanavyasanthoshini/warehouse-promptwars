import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { CURRENCIES } from '../../utils/currency';
import { CurrencyCode, ProductCategory } from '../../types';
import { SUPPORTED_LANGUAGES } from '../../utils/translations';
import {
  Search,
  ShoppingCart,
  MapPin,
  Menu,
  X,
  ChevronDown,
  Package,
  Sparkles,
  Box,
  Flame,
  Languages,
  Mic,
  Activity,
  Check,
} from 'lucide-react';

const CATEGORIES_FOR_SEARCH: Array<ProductCategory | 'All' | 'Under 500'> = [
  'All',
  'Under 500',
  'Electronics',
  'Computer Accessories',
  'Home & Kitchen',
  'Fashion',
  'Beauty',
  'Sports',
  'Footwear',
  'Accessories',
  'Books',
  'Grocery',
];

export const Header: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    setIsVoiceAssistantOpen,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    currency,
    setCurrency,
    cartCount,
    setIsCartOpen,
    searchQuery,
    setSearchQuery,
    userProfile,
    runInteractiveDemoScenario,
    orders,
  } = useApp();

  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isAllDrawerOpen, setIsAllDrawerOpen] = useState(false);
  const [searchCat, setSearchCat] = useState<string>('All');

  const currencyRef = useRef<HTMLDivElement>(null);
  const languageRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(event.target as Node)) {
        setIsCurrencyDropdownOpen(false);
      }
      if (languageRef.current && !languageRef.current.contains(event.target as Node)) {
        setIsLanguageDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCat === 'Under 500') {
      setSelectedCategory('All');
    } else if (searchCat !== 'All') {
      setSelectedCategory(searchCat as ProductCategory);
    }
    setActiveTab('products');
  };

  const handleNavClick = (tabId: string, cat?: ProductCategory | 'All') => {
    if (cat !== undefined) {
      setSelectedCategory(cat);
    }
    setActiveTab(tabId);
    setIsAllDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0f172a] text-white shadow-xl select-none border-b border-slate-800/80">
        {/* TOP LEVEL: Main Navigation Bar */}
        <div className="max-w-[1680px] mx-auto px-2 sm:px-4 py-2 flex items-center justify-between gap-2 lg:gap-4">
          {/* 1. Smart Warehouse Operations & Order Fulfillment System Brand Logo */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-800/80 hover:ring-1 hover:ring-slate-700 cursor-pointer shrink-0 group transition-all"
            title={t('appName', 'Smart Warehouse Operations & Order Fulfillment System')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-blue-600 to-amber-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Box className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div className="flex flex-col items-start leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-black tracking-tight text-white uppercase">
                  {t('appShortName', 'Smart Warehouse')}
                </span>
                <span className="hidden xl:inline-block px-1.5 py-0.5 rounded text-[9px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 tracking-wider">
                  {t('liveSystem', 'LIVE SYSTEM')}
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 mt-0.5">
                {t('appTagline', 'Operations & Order Fulfillment')}
              </span>
            </div>
          </div>

          {/* 2. Warehouse Node Pin / Deliver To */}
          <div
            onClick={() => handleNavClick('profile')}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-800/80 hover:ring-1 hover:ring-slate-700 cursor-pointer shrink-0 text-left transition-all"
          >
            <div className="p-1 rounded-md bg-slate-800 text-amber-400">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] text-slate-400">{t('deliverTo', 'Fulfill to')} {userProfile.name.split(' ')[0]}</span>
              <span className="text-xs font-bold text-slate-200 truncate max-w-[120px]">
                {userProfile.city} {userProfile.pinCode}
              </span>
            </div>
          </div>

          {/* 3. Search Bar with Category Select & Search Button */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 flex items-center h-10 max-w-3xl rounded-lg bg-white overflow-hidden shadow-inner focus-within:ring-2 focus-within:ring-amber-400 border border-slate-700"
          >
            {/* Category Dropdown */}
            <div className="relative shrink-0 h-full bg-slate-100 border-r border-slate-300">
              <select
                value={searchCat}
                onChange={(e) => setSearchCat(e.target.value)}
                className="h-full px-2.5 text-xs text-slate-800 bg-transparent font-semibold focus:outline-none cursor-pointer pr-6 appearance-none"
              >
                {CATEGORIES_FOR_SEARCH.map((c) => (
                  <option key={c} value={c} className="text-slate-900 bg-white">
                    {c === 'Under 500' ? '⚡ ' + t('dealsUnder500', 'Under ₹500') : c === 'All' ? t('allCategories', 'All') : c}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-slate-600 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Search Input */}
            <input
              type="text"
              id="warehouse-main-search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'products') {
                  setActiveTab('products');
                }
              }}
              placeholder={t('searchPlaceholder', 'Search 700+ catalog items, SKUs, warehouse bins, brands, models...')}
              className="flex-1 h-full px-3 text-sm text-slate-900 bg-white focus:outline-none placeholder:text-slate-400 font-medium"
            />

            {/* Clear Button if active search */}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-2 text-xs text-slate-400 hover:text-slate-700 h-full cursor-pointer"
              >
                ✕
              </button>
            )}

            {/* Action Button */}
            <button
              type="submit"
              className="h-full px-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 flex items-center justify-center cursor-pointer transition-all font-bold"
              title={t('searchButton', 'Search')}
            >
              <Search className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            </button>
          </form>

          {/* 4. AI Voice Assistant Trigger */}
          <button
            onClick={() => setIsVoiceAssistantOpen(true)}
            id="header-voice-assistant-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition-all shadow-xs cursor-pointer group"
            title={t('voiceAssistant', 'AI Voice Assistant')}
          >
            <div className="relative flex items-center justify-center w-5 h-5 rounded-full bg-amber-400 text-slate-950 group-hover:scale-110 transition-transform">
              <Mic className="w-3 h-3 text-slate-950 stroke-[2.5]" />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            </div>
            <span className="hidden sm:inline">{t('voiceAssistant', 'AI Voice')}</span>
          </button>

          {/* 5. Language Selector with Flags */}
          <div className="relative" ref={languageRef}>
            <button
              id="header-language-select-btn"
              onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 cursor-pointer transition-all"
              title="Change Website Language"
            >
              <span className="text-sm leading-none">{currentLangObj.flag}</span>
              <span className="text-xs font-bold text-slate-200">
                {currentLangObj.name}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isLanguageDropdownOpen && (
              <div className="absolute right-0 mt-1 w-56 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 py-2 z-50 animate-in fade-in text-slate-100 backdrop-blur-xl max-h-80 overflow-y-auto">
                <div className="px-3 py-1 text-[10px] font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
                  <span>Select Language</span>
                  <Languages className="w-3.5 h-3.5 text-amber-400" />
                </div>
                {SUPPORTED_LANGUAGES.map((langOpt) => {
                  const isSelected = language === langOpt.code;
                  return (
                    <button
                      key={langOpt.code}
                      onClick={() => {
                        setLanguage(langOpt.code);
                        setIsLanguageDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-800 cursor-pointer ${
                        isSelected ? 'bg-amber-500/10 font-bold text-amber-400' : 'text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{langOpt.flag}</span>
                        <span>{langOpt.nativeName}</span>
                        <span className="text-[10px] text-slate-500">({langOpt.name})</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 6. Currency Selector */}
          <div className="relative hidden xl:block" ref={currencyRef}>
            <button
              onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 cursor-pointer transition-all"
            >
              <span className="text-sm leading-none">{CURRENCIES[currency].flag}</span>
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                {currency}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isCurrencyDropdownOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 py-2 z-50 animate-in fade-in text-slate-100 backdrop-blur-xl">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  Select Currency
                </div>
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                  const curr = CURRENCIES[code];
                  const isSelected = currency === code;
                  return (
                    <button
                      key={code}
                      onClick={() => {
                        setCurrency(code);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-800 cursor-pointer ${
                        isSelected ? 'bg-amber-500/10 font-bold text-amber-400' : 'text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{curr.flag}</span>
                        <span>{curr.name}</span>
                      </div>
                      <span className="font-mono text-slate-400 font-semibold">{curr.symbol}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 7. Account & Operations */}
          <div className="relative" ref={accountRef}>
            <div
              onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
              className="flex flex-col leading-tight px-2.5 py-1.5 rounded-lg hover:bg-slate-800/80 hover:ring-1 hover:ring-slate-700 cursor-pointer transition-all"
            >
              <span className="text-[10px] text-slate-400">{userProfile.name.split(' ')[0]}</span>
              <div className="flex items-center gap-1 text-xs font-bold text-slate-200">
                <span>{t('accountAndOps', 'Account & Ops')}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </div>
            </div>

            {isAccountMenuOpen && (
              <div className="absolute right-0 mt-1 w-64 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 py-3 z-50 text-slate-200 animate-in fade-in">
                <div className="px-4 pb-2 border-b border-slate-800">
                  <div className="text-xs font-bold text-white">{userProfile.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{userProfile.email}</div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Verified Operator / Customer
                  </div>
                </div>

                <div className="pt-2 px-2 space-y-1">
                  <button
                    onClick={() => {
                      handleNavClick('orders');
                      setIsAccountMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <span>{t('liveOrders', 'Live Orders')}</span>
                    <span className="text-[10px] bg-amber-400 text-slate-950 font-bold px-1.5 py-0.5 rounded">
                      {orders.length}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      handleNavClick('profile');
                      setIsAccountMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    {t('deliveryAddress', 'Delivery Address')} & Preferences
                  </button>
                  <button
                    onClick={() => {
                      handleNavClick('warehouse');
                      setIsAccountMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-indigo-400 font-semibold hover:bg-indigo-950/60 flex items-center gap-1.5 cursor-pointer border border-indigo-800/40"
                  >
                    <Package className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{t('warehouseOpsCommand', 'Warehouse Ops Command')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 8. Returns & Orders */}
          <div
            onClick={() => handleNavClick('orders')}
            className="hidden sm:flex flex-col leading-tight px-2.5 py-1.5 rounded-lg hover:bg-slate-800/80 hover:ring-1 hover:ring-slate-700 cursor-pointer relative transition-all"
          >
            <span className="text-[10px] text-slate-400">{t('orderStatusAndTracking', 'Order Status')}</span>
            <span className="text-xs font-bold text-slate-200">{t('liveOrders', 'Live Orders')}</span>
            {activeOrdersCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </div>

          {/* 9. Fulfillment Cart */}
          <div
            onClick={() => setIsCartOpen(true)}
            id="header-cart-button"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 cursor-pointer shrink-0 relative group transition-all"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="absolute -top-2 -right-2 px-1.5 py-0.2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[10px] min-w-[18px] text-center leading-tight shadow-md">
                {cartCount}
              </span>
            </div>
            <span className="hidden sm:inline font-bold text-xs text-amber-300">{t('cart', 'Cart')}</span>
          </div>
        </div>

        {/* SUBNAV: Operations Category & Quick Action Bar */}
        <div className="bg-[#1e293b] px-2 sm:px-4 py-1.5 flex items-center justify-between text-xs overflow-x-auto no-scrollbar gap-1.5 border-t border-slate-800">
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* All Departments Hamburger */}
            <button
              onClick={() => setIsAllDrawerOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-white font-bold bg-slate-800 hover:bg-slate-700 transition-all cursor-pointer border border-slate-700 shadow-xs"
            >
              <Menu className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('allCatalog', 'All Catalog')}</span>
            </button>

            <button
              onClick={() => handleNavClick('home')}
              className={`px-2.5 py-1 rounded-md text-slate-200 hover:bg-slate-800 transition-all cursor-pointer ${
                activeTab === 'home' ? 'font-bold bg-slate-800 text-white' : 'font-medium'
              }`}
            >
              {t('catalogShowcase', 'Catalog Showcase')}
            </button>

            {/* Highlight: Under ₹500 Store */}
            <button
              onClick={() => {
                setSelectedCategory('All');
                setActiveTab('products');
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 hover:bg-amber-500/30 transition-all cursor-pointer shadow-xs"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
              <span>{t('dealsUnder500', 'Deals Under ₹500')}</span>
            </button>

            <button
              onClick={() => handleNavClick('products', 'Electronics')}
              className="px-2.5 py-1 rounded-md text-slate-300 font-medium hover:bg-slate-800 transition-all cursor-pointer hidden md:inline-block"
            >
              {t('electronics', 'Electronics')}
            </button>

            <button
              onClick={() => handleNavClick('products', 'Fashion')}
              className="px-2.5 py-1 rounded-md text-slate-300 font-medium hover:bg-slate-800 transition-all cursor-pointer hidden md:inline-block"
            >
              {t('fashion', 'Fashion')}
            </button>

            <button
              onClick={() => handleNavClick('products', 'Home & Kitchen')}
              className="px-2.5 py-1 rounded-md text-slate-300 font-medium hover:bg-slate-800 transition-all cursor-pointer hidden lg:inline-block"
            >
              {t('homeAndKitchen', 'Home & Kitchen')}
            </button>

            <button
              onClick={() => handleNavClick('products', 'Computer Accessories')}
              className="px-2.5 py-1 rounded-md text-slate-300 font-medium hover:bg-slate-800 transition-all cursor-pointer hidden lg:inline-block"
            >
              {t('computerAccessories', 'Tech & Accessories')}
            </button>

            <button
              onClick={() => handleNavClick('orders')}
              className="px-2.5 py-1 rounded-md text-slate-300 font-medium hover:bg-slate-800 transition-all cursor-pointer"
            >
              {t('liveOrders', 'Live Orders')}
            </button>
          </div>

          {/* Right Links: Warehouse Ops Hub & Demo Simulation */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleNavClick('warehouse')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-all cursor-pointer shadow-xs ${
                activeTab === 'warehouse'
                  ? 'bg-indigo-600 text-white font-bold ring-2 ring-indigo-400'
                  : 'text-indigo-200 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/60'
              }`}
              title={t('warehouseOpsCommand', 'Warehouse Ops Command')}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <Package className="w-3.5 h-3.5 text-indigo-300" />
              <span className="font-semibold">{t('warehouseOpsCommand', 'Warehouse Ops Command')}</span>
            </button>

            <button
              onClick={runInteractiveDemoScenario}
              className="hidden xl:flex items-center gap-1 px-2.5 py-1 rounded-md bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold hover:brightness-110 transition-all cursor-pointer shadow-xs text-[11px]"
              title="Trigger high-demand inventory allocation demo"
            >
              <Sparkles className="w-3 h-3 text-slate-950" />
              <span>{t('simulateSurge', 'Simulate Surge')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ALL DEPARTMENTS SIDE DRAWER */}
      {isAllDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={() => setIsAllDrawerOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Content */}
          <div className="relative w-80 sm:w-96 bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {/* Drawer Header */}
            <div className="bg-[#0f172a] text-white p-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                  <Box className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-white">{t('appShortName', 'Smart Warehouse')}</div>
                  <div className="text-[11px] text-slate-400">Welcome, {userProfile.name}</div>
                </div>
              </div>
              <button
                onClick={() => setIsAllDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Language Selection Quick Bar */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">{t('voiceAssistant', 'Language')}:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="text-xs font-semibold px-2 py-1 bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            {/* Drawer Links List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 text-slate-800 text-sm">
              {/* Category 1: Trending & Deals */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">
                  Deals & Rapid Fulfillment
                </h4>
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setActiveTab('products');
                      setIsAllDrawerOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-amber-50 text-amber-900 font-bold flex items-center gap-2"
                  >
                    <Flame className="w-4 h-4 text-amber-600" />
                    <span>{t('dealsUnder500', 'Deals Under ₹500 Mega Catalog')}</span>
                  </button>
                </div>
              </div>

              {/* Category 2: Catalog Categories */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">
                  {t('allCategories', 'All Categories')}
                </h4>
                <div className="space-y-1">
                  {(
                    [
                      'Electronics',
                      'Fashion',
                      'Home & Kitchen',
                      'Computer Accessories',
                      'Beauty',
                      'Sports',
                      'Footwear',
                      'Accessories',
                      'Books',
                      'Grocery',
                    ] as ProductCategory[]
                  ).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleNavClick('products', cat)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium flex items-center justify-between"
                    >
                      <span>{cat}</span>
                      <span className="text-xs text-slate-400">70+ Models</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Category 3: Warehouse & Operations */}
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">
                  Operations & Decision Systems
                </h4>
                <div className="space-y-1">
                  <button
                    onClick={() => handleNavClick('warehouse')}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-indigo-50 text-indigo-900 font-semibold flex items-center gap-2"
                  >
                    <Package className="w-4 h-4 text-indigo-600" />
                    <span>{t('warehouseOpsCommand', 'Warehouse Ops Command Hub')}</span>
                  </button>
                  <button
                    onClick={() => handleNavClick('decisions')}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-slate-700 font-medium flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4 text-slate-500" />
                    <span>{t('decisionEngine', 'Decision Logic Engine')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
