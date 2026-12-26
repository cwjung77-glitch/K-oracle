"use client";

import React, { useState } from 'react';
import { Mail, Sparkles, CheckCircle2 } from 'lucide-react';
import { trackEvent } from '@/utils/analytics';

export default function InlineBriefSubscribe({ source = 'blog_inline', accent = 'gold' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | already | error
  const [msg, setMsg] = useState('');

  const isPink = accent === 'pink';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setStatus('loading');
    setMsg('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, lang: 'en', source }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatus('error');
        setMsg(data.error || 'Please enter a valid email address.');
        return;
      }
      trackEvent('newsletter_inline_subscribe', { source, already: Boolean(data.alreadySubscribed) });
      if (data.alreadySubscribed) {
        setStatus('already');
        setMsg('You are already subscribed to The K-Oracle Seoul Brief!');
      } else {
        setStatus('success');
        setMsg('Subscribed! Check your inbox for your welcome note from brief@thekoracle.com.');
      }
      setEmail('');
    } catch {
      setStatus('error');
      setMsg('Temporary error. Please try again.');
    }
  };

  return (
    <section
      className={`mt-12 p-6 sm:p-7 rounded-3xl border text-left ${
        isPink
          ? 'bg-gradient-to-r from-pink-950/30 via-zinc-900/90 to-black border-pink-500/25'
          : 'bg-gradient-to-r from-violet-950/30 via-zinc-900/90 to-black border-amber-500/25'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-md">
          <div className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest ${isPink ? 'text-pink-400' : 'text-amber-400'}`}>
            <Sparkles size={13} />
            <span>The K-Oracle Seoul Brief • Free Monthly</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
            Get Monthly 2027 Saju &amp; K-Beauty Drops
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Sent once a month on the 1st: Seoul Five-Element shifts, K-Pop idol compatibility spotlights &amp; Cheongdam color tips. Zero spam.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto md:min-w-[320px]">
          <div className="relative flex-1">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={status === 'loading'}
              placeholder="Your email address..."
              className="w-full pl-9 pr-3.5 py-3 rounded-xl bg-black/70 border border-white/15 text-white placeholder-zinc-500 text-xs sm:text-sm focus:outline-none focus:border-amber-400 disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={status === 'loading'}
            className={`px-5 py-3 rounded-xl font-black text-xs sm:text-sm whitespace-nowrap transition-all shrink-0 disabled:opacity-60 ${
              isPink
                ? 'bg-pink-500 hover:bg-pink-400 text-white'
                : 'bg-amber-400 hover:bg-amber-300 text-black'
            }`}
          >
            {status === 'loading' ? 'Joining...' : 'Join Free'}
          </button>
        </form>
      </div>

      {msg && (
        <div
          className={`mt-3.5 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            status === 'error'
              ? 'bg-red-950/50 border-red-500/30 text-red-300'
              : 'bg-emerald-950/50 border-emerald-500/30 text-emerald-300'
          }`}
        >
          <CheckCircle2 size={14} className="shrink-0" />
          <span>{msg}</span>
        </div>
      )}
    </section>
  );
}
