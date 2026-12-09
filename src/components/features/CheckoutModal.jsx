"use client";

import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Loader2, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

export default function CheckoutModal({ isOpen, onClose, onSuccess, activeTab, selectedPlan }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      trackEvent('checkout_open', { tab: activeTab, plan: selectedPlan });
    }
  }, [isOpen, activeTab, selectedPlan]);

  if (!isOpen) return null;

  const isBeauty = activeTab === 'beauty';
  const isDaily = activeTab === 'daily';

  let productName = "2027 + 10-Yr Daewoon VIP";
  let price = "$11.99";
  let originalPrice = "$29.99";
  let deliverables = [
    "Full 2027 + 80-Year Daewoon Timeline (8 Cycles)",
    "Hanji Editorial VIP PDF & 7-Day Rituals",
    "3D Holographic 2027 Amulet + 1:1 Master Q&A",
  ];

  if (isBeauty) {
    productName = "K-Beauty Cheongdam Styling Masterplan";
    price = "$9.99";
    originalPrice = "$29.99";
    deliverables = [
      "Unlocked 9-Pan Signature Aura Color Palette",
      "Salon Hair Dye, Bleach & Toner Formula Card",
      "Cheongdam Makeup Recipe + 1:1 Stylist VIP Q&A",
    ];
  } else if (isDaily || selectedPlan === 'daily') {
    productName = "Daily Deep Fortune + Bonus Amulet";
    price = "$0.99";
    originalPrice = "$2.99";
    deliverables = [
      "Unlocked Deep Romance & Love Timing Forecast",
      "Today's Critical Wealth & Career Window",
      "Downloadable High-Res Lucky Lock-Screen Amulet",
    ];
  } else if (selectedPlan === 'q4') {
    productName = "Quick-Start & 1:1 Chemistry";
    price = "$4.99";
    originalPrice = "$11.99";
    deliverables = [
      "Exact Four Pillars + Dec Reset & Q1 2027 Guide",
      "1:1 Idol / Partner Karma Chemistry Breakdown",
      "Instant Access + 1:1 Follow-Up Consultation",
    ];
  } else if (selectedPlan === 'compatibility') {
    productName = "Deep Chemistry & Past-Life Karma Report";
    price = "$4.99";
    originalPrice = "$12.99";
    deliverables = [
      "Deep Day Master Chemistry & Clash Breakdown",
      "Past-Life Karma & Red-Flag Matrix",
      "Downloadable VIP Chemistry PDF + Master Q&A",
    ];
  } else if (selectedPlan === 'fullyear') {
    productName = "2027 Full Year Saju Forecast";
    price = "$9.99";
    originalPrice = "$19.99";
    deliverables = [
      "Full 12-Month 2027 Energy & Wealth Heatmap",
      "Deep Love, Career & Hidden Karma Analysis",
      "Comprehensive Downloadable PDF Report",
    ];
  }

  const themeColor = isBeauty ? "text-pink-400" : isDaily ? "text-fuchsia-400" : "text-yellow-400";
  const bgTheme = isBeauty ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white" : isDaily ? "bg-gradient-to-r from-fuchsia-500 to-violet-500 text-white" : "bg-gradient-to-r from-yellow-400 to-amber-500 text-zinc-950";

  const handlePay = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg("");

    try {
      const email = e.target && e.target.email ? e.target.email.value.trim() : '';
      try {
        localStorage.setItem('purchasedProduct', activeTab);
        localStorage.setItem('purchasedPlan', selectedPlan || 'bundle');
        if (email) localStorage.setItem('buyerEmail', email);
      } catch (err) {
        console.warn("localStorage disabled", err);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedPlan || 'bundle',
          email,
          activeTab,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        setErrorMsg("Failed to initialize checkout. Please try again.");
        setIsProcessing(false);
      }
    } catch (err) {
      console.error("Payment error:", err);
      setErrorMsg(err.name === 'AbortError' ? "Request timed out. Please try again." : "Something went wrong. Please check your connection.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-700/80 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 text-left">
        <div className="p-6 border-b border-zinc-800 bg-gradient-to-b from-zinc-800/40 to-transparent">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className={themeColor} size={20} />
              K-ORACLE VIP ACCESS
            </h3>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-white transition-colors px-2 py-1"
              aria-label="Close checkout"
            >
              ✕
            </button>
          </div>

          <div className="mt-4">
            <p className={`text-xs font-black uppercase tracking-widest ${themeColor}`}>
              {productName}
            </p>
            <div className="mt-1.5 flex items-baseline gap-2.5">
              <span className="text-4xl font-black text-white">{price}</span>
              <span className="text-sm font-bold text-zinc-500 line-through">{originalPrice}</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                One-Time • No Subscription
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handlePay} className="p-6 space-y-5">
          {/* Included Deliverables Checklist */}
          <div className="bg-black/50 border border-white/10 rounded-2xl p-4 space-y-2.5">
            {deliverables.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-xl text-sm flex gap-2 items-center">
              <AlertCircle size={16} />
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              EMAIL FOR INSTANT PDF &amp; RECEIPT
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              defaultValue={typeof window !== 'undefined' ? localStorage.getItem('buyerEmail') || '' : ''}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 text-white rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className={`w-full flex items-center justify-center gap-2 ${bgTheme} font-black text-base sm:text-lg py-4 px-6 rounded-2xl hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_25px_rgba(234,179,8,0.2)]`}
          >
            {isProcessing ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <>
                <ShieldCheck size={20} />
                Unlock Instant Access — {price}
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-zinc-400 pt-1">
            <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-semibold">Apple Pay</span>
            <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-semibold">PayPal</span>
            <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 font-semibold">Visa / Mastercard</span>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 font-medium tracking-wide">
            <Lock size={12} />
            Secured by Gumroad • Instant Redirect After Payment
          </p>
        </form>
      </div>
    </div>
  );
}
