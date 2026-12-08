"use client";

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Sparkles, Mail, CheckCircle2, X } from 'lucide-react';

export default function LoginModal({ isOpen, onClose }) {
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      const existing = localStorage.getItem('buyerEmail') || '';
      setEmail(existing);
      setSaved(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) return;
    try {
      localStorage.setItem('buyerEmail', cleaned);
      const subs = JSON.parse(localStorage.getItem('kOracleSubscribers') || '[]');
      if (!subs.some((s) => s.email === cleaned)) {
        subs.push({ email: cleaned, date: new Date().toISOString(), source: 'member_sync' });
        localStorage.setItem('kOracleSubscribers', JSON.stringify(subs));
      }
    } catch {}
    setSaved(true);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#0c0c10] rounded-3xl border border-violet-500/30 shadow-[0_0_60px_rgba(139,92,246,0.2)] overflow-hidden animate-in zoom-in-95 duration-200 text-left">
        <div className="p-7 sm:p-8 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member access modal"
            className="absolute top-5 right-5 p-1.5 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold uppercase tracking-widest mb-4">
            <ShieldCheck size={13} /> Zero-Signup Privacy Access
          </div>

          <h2 className="text-2xl font-black text-white mb-2 tracking-tight">
            No Password Needed
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed mb-6">
            K-Oracle unlocks all free scans and VIP reports instantly without forcing account registration. Save your email below to auto-fill checkout receipts and sync your VIP reading alerts.
          </p>

          {saved ? (
            <div className="p-5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-center space-y-2 mb-5">
              <CheckCircle2 size={28} className="text-emerald-400 mx-auto" />
              <div className="text-white font-black text-base">VIP Email Synced!</div>
              <p className="text-xs text-emerald-200/80">
                Your email (<span className="font-mono">{email}</span>) is ready for instant Gumroad receipts &amp; monthly Daewoon updates.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-3 mb-5">
              <label className="block text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                VIP Receipt &amp; Sync Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg"
              >
                <Sparkles size={15} /> Save &amp; Continue Instantly
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 font-bold text-xs transition-colors"
          >
            Continue Without Email
          </button>
        </div>
      </div>
    </div>
  );
}
