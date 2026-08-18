import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CURRENCIES } from '../../utils/currency';
import { CurrencyCode } from '../../types';
import { User, Globe, MapPin, Package, Star, ShieldCheck, Check, Save } from 'lucide-react';

export const UserProfileView: React.FC = () => {
  const { userProfile, updateUserProfile, currency, setCurrency, orders, reviews } = useApp();

  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);
  const [address, setAddress] = useState(userProfile.address);
  const [city, setCity] = useState(userProfile.city);
  const [state, setState] = useState(userProfile.state);
  const [pinCode, setPinCode] = useState(userProfile.pinCode);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name,
      email,
      phone,
      address,
      city,
      state,
      pinCode,
    });
  };

  const totalUserOrders = orders.filter((o) => o.customerEmail === userProfile.email).length;
  const deliveredUserOrders = orders.filter(
    (o) => o.customerEmail === userProfile.email && o.status === 'Delivered'
  ).length;
  const pendingUserOrders = orders.filter(
    (o) => o.customerEmail === userProfile.email && o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;
  const reviewsWritten = reviews.filter((r) => r.userEmail === userProfile.email).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
          <User className="w-4 h-4" />
          <span>Account Settings & Preferences</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Customer Profile & Warehouse Association
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Orders are automatically associated with your verified account email for priority tracking.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-2xl font-black text-slate-900">{totalUserOrders}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Orders Placed</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-2xl font-black text-amber-600">{pendingUserOrders}</div>
          <div className="text-xs text-slate-500 mt-0.5">Active In-Fulfillment</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-2xl font-black text-emerald-600">{deliveredUserOrders}</div>
          <div className="text-xs text-slate-500 mt-0.5">Delivered Successfully</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs text-center">
          <div className="text-2xl font-black text-purple-600">{reviewsWritten}</div>
          <div className="text-xs text-slate-500 mt-0.5">Reviews Authored</div>
        </div>
      </div>

      {/* Form & Currency Selection */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Form */}
        <div className="md:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            Default Delivery Address & Contact
          </h3>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Street Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">PIN / Zip</label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer mt-4"
            >
              <Save className="w-4 h-4" />
              <span>Save Account Information</span>
            </button>
          </form>
        </div>

        {/* Right: Currency Preferences */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">Currency & Region</h3>
            </div>
            <p className="text-xs text-slate-500">
              Display prices according to your regional currency with live mock conversion rates.
            </p>

            <div className="space-y-2">
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                const item = CURRENCIES[code];
                const isSelected = currency === code;

                return (
                  <button
                    key={code}
                    onClick={() => setCurrency(code)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/80 text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{item.flag}</span>
                      <span>{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-500">{item.symbol}</span>
                      {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
